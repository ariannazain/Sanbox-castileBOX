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

  private readonly prevDepth: Float32Array;
  private refSeaLevel = 0;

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
    this.prevDepth = new Float32Array(n);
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
    }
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

  /** Recomputes soft sheltered shadow behind solid obstacles along the inland (-Z) wave path. */
  public recomputeShadowMask(): void {
    this.shadow.fill(0);
    // Propagate inland from ocean (+Z) -> shore (-Z)
    for (let j = this.nz - 2; j >= 0; j--) {
      for (let i = 0; i < this.nx; i++) {
        const k = j * this.nx + i;
        if (this.solid[k]) {
          this.shadow[k] = 1.0;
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
        // Shelter gradually fills in via diffraction inland
        this.shadow[k] = Math.max(0, sideAvg * 0.88 - 0.045);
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
        const addH = Math.max(0, opts.height * prof * latWeight * organic);
        this.depth[k] += addH;
        // Inject forward inland (-Z = fluxU) momentum proportional to wave power!
        const addMom = Math.max(0, opts.momentum * prof * latWeight * organic);
        this.fluxU[k] += addMom;
        // Gentle crest breaking foam hints on strong waves
        if (opts.power > 0.75) {
          this.foam[k] = Math.min(1, this.foam[k] + prof * Math.min(0.45, (opts.power - 0.55) * 0.38));
        }
      }
    }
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
        if (foamBoost > 0) {
          this.foam[k] = Math.min(1, this.foam[k] + foamBoost * w);
        }
      }
    }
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

    // Real rainfall accumulation across open non-solid ground (pools/moats fill visibly during heavy storms!)
    if (params.rain > 0.08) {
      const rainFill = params.rain * 0.024 * clampedDt;
      const totalCells = nx * nz;
      for (let k = 0; k < totalCells; k++) {
        if (!this.solid[k]) {
          this.depth[k] += rainFill;
        }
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

    for (let s = 0; s < substeps; s++) {
      const tNow = params.elapsed + s * dt;

      // 1. Open-ocean seaward boundary forcing (lunar tide + layered wave-sets + directional wind swell + storm cross-sea)
      const setEnv = 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(tNow * 0.21)) + 0.16 * Math.cos(tNow * 0.095 + 1.1);
      for (let i = 0; i < nx; i++) {
        const wx = this.cellX(i);
        const kEdge = (nz - 1) * nx + i;
        if (this.solid[kEdge]) continue;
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
        const targetH = Math.max(0, params.seaLevel + baseSwell + windWave + crossWave - this.ground[kEdge]);
        // Soft sponge blend lets reflected waves leave the domain cleanly instead of trapping artificial walls!
        const blendRate = Math.min(1, dt * 6.5);
        this.depth[kEdge] = this.depth[kEdge] + (targetH - this.depth[kEdge]) * blendRate;
        this.surface[kEdge] = this.ground[kEdge] + this.depth[kEdge];
      }

      // 2. Decay impact foam & runup smoothly
      const foamDecay = Math.max(0, 1 - dt * 1.15);
      const runupDecay = Math.max(0, 1 - dt * 2.8);
      for (let k = 0; k < nx * nz; k++) {
        this.prevDepth[k] = this.depth[k];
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

          // Depth-adaptive bottom friction (time-step invariant across 2/3/4 substeps),
          // modulated smoothly by player-controlled water viscosity slider!
          const rawBaseDamp = h > 0.55 ? 0.992 : h > 0.16 ? 0.980 : h > 0.04 ? 0.956 : 0.918;
          const visc = params.viscosity ?? 0.35;
          const viscShift = (visc - 0.35) * 0.042;
          const effBaseDamp = Math.max(0.86, Math.min(0.996, rawBaseDamp - viscShift));
          const baseDamp = Math.pow(effBaseDamp, dt / 0.015);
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
          // so dug trenches and streams curve smoothly instead of flowing strictly axis-aligned!
          if (h > 0.008 && i > 0 && i < nx - 1 && j > 0 && j < nz - 1) {
            // 1/sqrt(2) distance scaling keeps diagonal conductance isotropic with axis pipes
            const diagBoost = dt * gPipe * 0.255;
            const dLU = surf - (this.ground[k - nx - 1] + this.depth[k - nx - 1]);
            const dRU = surf - (this.ground[k - nx + 1] + this.depth[k - nx + 1]);
            const dLD = surf - (this.ground[k + nx - 1] + this.depth[k + nx - 1]);
            const dRD = surf - (this.ground[k + nx + 1] + this.depth[k + nx + 1]);
            if (dLU > 0.005 && !this.solid[k - nx - 1]) {
              const q = dLU * diagBoost;
              fL += q * 0.5;
              fU += q * 0.5;
            }
            if (dRU > 0.005 && !this.solid[k - nx + 1]) {
              const q = dRU * diagBoost;
              fR += q * 0.5;
              fU += q * 0.5;
            }
            if (dLD > 0.005 && !this.solid[k + nx - 1]) {
              const q = dLD * diagBoost;
              fL += q * 0.5;
              fD += q * 0.5;
            }
            if (dRD > 0.005 && !this.solid[k + nx + 1]) {
              const q = dRD * diagBoost;
              fR += q * 0.5;
              fD += q * 0.5;
            }
          }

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
          const speed = Math.hypot(cvx, cvz);

          // Natural porous sand percolation / drainage:
          // - Below the water table (ocean & sea-level trenches): stays flooded permanently.
          // - On a slope / carved channel (has a lower neighbor or active velocity): prioritizes flowing downhill!
          // - Trapped stagnant pool in a flat hollow above sea level: steadily soaks into porous sand!
          if (newH > 0.0001) {
            const surfNow = this.ground[k] + newH;
            const elevAboveTable = surfNow - params.seaLevel;
            if (elevAboveTable > 0.015) {
              const hasLowerNeighbor =
                (i > 0 && !this.solid[k - 1] && this.ground[k - 1] + this.depth[k - 1] < surfNow - 0.018) ||
                (i < nx - 1 && !this.solid[k + 1] && this.ground[k + 1] + this.depth[k + 1] < surfNow - 0.018) ||
                (j > 0 && !this.solid[k - nx] && this.ground[k - nx] + this.depth[k - nx] < surfNow - 0.018) ||
                (j < nz - 1 && !this.solid[k + nx] && this.ground[k + nx] + this.depth[k + nx] < surfNow - 0.018);
              const filmFactor = newH < 0.055 ? 1.8 : newH < 0.14 ? 1.25 : 0.78;
              const slopeFactor = hasLowerNeighbor ? 0.12 : 1.0;
              const calmFactor = speed < 0.05 ? 1.3 : speed < 0.25 ? 0.38 : 0.08;
              const rainRelief = Math.max(0.06, 1 - params.rain * 0.94);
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

          this.depth[k] = newH;
          this.surface[k] = this.ground[k] + newH;
          this.vx[k] = newH > 0 ? cvx : 0;
          this.vz[k] = newH > 0 ? cvz : 0;

          // Natural foam generation from steep rising bore / breaking shallow front / high-speed shear
          const dHdt = (newH - this.prevDepth[k]) / Math.max(0.001, dt);
          if (newH > 0.015) {
            // Breaking bore / swash front on shallow sand
            if (newH < 0.42 && dHdt > 0.18) {
              this.foam[k] = Math.min(1, this.foam[k] + Math.min(0.35, (dHdt - 0.18) * 0.22));
            }
            // High-speed turbulent crest / whitecap
            if (speed > 1.35) {
              this.foam[k] = Math.min(1, this.foam[k] + Math.min(0.16, (speed - 1.35) * 0.055 * (1 + chop * 0.35)));
            }
            // Permeable obstacle wake foam
            if (this.drag[k] > 0.15 && speed > 0.45) {
              this.foam[k] = Math.min(1, this.foam[k] + 0.04 * this.drag[k] * speed * dt * 10);
            }
          }
        }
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
