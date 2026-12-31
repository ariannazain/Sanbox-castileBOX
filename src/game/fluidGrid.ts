export interface FluidSample {
  /** Water surface elevation in world Y (ground + depth, or below ground if dry). */
  surfaceY: number;
  /** Non-negative water depth above local ground. */
  depth: number;
  /** Extra height relative to reference calm sea level (can be negative in troughs). */
  lift: number;
  /** 2D horizontal flow velocity (m/s). */
  vx: number;
  vz: number;
  /** Fluid-generated breaking/impact/whitecap foam (0..1). */
  foam: number;
  /** Solid wall run-up/impact intensity (0..1). */
  runup: number;
  /** 0..1 indicator of sheltered shadow behind a solid obstacle. */
  shadow: number;
}

export interface FluidGridConfig {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  nx: number;
  nz: number;
}

export interface FluidStepParams {
  dt: number;
  elapsed: number;
  /** Reference tide/sea surface height at the open-ocean edge (-Z is inland/beach, +Z is open sea). */
  seaLevel: number;
  /** Ocean chop energy (0..2.2). */
  chop: number;
  /** Wind vector in world XZ (magnitude ~0..1.5). */
  windX: number;
  windZ: number;
  /** Rain droplet intensity (0..1). */
  rain: number;
  /** Extra storm cross-swell multiplier (0..1). */
  stormCrossSea: number;
  /** Optional water viscosity (0.1 = thin energetic ocean .. 1.0 = thick viscous water; default 0.35). */
  viscosity?: number;
  /** Optional normalized solar heating intensity (0 = night .. 1 = peak sun; default 0). */
  sunIntensity?: number;
  /** Optional shallow evaporation rate multiplier per second (default 0.008). */
  evaporationRate?: number;
  /** Optional drifting cloud shadow parameters matching shader cloud mask. */
  cloudTime?: number;
  cloudOpacity?: number;
  sunOffsetX?: number;
  sunOffsetZ?: number;
}

export interface WaveImpulseOptions {
  /** Crest height boost added to ocean edge (meters). */
  height: number;
  /** Initial inward (-Z) momentum flux strength. */
  momentum: number;
  /** Crest thickness in Z (cells or fraction). */
  bandDepthZ?: number;
  /** Lateral wave energy multiplier (0.5..2.0). */
  power: number;
  /** Center X offset (defaults to full width). */
  centerX?: number;
  /** Half-width of impulse (defaults to full width). */
  halfWidthX?: number;
  /** True for tsunami/flood broad bore waves. */
  isBore?: boolean;
}

export interface SustainedSurgeOptions {
  /** Target crest height above live sea level (meters). */
  height: number;
  /** How long the seaward bore wall is fed (seconds). */
  duration: number;
  /** Width of seaward forcing band in world meters (Z). */
  bandDepthZ: number;
  /** Energy multiplier for crest foam/push (0.5..2.0). */
  power: number;
}

/**
 * Unified 2D Shallow-Water Virtual-Pipe Fluid Grid.
 *
 * Ocean water, tides, wind swells, breaking waves, reflections, diffraction,
 * dry wave shadows behind rocks/walls, and trench flooding all emerge from
 * ONE continuous mass-conserving 2D simulation.
 *
 * Coordinate convention:
 * - X spans [minX, maxX] (left <-> right)
 * - Z spans [minZ, maxZ] (-Z = inland/castle, +Z = open ocean)
 */
export class FluidGrid2D {
  public readonly nx: number;
  public readonly nz: number;
  public readonly minX: number;
  public readonly maxX: number;
  public readonly minZ: number;
  public readonly maxZ: number;
  public readonly width: number;
  public readonly depthZ: number;
  public readonly dx: number;
  public readonly dz: number;

  public readonly ground: Float32Array;
  public readonly solid: Uint8Array;
  /** Permeable drag (0 = open, 0.2..0.9 = foliage/fences/piers). */
  public readonly drag: Float32Array;
  /** Water depth above ground (strictly >= 0). */
  public readonly depth: Float32Array;
  /** Cached water surface elevation = ground + depth. */
  public readonly surface: Float32Array;

  // Virtual pipe outflows (>= 0): L (-X), R (+X), U (-Z inland), D (+Z seaward)
  private readonly fluxL: Float32Array;
  private readonly fluxR: Float32Array;
  private readonly fluxU: Float32Array;
  private readonly fluxD: Float32Array;

  public readonly vx: Float32Array;
  public readonly vz: Float32Array;
  public readonly foam: Float32Array;
  public readonly runup: Float32Array;
  public readonly shadow: Float32Array;
  /** 0..1 overhead shade from umbrellas, canopies, and structures slowing evaporation. */
  public readonly overheadShade: Float32Array;
  /** Suspended sand sediment concentration carried by flowing water (0..0.6). */
  public readonly suspendedSand: Float32Array;
  /** Cumulative net bed change (+ deposited, - eroded) conserving total sand mass with suspendedSand. */
  public readonly bedDelta: Float32Array;

  private readonly prevDepth: Float32Array;
  private readonly curlBuf: Float32Array;
  private readonly sedScratch: Float32Array;
  private readonly sedNeighborBuf: Int32Array;
  private refSeaLevel = 0;
  private injectEdgeTimer = 0;
  private surgeTimer = 0;
  private surgeDuration = 1;
  private surgeHeight = 0;
  private surgeBandZ = 3.0;
  private surgePower = 1.0;

  constructor(cfg: FluidGridConfig) {
    this.nx = Math.max(12, Math.floor(cfg.nx));
    this.nz = Math.max(12, Math.floor(cfg.nz));
    this.minX = cfg.minX;
    this.maxX = cfg.maxX;
    this.minZ = cfg.minZ;
    this.maxZ = cfg.maxZ;
    this.width = Math.max(0.01, this.maxX - this.minX);
    this.depthZ = Math.max(0.01, this.maxZ - this.minZ);
    this.dx = this.width / (this.nx - 1);
    this.dz = this.depthZ / (this.nz - 1);

    const n = this.nx * this.nz;
    this.ground = new Float32Array(n);
    this.solid = new Uint8Array(n);
    this.drag = new Float32Array(n);
    this.depth = new Float32Array(n);
    this.surface = new Float32Array(n);
    this.fluxL = new Float32Array(n);
    this.fluxR = new Float32Array(n);
    this.fluxU = new Float32Array(n);
    this.fluxD = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vz = new Float32Array(n);
    this.foam = new Float32Array(n);
    this.runup = new Float32Array(n);
    this.shadow = new Float32Array(n);
    this.overheadShade = new Float32Array(n);
    this.suspendedSand = new Float32Array(n);
    this.bedDelta = new Float32Array(n);
    this.prevDepth = new Float32Array(n);
    this.curlBuf = new Float32Array(n);
    this.sedScratch = new Float32Array(n);
    this.sedNeighborBuf = new Int32Array(4);
  }

  public idx(i: number, j: number): number {
    return j * this.nx + i;
  }

  public cellX(i: number): number {
    return this.minX + i * this.dx;
  }

  public cellZ(j: number): number {
    return this.minZ + j * this.dz;
  }

  /** Resets water smoothly to resting hydrostatic level everywhere below seaLevel. */
  public resetToSeaLevel(seaLevel: number): void {
    this.refSeaLevel = seaLevel;
    const n = this.nx * this.nz;
    for (let k = 0; k < n; k++) {
      const h = this.solid[k] ? 0 : Math.max(0, seaLevel - this.ground[k]);
      this.depth[k] = h;
      this.prevDepth[k] = h;
      this.surface[k] = this.ground[k] + h;
      this.fluxL[k] = 0;
      this.fluxR[k] = 0;
      this.fluxU[k] = 0;
      this.fluxD[k] = 0;
      this.vx[k] = 0;
      this.vz[k] = 0;
      this.foam[k] = 0;
      this.runup[k] = 0;
      this.shadow[k] = 0;
      this.suspendedSand[k] = 0;
      this.bedDelta[k] = 0;
      this.curlBuf[k] = 0;
      this.sedScratch[k] = 0;
    }
    this.injectEdgeTimer = 0;
    this.surgeTimer = 0;
    this.surgeDuration = 1;
    this.surgeHeight = 0;
    this.surgeBandZ = 3.0;
    this.surgePower = 1.0;
    this.recomputeShadowMask();
  }

  /** Updates terrain heights and clears obstacle masks before re-stamping solids/drags. */
  public beginObstacleSync(sampleGround: (x: number, z: number) => number): void {
    for (let j = 0; j < this.nz; j++) {
      const wz = this.cellZ(j);
      for (let i = 0; i < this.nx; i++) {
        const k = j * this.nx + i;
        this.ground[k] = sampleGround(this.cellX(i), wz);
        this.solid[k] = 0;
        this.drag[k] = 0;
        this.overheadShade[k] = 0;
      }
    }
  }

  public stampSolidCircle(wx: number, wz: number, radius: number): void {
    const r2 = radius * radius;
    const i0 = Math.max(0, Math.floor((wx - radius - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 1, Math.ceil((wx + radius - this.minX) / this.dx));
    const j0 = Math.max(0, Math.floor((wz - radius - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 1, Math.ceil((wz + radius - this.minZ) / this.dz));
    for (let j = j0; j <= j1; j++) {
      const cz = this.cellZ(j);
      const dz = cz - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        if (dx * dx + dz * dz <= r2) {
          const k = j * this.nx + i;
          this.solid[k] = 1;
        }
      }
    }
  }

  public stampSolidBox(wx: number, wz: number, halfW: number, halfD: number): void {
    const i0 = Math.max(0, Math.floor((wx - halfW - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 1, Math.ceil((wx + halfW - this.minX) / this.dx));
    const j0 = Math.max(0, Math.floor((wz - halfD - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 1, Math.ceil((wz + halfD - this.minZ) / this.dz));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        this.solid[j * this.nx + i] = 1;
      }
    }
  }

  public stampPermeableCircle(wx: number, wz: number, radius: number, strength: number): void {
    const r2 = radius * radius;
    const s = Math.max(0, Math.min(0.95, strength));
    const i0 = Math.max(0, Math.floor((wx - radius - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 1, Math.ceil((wx + radius - this.minX) / this.dx));
    const j0 = Math.max(0, Math.floor((wz - radius - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 1, Math.ceil((wz + radius - this.minZ) / this.dz));
    for (let j = j0; j <= j1; j++) {
      const dz = this.cellZ(j) - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        if (dx * dx + dz * dz <= r2) {
          const k = j * this.nx + i;
          if (!this.solid[k]) {
            this.drag[k] = Math.max(this.drag[k], s);
          }
        }
      }
    }
  }

  /** Stamps overhead sun-shade (e.g., beach umbrella or canopy) that slows evaporation. */
  public stampShadeCircle(wx: number, wz: number, radius: number, amount = 0.85): void {
    const r2 = radius * radius;
    const s = Math.max(0, Math.min(1, amount));
    const i0 = Math.max(0, Math.floor((wx - radius - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 1, Math.ceil((wx + radius - this.minX) / this.dx));
    const j0 = Math.max(0, Math.floor((wz - radius - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 1, Math.ceil((wz + radius - this.minZ) / this.dz));
    for (let j = j0; j <= j1; j++) {
      const dz = this.cellZ(j) - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 <= r2) {
          const k = j * this.nx + i;
          const fall = 1 - (d2 / Math.max(0.001, r2)) * 0.35;
          this.overheadShade[k] = Math.max(this.overheadShade[k], s * fall);
        }
      }
    }
  }

  /** Recomputes soft sheltered shadow behind solid obstacles along the inland (-Z) wave path. */
  public recomputeShadowMask(): void {
    this.shadow.fill(0);
    const highDryLimit = this.refSeaLevel + 0.55;
    // Propagate inland from ocean (+Z) -> shore (-Z); dry high hilltops attenuate shadow so inland rocks
    // don't cast artificial shadow lanes across the rest of the island.
    for (let j = this.nz - 2; j >= 0; j--) {
      for (let i = 0; i < this.nx; i++) {
        const k = j * this.nx + i;
        if (this.solid[k]) {
          // Only solids near/below the active coastal wave zone cast full marine wave shadows
          this.shadow[k] = this.ground[k] <= highDryLimit ? 1.0 : 0.0;
          continue;
        }
        const seaNeighbor = this.shadow[(j + 1) * this.nx + i];
        let sideAvg = seaNeighbor;
        if (i > 0 && i < this.nx - 1) {
          sideAvg =
            seaNeighbor * 0.72 +
            this.shadow[(j + 1) * this.nx + i - 1] * 0.14 +
            this.shadow[(j + 1) * this.nx + i + 1] * 0.14;
        }
        const dryAtten = this.ground[k] > highDryLimit ? 0.45 : 0.88;
        // Shelter gradually fills in via diffraction inland
        this.shadow[k] = Math.max(0, sideAvg * dryAtten - 0.045);
      }
    }
  }

  /** Finalize obstacle sync: push water out of newly stamped solid cells and update shadow mask. */
  public endObstacleSync(): void {
    const n = this.nx * this.nz;
    for (let k = 0; k < n; k++) {
      if (this.solid[k]) {
        this.depth[k] = 0;
        this.fluxL[k] = 0;
        this.fluxR[k] = 0;
        this.fluxU[k] = 0;
        this.fluxD[k] = 0;
        this.vx[k] = 0;
        this.vz[k] = 0;
      }
      this.surface[k] = this.ground[k] + this.depth[k];
    }
    this.recomputeShadowMask();
  }

  /**
   * Injects a real physical wave crest + inward momentum directly into the seaward
   * region of the unified ocean fluid. No separate wave entity needed!
   */
  public injectWave(opts: WaveImpulseOptions): void {
    const bandZ = opts.bandDepthZ ?? (opts.isBore ? 4.2 : 2.6);
    const zEnd = this.maxZ;
    const zStart = Math.max(this.minZ + this.dz * 2, zEnd - bandZ);
    const hasWindow = opts.centerX !== undefined && opts.halfWidthX !== undefined;

    for (let j = 0; j < this.nz; j++) {
      const wz = this.cellZ(j);
      if (wz < zStart) continue;
      const u = (wz - zStart) / Math.max(0.01, zEnd - zStart); // 0 front -> 1 sea edge
      // Smooth rounded crest profile (no harsh square ridge)
      const prof = opts.isBore
        ? Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5)
        : Math.pow(Math.sin(Math.min(1, u) * Math.PI), 0.85);
      for (let i = 0; i < this.nx; i++) {
        const k = j * this.nx + i;
        if (this.solid[k]) continue;
        let latWeight = 1.0;
        if (hasWindow) {
          const distX = Math.abs(this.cellX(i) - opts.centerX!);
          if (distX > opts.halfWidthX!) continue;
          latWeight = Math.cos((distX / Math.max(0.01, opts.halfWidthX!)) * Math.PI * 0.5);
        }
        // Subtle organic coastal crest curvature along X
        const wx = this.cellX(i);
        const organic = 0.9 + 0.14 * Math.sin(wx * 0.24 + opts.power * 1.9);
        // Gentle rounded crest boost — capped to avoid violent vertical needle spikes
        const addH = Math.max(0, Math.min(2.2, opts.height * prof * latWeight * organic));
        this.depth[k] = Math.min(5.2, this.depth[k] + addH);
        // Matched forward inland (-Z = fluxU) momentum proportional to wave power (clamped safely)
        const addMom = Math.max(0, Math.min(18.0, opts.momentum * prof * latWeight * organic));
        this.fluxU[k] = Math.min(22.0, this.fluxU[k] + addMom);
        // Gentle crest breaking foam hints on strong waves
        if (opts.power > 0.75) {
          this.foam[k] = Math.min(1, this.foam[k] + prof * Math.min(0.48, (opts.power - 0.55) * 0.4));
        }
      }
    }
    this.injectEdgeTimer = Math.max(this.injectEdgeTimer, opts.isBore ? 1.4 : 0.85);
  }

  /**
   * Starts a smooth, sustained seaward bore feeder so tsunami and flood waves
   * form a thick rolling wall of water instead of a single narrow vertical spike.
   */
  public startSustainedSurge(opts: SustainedSurgeOptions): void {
    const dur = Math.max(0.4, opts.duration);
    // Keep the stronger/longer active bore if overlapping
    if (this.surgeTimer <= 0 || opts.height >= this.surgeHeight * 0.9) {
      this.surgeDuration = dur;
      this.surgeTimer = dur;
      this.surgeHeight = Math.max(0.15, Math.min(2.4, opts.height));
      this.surgeBandZ = Math.max(this.dz * 2.5, Math.min(this.depthZ * 0.5, opts.bandDepthZ));
      this.surgePower = Math.max(0.4, Math.min(2.2, opts.power));
      this.injectEdgeTimer = Math.max(this.injectEdgeTimer, dur + 0.6);
    }
  }

  /** Gently accelerates water seaward (+Z = fluxD) to emulate pre-tsunami drawback. */
  public applyDrawbackPull(strength: number, dt: number): void {
    const pull = Math.max(0, strength) * Math.max(0.001, Math.min(0.05, dt)) * 12.0;
    if (pull <= 0) return;
    const nx = this.nx;
    const nz = this.nz;
    for (let j = 1; j < nz - 1; j++) {
      const zNorm = j / Math.max(1, nz - 1);
      // Focus drawback smoothly across the active ocean & surf zone
      if (zNorm < 0.25) continue;
      const w = Math.min(1, (zNorm - 0.25) / 0.35);
      const row = j * nx;
      for (let i = 0; i < nx; i++) {
        const k = row + i;
        if (this.solid[k] || this.depth[k] < 0.04) continue;
        this.fluxD[k] = Math.min(16.0, this.fluxD[k] + pull * w * Math.min(1.5, this.depth[k] + 0.35));
        this.fluxU[k] *= Math.max(0.5, 1 - pull * 0.14 * w);
      }
    }
  }

  /** Direct pointer/hand interaction with live water (pushes currents + creates leading ripple & foam). */
  public interactWithWater(
    wx: number,
    wz: number,
    dragDirX: number,
    dragDirZ: number,
    radius = 1.5,
    strength = 0.32,
  ): boolean {
    const r = Math.max(0.4, radius);
    const r2 = r * r;
    const i0 = Math.max(1, Math.floor((wx - r - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 2, Math.ceil((wx + r - this.minX) / this.dx));
    const j0 = Math.max(1, Math.floor((wz - r - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 2, Math.ceil((wz + r - this.minZ) / this.dz));
    const dirLen = Math.hypot(dragDirX, dragDirZ);
    const nxDir = dirLen > 0.001 ? dragDirX / dirLen : 0;
    const nzDir = dirLen > 0.001 ? dragDirZ / dirLen : 0;
    const pushScale = Math.max(0.05, Math.min(1.6, strength)) * 5.2;
    let touched = false;

    for (let j = j0; j <= j1; j++) {
      const dz = this.cellZ(j) - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        const k = j * this.nx + i;
        if (this.solid[k] || this.depth[k] <= 0.015) continue;
        const falloff = 1 - Math.sqrt(d2) / r;
        const w = falloff * falloff;
        if (dirLen > 0.001) {
          const fluxPush = pushScale * w * Math.min(1.3, this.depth[k] + 0.3);
          if (nxDir < 0) this.fluxL[k] = Math.min(20, this.fluxL[k] - nxDir * fluxPush);
          else this.fluxR[k] = Math.min(20, this.fluxR[k] + nxDir * fluxPush);
          if (nzDir < 0) this.fluxU[k] = Math.min(20, this.fluxU[k] - nzDir * fluxPush);
          else this.fluxD[k] = Math.min(20, this.fluxD[k] + nzDir * fluxPush);
          this.vx[k] = Math.max(-9, Math.min(9, this.vx[k] + nxDir * strength * 2.2 * w));
          this.vz[k] = Math.max(-9, Math.min(9, this.vz[k] + nzDir * strength * 2.2 * w));
          // Slight leading wave crest in front of drag, subtle trough behind
          const along = dx * nxDir + dz * nzDir;
          this.depth[k] = Math.max(0.005, this.depth[k] + along * 0.045 * strength * w + 0.032 * strength * w);
        } else {
          this.depth[k] = Math.max(0.005, this.depth[k] + 0.065 * strength * w);
        }
        this.surface[k] = this.ground[k] + this.depth[k];
        this.foam[k] = Math.min(1, this.foam[k] + 0.24 * strength * w);
        touched = true;
      }
    }
    return touched;
  }

  /** Local radial impulse (e.g., boat wake, splash, thrown rock, explosion, diving character). */
  public addDisturbance(wx: number, wz: number, radius: number, deltaH: number, foamBoost = 0): void {
    const r2 = radius * radius;
    const i0 = Math.max(0, Math.floor((wx - radius - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 1, Math.ceil((wx + radius - this.minX) / this.dx));
    const j0 = Math.max(0, Math.floor((wz - radius - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 1, Math.ceil((wz + radius - this.minZ) / this.dz));
    for (let j = j0; j <= j1; j++) {
      const dz = this.cellZ(j) - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        const k = j * this.nx + i;
        if (this.solid[k]) continue;
        const w = 1 - Math.sqrt(d2) / Math.max(0.01, radius);
        this.depth[k] = Math.max(0, this.depth[k] + deltaH * w * w);
        this.surface[k] = this.ground[k] + this.depth[k];
        if (foamBoost > 0) {
          this.foam[k] = Math.min(1, this.foam[k] + foamBoost * w);
        }
      }
    }
  }

  /** Active directional water pump pushing seawater into moats, channels, or inland basins. */
  public pumpWater(
    wx: number,
    wz: number,
    dirX: number,
    dirZ: number,
    radius = 1.2,
    power = 0.75,
    dt = 0.016,
  ): boolean {
    const r = Math.max(0.45, radius);
    const r2 = r * r;
    const len = Math.hypot(dirX, dirZ) || 1;
    const ndx = dirX / len;
    const ndz = dirZ / len;
    const i0 = Math.max(1, Math.floor((wx - r - this.minX) / this.dx));
    const i1 = Math.min(this.nx - 2, Math.ceil((wx + r - this.minX) / this.dx));
    const j0 = Math.max(1, Math.floor((wz - r - this.minZ) / this.dz));
    const j1 = Math.min(this.nz - 2, Math.ceil((wz + r - this.minZ) / this.dz));
    const effDt = Math.max(0.004, Math.min(0.05, dt));
    const flowAdd = Math.max(0.05, Math.min(2.0, power)) * 0.72 * effDt;
    const momAdd = Math.max(0.1, Math.min(2.0, power)) * 8.5 * effDt;
    let pumped = false;
    for (let j = j0; j <= j1; j++) {
      const dz = this.cellZ(j) - wz;
      for (let i = i0; i <= i1; i++) {
        const dx = this.cellX(i) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        const k = j * this.nx + i;
        if (this.solid[k]) continue;
        const w = Math.pow(1 - Math.sqrt(d2) / r, 1.4);
        this.depth[k] = Math.min(4.8, this.depth[k] + flowAdd * w);
        this.surface[k] = this.ground[k] + this.depth[k];
        if (ndx < 0) this.fluxL[k] = Math.min(20, this.fluxL[k] - ndx * momAdd * w);
        else this.fluxR[k] = Math.min(20, this.fluxR[k] + ndx * momAdd * w);
        if (ndz < 0) this.fluxU[k] = Math.min(20, this.fluxU[k] - ndz * momAdd * w);
        else this.fluxD[k] = Math.min(20, this.fluxD[k] + ndz * momAdd * w);
        this.foam[k] = Math.min(1, this.foam[k] + 0.14 * w * effDt * 18);
        pumped = true;
      }
    }
    return pumped;
  }

  /** Steps the unified 2D shallow-water simulation with mass-conserving substeps. */
  public step(params: FluidStepParams): void {
    const clampedDt = Math.min(0.05, Math.max(0.001, params.dt));
    const substeps = clampedDt > 0.022 ? 4 : 3;
    const dt = clampedDt / substeps;
    const nx = this.nx;
    const nz = this.nz;
    const cellArea = this.dx * this.dz;
    const invCellArea = 1 / cellArea;
    const avgLen = (this.dx + this.dz) * 0.5;
    // Physical pipe conductance tuned closer to Earth gravity while keeping diorama flow crisp
    const gPipe = (14.8 * cellArea) / avgLen;
    const maxFluxClamp = 42.0;

    this.refSeaLevel = params.seaLevel;
    const chop = Math.max(0, params.chop);
    const windMag = Math.hypot(params.windX, params.windZ);
    const windDirX = windMag > 0.01 ? params.windX / windMag : 0;
    const windDirZ = windMag > 0.01 ? params.windZ / windMag : -1;

    // Realistic rainfall accumulation: skip deep open sea (handled by tide/boundary) and soften
    // buildup once elevated terrain already holds standing water so high dunes never flood infinitely,
    // while concave basins & moats still fill visibly during heavy storms.
    if (params.rain > 0.08) {
      const baseRainFill = params.rain * 0.024 * clampedDt;
      const shallowBedLimit = params.seaLevel - 0.35;
      const totalCells = nx * nz;
      for (let k = 0; k < totalCells; k++) {
        if (this.solid[k]) continue;
        const g = this.ground[k];
        if (g < shallowBedLimit) continue;
        const d = this.depth[k];
        const elev = g - params.seaLevel;
        if (elev > 0.12 && d >= 0.22) continue;
        const pondCapScale = elev > 0.12 ? Math.max(0.15, 1 - d / 0.22) : 1.0;
        this.depth[k] = d + baseRainFill * pondCapScale;
      }
      // Subtle raindrop impact ripples on open water
      if (Math.random() < params.rain * 0.65) {
        const rx = Math.floor(Math.random() * (nx - 2)) + 1;
        const rz = Math.floor(Math.random() * (nz - 3)) + 2;
        const rk = rz * nx + rx;
        if (!this.solid[rk] && this.depth[rk] > 0.18) {
          this.depth[rk] = Math.max(0, this.depth[rk] + (Math.random() > 0.5 ? 1 : -1) * 0.025 * params.rain);
        }
      }
    }

    // Precompute the 4 discrete depth-adaptive bottom friction factors once per substep (avoids ~21k Math.pow/frame!)
    const visc = params.viscosity ?? 0.35;
    const viscShift = (visc - 0.35) * 0.042;
    const dtScale = dt / 0.015;
    const dampDeep = Math.pow(Math.max(0.86, Math.min(0.996, 0.992 - viscShift)), dtScale);
    const dampMid = Math.pow(Math.max(0.86, Math.min(0.996, 0.980 - viscShift)), dtScale);
    const dampShallow = Math.pow(Math.max(0.86, Math.min(0.996, 0.956 - viscShift)), dtScale);
    const dampFilm = Math.pow(Math.max(0.86, Math.min(0.996, 0.918 - viscShift)), dtScale);
    const totalCells = nx * nz;
    const edgeRowStart = (nz - 1) * nx;

    for (let s = 0; s < substeps; s++) {
      const tNow = params.elapsed + s * dt;
      const preserveCrest = this.injectEdgeTimer > 0 || this.surgeTimer > 0;
      if (this.injectEdgeTimer > 0) {
        this.injectEdgeTimer = Math.max(0, this.injectEdgeTimer - dt);
      }

      // Compute smooth sustained bore surge envelope (ramp up ~20%, hold wall, ease down ~35%)
      let surgeEnv = 0;
      if (this.surgeTimer > 0) {
        const elapsedInSurge = this.surgeDuration - this.surgeTimer;
        const t = Math.max(0, Math.min(1, elapsedInSurge / Math.max(0.1, this.surgeDuration)));
        const rampUp = t < 0.2 ? (t / 0.2) * (t / 0.2) * (3 - 2 * (t / 0.2)) : 1;
        const easeDown = t > 0.65 ? 1 - ((t - 0.65) / 0.35) * ((t - 0.65) / 0.35) * (3 - 2 * ((t - 0.65) / 0.35)) : 1;
        surgeEnv = Math.max(0, rampUp * easeDown);
        this.surgeTimer = Math.max(0, this.surgeTimer - dt);
      }

      // 1. Open-ocean seaward boundary forcing (lunar tide + layered wave-sets + directional wind swell + storm cross-sea + sustained bore)
      const setEnv = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(tNow * 0.21)) + 0.16 * Math.cos(tNow * 0.095 + 1.1);
      const baseBlendRate = Math.min(1, dt * 6.5);
      for (let i = 0; i < nx; i++) {
        const wx = this.cellX(i);
        const kEdge = edgeRowStart + i;
        if (this.solid[kEdge]) continue;
        // Record previous boundary depth BEFORE forcing so dHdt foam reflects incoming boundary swells
        this.prevDepth[kEdge] = this.depth[kEdge];
        const wzEdge = this.cellZ(nz - 1);
        const windWave =
          Math.sin((wx * windDirX + wzEdge * windDirZ) * 0.55 - tNow * (1.55 + windMag * 0.85)) *
          (0.052 + windMag * 0.098 + chop * 0.048) *
          setEnv;
        const crossWave =
          params.stormCrossSea > 0.05
            ? Math.sin(wx * 0.62 - wzEdge * 0.34 + tNow * 2.25) * (0.115 * params.stormCrossSea * setEnv)
            : Math.sin(wx * 0.39 - wzEdge * 0.27 + tNow * 1.12) * 0.018;
        const baseSwell =
          (Math.sin(wx * 0.24 + tNow * 0.86) * (0.048 + chop * 0.046) +
            Math.cos(wx * 0.16 - tNow * 0.61) * (0.036 + chop * 0.03) +
            Math.sin(wx * 0.52 + tNow * 1.38) * (0.016 + chop * 0.02)) *
          setEnv;
        // Dual-phase swash & backwash harmonic pair: faster overtaking crests collide naturally with retreating water
        const swashDual =
          (Math.sin(tNow * 1.1 + wx * 0.14) * 0.055 + Math.sin(tNow * 2.3 + 1.4 - wx * 0.18) * 0.028) *
          (0.45 + Math.min(1.1, chop * 0.65));
        const edgeSurge =
          surgeEnv > 0.001
            ? this.surgeHeight * surgeEnv * (0.94 + 0.08 * Math.sin(wx * 0.26 + tNow * 1.4))
            : 0;
        const targetH = Math.max(
          0,
          params.seaLevel + baseSwell + swashDual + windWave + crossWave + edgeSurge - this.ground[kEdge],
        );
        // Soft sponge blend lets reflected waves leave the domain cleanly without erasing freshly injected crests!
        const blendRate =
          edgeSurge > 0.02
            ? Math.min(1, dt * 8.5)
            : preserveCrest && this.depth[kEdge] > targetH
              ? baseBlendRate * 0.2
              : baseBlendRate;
        this.depth[kEdge] = this.depth[kEdge] + (targetH - this.depth[kEdge]) * blendRate;
        this.surface[kEdge] = this.ground[kEdge] + this.depth[kEdge];
      }

      // 1b. Broad seaward bore feeder across [maxZ - surgeBandZ, maxZ] so waves roll inland with real volume
      if (surgeEnv > 0.01) {
        const zStart = Math.max(this.minZ + this.dz * 2, this.maxZ - this.surgeBandZ);
        const surgeBlend = Math.min(1, dt * 5.2);
        for (let j = 1; j < nz - 1; j++) {
          const wz = this.cellZ(j);
          if (wz < zStart) continue;
          const u = (wz - zStart) / Math.max(0.01, this.maxZ - zStart); // 0 front -> 1 sea edge
          const prof = Math.sin(Math.min(1, u * 1.08) * Math.PI * 0.5);
          const row = j * nx;
          for (let i = 0; i < nx; i++) {
            const k = row + i;
            if (this.solid[k]) continue;
            const wx = this.cellX(i);
            const crestCurve = 0.92 + 0.1 * Math.sin(wx * 0.25 + tNow * 1.35);
            const targetH = Math.max(0, params.seaLevel + this.surgeHeight * surgeEnv * prof * crestCurve - this.ground[k]);
            if (this.depth[k] < targetH) {
              this.depth[k] = this.depth[k] + (targetH - this.depth[k]) * surgeBlend;
              this.surface[k] = this.ground[k] + this.depth[k];
            }
            const targetFluxU = Math.min(9.0, (2.0 + this.surgeHeight * 1.9 * this.surgePower) * surgeEnv * prof);
            if (this.fluxU[k] < targetFluxU) {
              this.fluxU[k] = this.fluxU[k] + (targetFluxU - this.fluxU[k]) * Math.min(1, dt * 3.8);
            }
            if (this.surgePower > 0.7 && u > 0.15 && u < 0.7) {
              this.foam[k] = Math.min(1, this.foam[k] + dt * 0.85 * surgeEnv * prof);
            }
          }
        }
      }

      // 2. Decay impact foam & runup smoothly (preserve prevDepth already recorded for the boundary row)
      const foamDecay = Math.max(0, 1 - dt * 1.15);
      const runupDecay = Math.max(0, 1 - dt * 2.8);
      for (let k = 0; k < edgeRowStart; k++) {
        this.prevDepth[k] = this.depth[k];
        this.foam[k] *= foamDecay;
        this.runup[k] *= runupDecay;
      }
      for (let k = edgeRowStart; k < totalCells; k++) {
        this.foam[k] *= foamDecay;
        this.runup[k] *= runupDecay;
      }

      // 3. Update pipe fluxes from hydrostatic surface head difference + momentum + solid reflection
      for (let j = 0; j < nz; j++) {
        const row = j * nx;
        for (let i = 0; i < nx; i++) {
          const k = row + i;
          if (this.solid[k]) {
            this.fluxL[k] = 0;
            this.fluxR[k] = 0;
            this.fluxU[k] = 0;
            this.fluxD[k] = 0;
            continue;
          }

          const h = this.depth[k];
          const surf = this.ground[k] + h;
          this.surface[k] = surf;

          // Depth-adaptive bottom friction (precomputed outside cell loop)
          const baseDamp = h > 0.55 ? dampDeep : h > 0.16 ? dampMid : h > 0.04 ? dampShallow : dampFilm;
          const permDrag = this.drag[k] > 0 ? Math.max(0.6, 1 - this.drag[k] * dt * 7.5) : 1.0;
          const damp = baseDamp * permDrag;

          let fL = this.fluxL[k] * damp;
          let fR = this.fluxR[k] * damp;
          let fU = this.fluxU[k] * damp;
          let fD = this.fluxD[k] * damp;

          // Subtle directional wind push on open wet cells
          if (h > 0.06 && windMag > 0.05) {
            const wPush = dt * windMag * 0.45 * Math.min(1, h / 0.35);
            if (windDirX < 0) fL += -windDirX * wPush;
            else fR += windDirX * wPush;
            if (windDirZ < 0) fU += -windDirZ * wPush;
            else fD += windDirZ * wPush;
          }

          // Neighbor L (-X)
          if (i > 0) {
            const kL = k - 1;
            if (this.solid[kL]) {
              if (fL > 0.02) {
                const blocked = fL;
                fL = 0;
                // Reflect back right & wrap up/down
                fR += blocked * 0.42;
                fU += blocked * 0.22;
                fD += blocked * 0.22;
                const imp = Math.min(1, blocked * 0.22);
                this.runup[k] = Math.min(1, this.runup[k] + imp * 0.85);
                this.foam[k] = Math.min(1, this.foam[k] + imp * 0.65);
              }
            } else {
              const dh = surf - (this.ground[kL] + this.depth[kL]);
              fL = Math.max(0, Math.min(maxFluxClamp, fL + dt * gPipe * dh));
            }
          } else {
            fL = 0;
          }

          // Neighbor R (+X)
          if (i < nx - 1) {
            const kR = k + 1;
            if (this.solid[kR]) {
              if (fR > 0.02) {
                const blocked = fR;
                fR = 0;
                fL += blocked * 0.42;
                fU += blocked * 0.22;
                fD += blocked * 0.22;
                const imp = Math.min(1, blocked * 0.22);
                this.runup[k] = Math.min(1, this.runup[k] + imp * 0.85);
                this.foam[k] = Math.min(1, this.foam[k] + imp * 0.65);
              }
            } else {
              const dh = surf - (this.ground[kR] + this.depth[kR]);
              fR = Math.max(0, Math.min(maxFluxClamp, fR + dt * gPipe * dh));
            }
          } else {
            fR = 0;
          }

          // Neighbor U (-Z, inland toward beach & castle)
          if (j > 0) {
            const kU = k - nx;
            if (this.solid[kU]) {
              if (fU > 0.02) {
                const blocked = fU;
                fU = 0;
                // Dramatic coastal reflection + lateral diffraction around rocks & walls!
                fD += blocked * 0.46;
                fL += blocked * 0.27;
                fR += blocked * 0.27;
                const imp = Math.min(1, blocked * 0.26);
                this.runup[k] = Math.min(1, this.runup[k] + imp);
                this.foam[k] = Math.min(1, this.foam[k] + imp * 0.82);
              }
            } else {
              const dh = surf - (this.ground[kU] + this.depth[kU]);
              fU = Math.max(0, Math.min(maxFluxClamp, fU + dt * gPipe * dh));
            }
          } else {
            fU = 0;
          }

          // Neighbor D (+Z, seaward)
          if (j < nz - 1) {
            const kD = k + nx;
            if (this.solid[kD]) {
              if (fD > 0.02) {
                const blocked = fD;
                fD = 0;
                fU += blocked * 0.36;
                fL += blocked * 0.22;
                fR += blocked * 0.22;
                const imp = Math.min(1, blocked * 0.18);
                this.runup[k] = Math.min(1, this.runup[k] + imp * 0.6);
                this.foam[k] = Math.min(1, this.foam[k] + imp * 0.5);
              }
            } else {
              const dh = surf - (this.ground[kD] + this.depth[kD]);
              fD = Math.max(0, Math.min(maxFluxClamp, fD + dt * gPipe * dh));
            }
          } else {
            fD = 0;
          }

          // Isotropic diagonal downhill bias: nudges outflow toward lower diagonal neighbors
          // while strictly checking cardinal solids so flux NEVER leaks into solid walls!
          if (h > 0.008 && i > 0 && i < nx - 1 && j > 0 && j < nz - 1) {
            const diagBoost = dt * gPipe * 0.255;
            const openL = !this.solid[k - 1];
            const openR = !this.solid[k + 1];
            const openU = !this.solid[k - nx];
            const openD = !this.solid[k + nx];
            if ((openL || openU) && !this.solid[k - nx - 1]) {
              const dLU = surf - (this.ground[k - nx - 1] + this.depth[k - nx - 1]);
              if (dLU > 0.005) {
                const q = dLU * diagBoost;
                if (openL && openU) {
                  fL += q * 0.5;
                  fU += q * 0.5;
                } else if (openL) {
                  fL += q;
                } else {
                  fU += q;
                }
              }
            }
            if ((openR || openU) && !this.solid[k - nx + 1]) {
              const dRU = surf - (this.ground[k - nx + 1] + this.depth[k - nx + 1]);
              if (dRU > 0.005) {
                const q = dRU * diagBoost;
                if (openR && openU) {
                  fR += q * 0.5;
                  fU += q * 0.5;
                } else if (openR) {
                  fR += q;
                } else {
                  fU += q;
                }
              }
            }
            if ((openL || openD) && !this.solid[k + nx - 1]) {
              const dLD = surf - (this.ground[k + nx - 1] + this.depth[k + nx - 1]);
              if (dLD > 0.005) {
                const q = dLD * diagBoost;
                if (openL && openD) {
                  fL += q * 0.5;
                  fD += q * 0.5;
                } else if (openL) {
                  fL += q;
                } else {
                  fD += q;
                }
              }
            }
            if ((openR || openD) && !this.solid[k + nx + 1]) {
              const dRD = surf - (this.ground[k + nx + 1] + this.depth[k + nx + 1]);
              if (dRD > 0.005) {
                const q = dRD * diagBoost;
                if (openR && openD) {
                  fR += q * 0.5;
                  fD += q * 0.5;
                } else if (openR) {
                  fR += q;
                } else {
                  fD += q;
                }
              }
            }
          }

          // Enforce flux clamp after diagonal boost so no single pipe exceeds stability ceiling
          if (fL > maxFluxClamp) fL = maxFluxClamp;
          if (fR > maxFluxClamp) fR = maxFluxClamp;
          if (fU > maxFluxClamp) fU = maxFluxClamp;
          if (fD > maxFluxClamp) fD = maxFluxClamp;

          // Mass conservation scaling: total outflow can NEVER exceed available water volume!
          const totalOut = (fL + fR + fU + fD) * dt;
          if (totalOut > 0.00001) {
            const maxVol = h * cellArea;
            if (totalOut > maxVol) {
              const kScale = maxVol / totalOut;
              fL *= kScale;
              fR *= kScale;
              fU *= kScale;
              fD *= kScale;
            }
          }

          this.fluxL[k] = fL;
          this.fluxR[k] = fR;
          this.fluxU[k] = fU;
          this.fluxD[k] = fD;
        }
      }

      // 4. Integrate water depth, velocity field & natural breaking-crest foam
      for (let j = 0; j < nz; j++) {
        const row = j * nx;
        for (let i = 0; i < nx; i++) {
          const k = row + i;
          if (this.solid[k]) {
            this.depth[k] = 0;
            this.vx[k] = 0;
            this.vz[k] = 0;
            this.surface[k] = this.ground[k];
            continue;
          }

          const inL = i > 0 ? this.fluxR[k - 1] : 0;
          const inR = i < nx - 1 ? this.fluxL[k + 1] : 0;
          const inU = j > 0 ? this.fluxD[k - nx] : 0;
          const inD = j < nz - 1 ? this.fluxU[k + nx] : 0;
          const outSum = this.fluxL[k] + this.fluxR[k] + this.fluxU[k] + this.fluxD[k];
          const dVol = (inL + inR + inU + inD - outSum) * dt;
          let newH = Math.max(0, this.depth[k] + dVol * invCellArea);

          // Average horizontal flow velocity across cell (responsive shallow swash film speed!)
          const denom = Math.max(0.065, newH * this.dz);
          const denomZ = Math.max(0.065, newH * this.dx);
          const uVel = 0.5 * ((inL - this.fluxL[k]) + (this.fluxR[k] - inR)) / denom;
          const vVel = 0.5 * ((inU - this.fluxU[k]) + (this.fluxD[k] - inD)) / denomZ;
          const cvx = Math.max(-9, Math.min(9, uVel));
          const cvz = Math.max(-9, Math.min(9, vVel));
          const speedSq = cvx * cvx + cvz * cvz;

          // Natural porous sand percolation / drainage using unmodified prevDepth for neighbor symmetry:
          if (newH > 0.0001) {
            const surfNow = this.ground[k] + newH;
            const elevAboveTable = surfNow - params.seaLevel;
            if (elevAboveTable > 0.015) {
              const hasLowerNeighbor =
                (i > 0 && !this.solid[k - 1] && this.ground[k - 1] + this.prevDepth[k - 1] < surfNow - 0.018) ||
                (i < nx - 1 && !this.solid[k + 1] && this.ground[k + 1] + this.prevDepth[k + 1] < surfNow - 0.018) ||
                (j > 0 && !this.solid[k - nx] && this.ground[k - nx] + this.prevDepth[k - nx] < surfNow - 0.018) ||
                (j < nz - 1 && !this.solid[k + nx] && this.ground[k + nx] + this.prevDepth[k + nx] < surfNow - 0.018);
              const filmFactor = newH < 0.055 ? 1.8 : newH < 0.14 ? 1.25 : 0.78;
              const slopeFactor = hasLowerNeighbor ? 0.12 : 1.0;
              const calmFactor = speedSq < 0.0025 ? 1.3 : speedSq < 0.0625 ? 0.38 : 0.08;
              const rainRelief = hasLowerNeighbor
                ? Math.max(0.28, 1 - params.rain * 0.72)
                : Math.max(0.06, 1 - params.rain * 0.94);
              const soakRate =
                Math.min(0.044, (0.018 + Math.min(0.026, elevAboveTable * 0.03)) * filmFactor * calmFactor * slopeFactor) *
                rainRelief;
              newH = Math.max(0, newH - soakRate * dt);
              if (newH < 0.0018 && params.rain < 0.25) {
                newH = 0;
                this.foam[k] *= 0.75;
              }
            }
          }

          // Sun-driven shallow evaporation above sea level (smooth depth taper + wave, umbrella & drifting cloud shade)
          const sunHeat = params.sunIntensity ?? 0;
          if (sunHeat > 0.02 && newH > 0 && newH < 0.35 && params.rain < 0.15) {
            const depthTaper = 1 - newH / 0.35;
            const tableBias = this.ground[k] + newH > params.seaLevel + 0.01 ? 1.0 : 0.0;
            if (tableBias > 0) {
              let cloudShade = 0;
              if ((params.cloudOpacity ?? 0) > 0.01) {
                const cpx = (this.cellX(i) + (params.sunOffsetX ?? 0)) * 0.13 + (params.cloudTime ?? 0) * 0.022;
                const cpz = (this.cellZ(j) + (params.sunOffsetZ ?? 0)) * 0.13 + (params.cloudTime ?? 0) * 0.007;
                const c1 = Math.sin(cpx * 1.45 + Math.sin(cpz * 1.15) * 1.1) * 0.5 + 0.5;
                const c2 = Math.cos(cpx * 0.85 - cpz * 1.75 + 1.4) * 0.5 + 0.5;
                const prod = c1 * c2 * 1.15;
                if (prod > 0.52) {
                  cloudShade = Math.min(1, (prod - 0.52) / 0.36) * (params.cloudOpacity ?? 0);
                }
              }
              const combinedShade = Math.max(this.shadow[k], this.overheadShade[k], cloudShade);
              const shadeRelief = 1 - Math.min(0.85, combinedShade * 0.85);
              const evapBase = (params.evaporationRate ?? 0.009) * sunHeat * depthTaper;
              newH = Math.max(0, newH - evapBase * shadeRelief * dt);
            }
          }

          this.depth[k] = newH;
          this.surface[k] = this.ground[k] + newH;
          this.vx[k] = newH > 0 ? cvx : 0;
          this.vz[k] = newH > 0 ? cvz : 0;

          // Natural foam generation from steep rising bore / breaking shallow front / high-speed shear
          const dHdt = (newH - this.prevDepth[k]) / Math.max(0.001, dt);
          if (newH > 0.015) {
            if (newH < 0.42 && dHdt > 0.18) {
              this.foam[k] = Math.min(1, this.foam[k] + Math.min(0.35, (dHdt - 0.18) * 0.22));
            }
            if (speedSq > 1.8225) {
              const speed = Math.sqrt(speedSq);
              this.foam[k] = Math.min(1, this.foam[k] + Math.min(0.16, (speed - 1.35) * 0.055 * (1 + chop * 0.35)));
              if (this.drag[k] > 0.15) {
                this.foam[k] = Math.min(1, this.foam[k] + 0.04 * this.drag[k] * speed * dt * 10);
              }
            } else if (this.drag[k] > 0.15 && speedSq > 0.2025) {
              this.foam[k] = Math.min(1, this.foam[k] + 0.04 * this.drag[k] * Math.sqrt(speedSq) * dt * 10);
            }
          }
        }
      }

      // 5. Two-pass symmetric vorticity confinement (gradient of |curl|, zero in-place sweep bias!)
      const eddyGain = Math.min(0.42, dt * (2.5 + chop * 0.85));
      this.curlBuf.fill(0);
      for (let j = 1; j < nz - 1; j++) {
        const row = j * nx;
        for (let i = 1; i < nx - 1; i++) {
          const k = row + i;
          if (this.solid[k] || this.depth[k] < 0.045) continue;
          const dvzDx = (this.vz[k + 1] - this.vz[k - 1]) * 0.5;
          const dvxDz = (this.vx[k + nx] - this.vx[k - nx]) * 0.5;
          this.curlBuf[k] = dvzDx - dvxDz;
        }
      }
      for (let j = 1; j < nz - 1; j++) {
        const row = j * nx;
        for (let i = 1; i < nx - 1; i++) {
          const k = row + i;
          const curl = this.curlBuf[k];
          const absCurl = Math.abs(curl);
          if (absCurl < 0.24) continue;
          const gradX = Math.abs(this.curlBuf[k + 1]) - Math.abs(this.curlBuf[k - 1]);
          const gradZ = Math.abs(this.curlBuf[k + nx]) - Math.abs(this.curlBuf[k - nx]);
          const gradLen = Math.hypot(gradX, gradZ);
          if (gradLen < 0.001) continue;
          const nxCurl = gradX / gradLen;
          const nzCurl = gradZ / gradLen;
          const nearSolid =
            this.solid[k - 1] || this.solid[k + 1] || this.solid[k - nx] || this.solid[k + nx];
          const swirlAmp = Math.min(0.75, (absCurl - 0.24) * eddyGain * (nearSolid ? 1.55 : 0.72));
          // Confinement force = (N x curl) perpendicular to gradient of |curl|
          this.vx[k] = Math.max(-9, Math.min(9, this.vx[k] + nzCurl * curl * swirlAmp));
          this.vz[k] = Math.max(-9, Math.min(9, this.vz[k] - nxCurl * curl * swirlAmp));
          this.foam[k] = Math.min(1, this.foam[k] + Math.min(0.08, absCurl * 0.028 * dt * 10));
        }
      }

      // 6. Mass-conserving sediment transport (wave-energy entrainment -> donor-cell advection -> 5-point soft deposition -> wet thermal smoothing)
      // Strictly conserves sum(suspendedSand) + sum(bedDelta) === 0 across the entire domain.
      const pickupThresh = 0.65;
      const depositThresh = 0.36;
      const maxSed = 0.6;
      const maxBedErode = -0.35;
      const invDx = 1 / this.dx;
      const invDz = 1 / this.dz;

      // Helper: spread deposited sand smoothly across (i, j) + 4 non-solid cardinal neighbors (exact mass conservation!)
      const depositSoftKernel = (i: number, j: number, amount: number) => {
        if (amount <= 0) return;
        const k = j * nx + i;
        let wSum = 0.4;
        const wL = i > 0 && !this.solid[k - 1] ? 0.15 : 0;
        const wR = i < nx - 1 && !this.solid[k + 1] ? 0.15 : 0;
        const wU = j > 0 && !this.solid[k - nx] ? 0.15 : 0;
        const wD = j < nz - 1 && !this.solid[k + nx] ? 0.15 : 0;
        wSum += wL + wR + wU + wD;
        const invW = amount / wSum;
        this.bedDelta[k] += 0.4 * invW;
        if (wL > 0) this.bedDelta[k - 1] += wL * invW;
        if (wR > 0) this.bedDelta[k + 1] += wR * invW;
        if (wU > 0) this.bedDelta[k - nx] += wU * invW;
        if (wD > 0) this.bedDelta[k + nx] += wD * invW;
      };

      // 6a. Wave-energy pickup & clamped soft kernel deposition
      for (let j = 0; j < nz; j++) {
        const row = j * nx;
        for (let i = 0; i < nx; i++) {
          const k = row + i;
          if (this.solid[k]) {
            if (this.suspendedSand[k] > 0) {
              this.bedDelta[k] += this.suspendedSand[k];
              this.suspendedSand[k] = 0;
            }
            continue;
          }
          const h = this.depth[k];
          let sed = this.suspendedSand[k];
          if (h < 0.01) {
            if (sed > 0) {
              const drop = Math.min(sed, 0.08 * dt + sed * 0.35);
              depositSoftKernel(i, j, drop);
              sed -= drop;
              if (sed < 1e-6) {
                if (sed > 0) depositSoftKernel(i, j, sed);
                sed = 0;
              }
              this.suspendedSand[k] = sed;
            }
            continue;
          }
          const spd = Math.hypot(this.vx[k], this.vz[k]);
          const waveEnergy = h * spd * spd;
          if ((spd > pickupThresh || waveEnergy > 0.15) && sed < maxSed && this.bedDelta[k] > maxBedErode) {
            const shallowGain = Math.max(0.2, 1.0 - Math.min(0.8, h * 0.48));
            const energyRate = waveEnergy > 0.15 ? Math.min(0.16 * dt, waveEnergy * 0.14 * shallowGain * dt) : 0;
            const speedRate = spd > pickupThresh ? (spd - pickupThresh) * 0.095 * shallowGain * dt : 0;
            const erode = Math.min(
              maxSed - sed,
              this.bedDelta[k] - maxBedErode,
              Math.max(speedRate, energyRate),
            );
            if (erode > 0) {
              sed += erode;
              this.bedDelta[k] -= erode;
            }
          } else if (spd < depositThresh && sed > 0) {
            const settleFrac = (1 - spd / depositThresh) * 0.55 * dt;
            const settle = Math.min(
              sed,
              0.08 * dt,
              Math.max(0, settleFrac * sed + 0.018 * dt * (1 - spd / depositThresh)),
            );
            sed -= settle;
            depositSoftKernel(i, j, settle);
          }
          this.suspendedSand[k] = sed;
        }
      }

      // 6b. Conservative donor-cell advection (blocked strictly by solid walls & domain bounds)
      this.sedScratch.fill(0);
      for (let j = 0; j < nz; j++) {
        const row = j * nx;
        for (let i = 0; i < nx; i++) {
          const k = row + i;
          const sed = this.suspendedSand[k];
          if (sed <= 1e-6) continue;
          const u = this.vx[k];
          const w = this.vz[k];
          let outL = u < 0 && i > 0 && !this.solid[k - 1] ? Math.min(0.45, -u * dt * invDx) : 0;
          let outR = u > 0 && i < nx - 1 && !this.solid[k + 1] ? Math.min(0.45, u * dt * invDx) : 0;
          let outU = w < 0 && j > 0 && !this.solid[k - nx] ? Math.min(0.45, -w * dt * invDz) : 0;
          let outD = w > 0 && j < nz - 1 && !this.solid[k + nx] ? Math.min(0.45, w * dt * invDz) : 0;
          const outSum = outL + outR + outU + outD;
          if (outSum > 0.85) {
            const s = 0.85 / outSum;
            outL *= s;
            outR *= s;
            outU *= s;
            outD *= s;
          }
          const stay = 1 - (outL + outR + outU + outD);
          this.sedScratch[k] += sed * stay;
          if (outL > 0) this.sedScratch[k - 1] += sed * outL;
          if (outR > 0) this.sedScratch[k + 1] += sed * outR;
          if (outU > 0) this.sedScratch[k - nx] += sed * outU;
          if (outD > 0) this.sedScratch[k + nx] += sed * outD;
        }
      }
      this.suspendedSand.set(this.sedScratch);

      // 6c. Wet Thermal Erosion (angle-of-repose relaxation on bedDelta)
      // Strictly mass-conserving: prevents vertical sand spikes when deep waves/tsunamis sweep the beach!
      this.sedScratch.fill(0);
      for (let j = 1; j < nz - 1; j++) {
        const row = j * nx;
        for (let i = 1; i < nx - 1; i++) {
          const k = row + i;
          if (this.solid[k]) continue;
          const h = this.depth[k];
          const talus = h > 0.3 ? 0.05 : h > 0.05 ? 0.09 : 0.14;
          const relax = Math.min(0.32, (h > 0.3 ? 3.8 : 1.4) * dt);
          const cur = this.bedDelta[k];
          if (Math.abs(cur) < 1e-4) continue;
          const neighbors = this.sedNeighborBuf;
          neighbors[0] = k - 1;
          neighbors[1] = k + 1;
          neighbors[2] = k - nx;
          neighbors[3] = k + nx;
          let maxDiff = 0;
          let sumExcess = 0;
          for (let m = 0; m < 4; m++) {
            const nk = neighbors[m];
            if (this.solid[nk]) continue;
            const d = cur - this.bedDelta[nk];
            if (d > talus) {
              const ex = d - talus;
              sumExcess += ex;
              if (ex > maxDiff) maxDiff = ex;
            }
          }
          if (sumExcess <= 1e-5) continue;
          const moveBudget = maxDiff * 0.5 * relax;
          for (let m = 0; m < 4; m++) {
            const nk = neighbors[m];
            if (this.solid[nk]) continue;
            const d = cur - this.bedDelta[nk];
            if (d > talus) {
              const shift = moveBudget * ((d - talus) / sumExcess);
              this.sedScratch[k] -= shift;
              this.sedScratch[nk] += shift;
            }
          }
        }
      }
      for (let k = 0; k < nx * nz; k++) {
        this.bedDelta[k] += this.sedScratch[k];
      }
    }
  }

  /** Zero-allocation bilinear query into caller-supplied `out` object. */
  public sampleInto(wx: number, wz: number, out: FluidSample): FluidSample {
    const nx = this.nx;
    const fx = Math.max(0, Math.min(nx - 1.001, (wx - this.minX) / this.dx));
    const fz = Math.max(0, Math.min(this.nz - 1.001, (wz - this.minZ) / this.dz));
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fz);
    const tx = fx - i0;
    const tz = fz - j0;

    const k00 = j0 * nx + i0;
    const k10 = k00 + 1;
    const k01 = k00 + nx;
    const k11 = k01 + 1;

    const dArr = this.depth;
    const dA = dArr[k00] + (dArr[k10] - dArr[k00]) * tx;
    const dB = dArr[k01] + (dArr[k11] - dArr[k01]) * tx;
    const rawDepth = dA + (dB - dA) * tz;
    const depth = rawDepth > 0 ? rawDepth : 0;

    const gArr = this.ground;
    const gA = gArr[k00] + (gArr[k10] - gArr[k00]) * tx;
    const gB = gArr[k01] + (gArr[k11] - gArr[k01]) * tx;
    const ground = gA + (gB - gA) * tz;

    const surfaceY = depth > 0.002 ? ground + depth : ground - 0.04;

    const vxArr = this.vx;
    const vxA = vxArr[k00] + (vxArr[k10] - vxArr[k00]) * tx;
    const vxB = vxArr[k01] + (vxArr[k11] - vxArr[k01]) * tx;

    const vzArr = this.vz;
    const vzA = vzArr[k00] + (vzArr[k10] - vzArr[k00]) * tx;
    const vzB = vzArr[k01] + (vzArr[k11] - vzArr[k01]) * tx;

    const fArr = this.foam;
    const fA = fArr[k00] + (fArr[k10] - fArr[k00]) * tx;
    const fB = fArr[k01] + (fArr[k11] - fArr[k01]) * tx;
    const foam = fA + (fB - fA) * tz;

    const rArr = this.runup;
    const rA = rArr[k00] + (rArr[k10] - rArr[k00]) * tx;
    const rB = rArr[k01] + (rArr[k11] - rArr[k01]) * tx;
    const runup = rA + (rB - rA) * tz;

    const sArr = this.shadow;
    const sA = sArr[k00] + (sArr[k10] - sArr[k00]) * tx;
    const sB = sArr[k01] + (sArr[k11] - sArr[k01]) * tx;
    const shadow = sA + (sB - sA) * tz;

    out.surfaceY = surfaceY;
    out.depth = depth;
    out.lift = depth > 0.002 ? surfaceY - this.refSeaLevel : 0;
    out.vx = vxA + (vxB - vxA) * tz;
    out.vz = vzA + (vzB - vzA) * tz;
    out.foam = foam < 1 ? foam : 1;
    out.runup = runup < 1 ? runup : 1;
    out.shadow = shadow < 1 ? shadow : 1;
    return out;
  }

  /** Lightweight bilinear surface elevation query (avoids interpolating velocity/foam/shadow). */
  public sampleSurfaceY(wx: number, wz: number): number {
    const nx = this.nx;
    const fx = Math.max(0, Math.min(nx - 1.001, (wx - this.minX) / this.dx));
    const fz = Math.max(0, Math.min(this.nz - 1.001, (wz - this.minZ) / this.dz));
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fz);
    const tx = fx - i0;
    const tz = fz - j0;

    const k00 = j0 * nx + i0;
    const k10 = k00 + 1;
    const k01 = k00 + nx;
    const k11 = k01 + 1;

    const dArr = this.depth;
    const dA = dArr[k00] + (dArr[k10] - dArr[k00]) * tx;
    const dB = dArr[k01] + (dArr[k11] - dArr[k01]) * tx;
    const rawDepth = dA + (dB - dA) * tz;
    const depth = rawDepth > 0 ? rawDepth : 0;

    const gArr = this.ground;
    const gA = gArr[k00] + (gArr[k10] - gArr[k00]) * tx;
    const gB = gArr[k01] + (gArr[k11] - gArr[k01]) * tx;
    const ground = gA + (gB - gA) * tz;

    return depth > 0.002 ? ground + depth : ground - 0.04;
  }

  /** Zero-allocation bilinear query of suspended sand concentration (0..0.6). */
  public sampleSedimentAt(wx: number, wz: number): number {
    const nx = this.nx;
    const fx = Math.max(0, Math.min(nx - 1.001, (wx - this.minX) / this.dx));
    const fz = Math.max(0, Math.min(this.nz - 1.001, (wz - this.minZ) / this.dz));
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fz);
    const tx = fx - i0;
    const tz = fz - j0;
    const k00 = j0 * nx + i0;
    const sArr = this.suspendedSand;
    const a = sArr[k00] + (sArr[k00 + 1] - sArr[k00]) * tx;
    const b = sArr[k00 + nx] + (sArr[k00 + nx + 1] - sArr[k00 + nx]) * tx;
    const val = a + (b - a) * tz;
    return val > 0 ? val : 0;
  }

  /** Zero-allocation bilinear query of net bed elevation delta (+ sandbar, - scour). */
  public sampleBedDeltaAt(wx: number, wz: number): number {
    const nx = this.nx;
    const fx = Math.max(0, Math.min(nx - 1.001, (wx - this.minX) / this.dx));
    const fz = Math.max(0, Math.min(this.nz - 1.001, (wz - this.minZ) / this.dz));
    const i0 = Math.floor(fx);
    const j0 = Math.floor(fz);
    const tx = fx - i0;
    const tz = fz - j0;
    const k00 = j0 * nx + i0;
    const bArr = this.bedDelta;
    const a = bArr[k00] + (bArr[k00 + 1] - bArr[k00]) * tx;
    const b = bArr[k00 + nx] + (bArr[k00 + nx + 1] - bArr[k00 + nx]) * tx;
    return a + (b - a) * tz;
  }

  /** Total suspended sand mass across the fluid grid (for diagnostics & mass conservation tests). */
  public getTotalSuspendedSand(): number {
    let sum = 0;
    for (let k = 0; k < this.suspendedSand.length; k++) sum += this.suspendedSand[k];
    return sum;
  }

  /** Total cumulative bed delta across the fluid grid (+ deposited, - eroded). */
  public getTotalBedDelta(): number {
    let sum = 0;
    for (let k = 0; k < this.bedDelta.length; k++) sum += this.bedDelta[k];
    return sum;
  }

  /** Smooth bilinear query anywhere inside the diorama domain. */
  public sample(wx: number, wz: number): FluidSample {
    return this.sampleInto(wx, wz, {
      surfaceY: 0,
      depth: 0,
      lift: 0,
      vx: 0,
      vz: 0,
      foam: 0,
      runup: 0,
      shadow: 0,
    });
  }
}
