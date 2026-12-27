/**
 * Chunked 3D Signed Distance Field (SDF) Voxel + Naive Surface Nets sand engine.
 *
 * Sign convention:
 *   sdf < 0  => solid packed sand
 *   sdf > 0  => empty air
 *
 * Supports:
 *   - Smooth CSG union (smin) for seamless fillets where sand structures meet the beach
 *   - Smooth CSG subtraction (smax) for real hollow arches, tunnels, overhangs & shovel scoops
 *   - Local chunked mesh extraction via Naive Surface Nets (zero cracks, smooth gradient normals)
 *   - Local angle-of-repose slumping & wave/rain surface erosion
 *   - Compact sparse serialization for persistence
 */

export type VoxelSandTool =
  | 'none'
  | 'tower'
  | 'wall'
  | 'arch'
  | 'dome'
  | 'pyramid'
  | 'bucket'
  | 'scoop'
  | 'deposit'
  | 'sprayer'
  | 'rake';

export enum VoxelMaterial {
  DrySand = 0,
  WetSand = 1,
  Reinforced = 2,
  Rock = 3,
  Wood = 4,
}

export interface VoxelMaterialResistance {
  /** Erosion multiplier under rain (0 = immune, >1 = faster melt). */
  rain: number;
  /** Erosion multiplier under waves/current (0 = immune, >1 = faster washout). */
  wave: number;
  /** Erosion multiplier under dry wind drift (0 = immune, >1 = faster drift). */
  wind: number;
}

export const VOXEL_MATERIAL_RESISTANCE: Readonly<Record<VoxelMaterial, VoxelMaterialResistance>> = {
  [VoxelMaterial.DrySand]: { rain: 1.45, wave: 1.4, wind: 1.35 },
  [VoxelMaterial.WetSand]: { rain: 0.72, wave: 0.9, wind: 0.18 },
  [VoxelMaterial.Reinforced]: { rain: 0.35, wave: 0.48, wind: 0.05 },
  [VoxelMaterial.Rock]: { rain: 0.0, wave: 0.14, wind: 0.0 },
  [VoxelMaterial.Wood]: { rain: 0.18, wave: 0.55, wind: 0.08 },
};

export interface VoxelSandConfig {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  voxelSize?: number;
  chunkSize?: number;
  /** Render entire beach + seabed + structures as one unified Surface Nets volume (disables flat-floor skipping). */
  fullTerrain?: boolean;
  /** Optional world-space horizontal clip bounds so perimeter vertices lock flush to cutaway diorama walls. */
  clipMinX?: number;
  clipMaxX?: number;
  clipMinZ?: number;
  clipMaxZ?: number;
  /** Minimum solid bottom Y clamp so digging never pierces through the bottom diorama slab. */
  floorMinY?: number;
}

export interface ChunkMeshData {
  key: number;
  cx: number;
  cy: number;
  cz: number;
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  triangleCount: number;
}

export interface VoxelSandStats {
  dims: [number, number, number];
  chunkDims: [number, number, number];
  totalChunks: number;
  activeChunks: number;
  editedVoxels: number;
  dirtyChunks: number;
}

export interface VoxelSandSparseData {
  minX: number;
  minY: number;
  minZ: number;
  voxelSize: number;
  nx: number;
  ny: number;
  nz: number;
  /** Flat [idx, quantizedDelta, ...] pairs where value = floorSDF + q * 0.01 */
  entries: number[];
  /** Optional parallel material byte per entry pair (backward-compatible with older saves). */
  materials?: number[];
}

// --- Smooth CSG math helpers ---

export function smin(a: number, b: number, k: number): number {
  if (k <= 0.0001) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
}

export function smax(a: number, b: number, k: number): number {
  return -smin(-a, -b, k);
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

// --- Exact 3D SDF primitives (negative inside, positive outside) ---

export function sdfSphere(px: number, py: number, pz: number, r: number): number {
  return Math.hypot(px, py, pz) - r;
}

export function sdfRoundBox(
  px: number,
  py: number,
  pz: number,
  hx: number,
  hy: number,
  hz: number,
  r = 0.06,
): number {
  const qx = Math.abs(px) - (hx - r);
  const qy = Math.abs(py) - (hy - r);
  const qz = Math.abs(pz) - (hz - r);
  const ox = Math.max(qx, 0);
  const oy = Math.max(qy, 0);
  const oz = Math.max(qz, 0);
  return Math.hypot(ox, oy, oz) + Math.min(Math.max(qx, Math.max(qy, qz)), 0) - r;
}

/** Tapered vertical cylinder / frustum (rBot at y=0, rTop at y=h) with rounded lips. */
export function sdfTaperedCylinder(
  px: number,
  py: number,
  pz: number,
  rBot: number,
  rTop: number,
  h: number,
  round = 0.05,
): number {
  const yNorm = clamp(py / Math.max(0.05, h), 0, 1);
  const radAtY = rBot + (rTop - rBot) * yNorm;
  const dx = Math.hypot(px, pz) - (radAtY - round);
  const dy = Math.max(-py, py - h) + round;
  const ox = Math.max(dx, 0);
  const oy = Math.max(dy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(dx, dy), 0) - round;
}

/** Horizontal capsule/arch opening oriented along local Z axis for carving walk-through tunnels. */
export function sdfArchVoid(
  px: number,
  py: number,
  pz: number,
  halfW: number,
  wallH: number,
  halfDepth: number,
): number {
  // Lower rectangle up to wallH + semicircular vault above wallH
  const rectY = py - wallH * 0.5;
  const boxD = sdfRoundBox(px, rectY, pz, halfW, wallH * 0.5, halfDepth, 0.04);
  const cylR = Math.hypot(px, Math.max(0, py - wallH)) - halfW;
  const cylZ = Math.abs(pz) - halfDepth;
  const vaultD = Math.hypot(Math.max(cylR, 0), Math.max(cylZ, 0)) + Math.min(Math.max(cylR, cylZ), 0);
  return py >= wallH ? vaultD : Math.min(boxD, vaultD);
}

/** Crisp vertical cone / spire (base at y=0 with radius r, tip at y=h). */
export function sdfCone(
  px: number,
  py: number,
  pz: number,
  r: number,
  h: number,
  tipRound = 0.03,
): number {
  const yNorm = clamp(py / Math.max(0.05, h), 0, 1);
  const radAtY = Math.max(0.02, r * (1 - yNorm));
  const radial = Math.hypot(px, pz) - radAtY;
  const vertical = Math.max(-py, py - h);
  return Math.hypot(Math.max(radial, 0), Math.max(vertical, 0)) + Math.min(Math.max(radial, vertical), 0) - tipRound;
}

// 12 edges of a unit cube matching corner indexing:
// idx = (dx) + (dy << 1) + (dz << 2)
const CUBE_EDGES: ReadonlyArray<[number, number]> = [
  [0, 1], [2, 3], [4, 5], [6, 7], // X edges
  [0, 2], [1, 3], [4, 6], [5, 7], // Y edges
  [0, 4], [1, 5], [2, 6], [3, 7], // Z edges
];

const CORNER_OFFSETS: ReadonlyArray<[number, number, number]> = [
  [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
  [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
];

export class VoxelSandField {
  public readonly minX: number;
  public readonly minY: number;
  public readonly minZ: number;
  public readonly maxX: number;
  public readonly maxY: number;
  public readonly maxZ: number;
  public readonly voxelSize: number;
  public readonly chunkSize: number;
  public readonly nx: number;
  public readonly ny: number;
  public readonly nz: number;
  public readonly cxCount: number;
  public readonly cyCount: number;
  public readonly czCount: number;

  public readonly fullTerrain: boolean;
  private readonly clipMinX: number;
  private readonly clipMaxX: number;
  private readonly clipMinZ: number;
  private readonly clipMaxZ: number;
  private readonly floorMinY: number;

  private readonly sdf: Float32Array;
  private readonly materialType: Uint8Array;
  private readonly floorBase: Float32Array;
  private readonly heightCache: Float32Array;
  private readonly edited: Uint8Array;
  private readonly dirtyChunks = new Set<number>();
  private readonly reposeChunks = new Set<number>();
  private readonly editedChunks = new Set<number>();
  private readonly rainChunkScratch: number[] = [];
  private readonly rainDirtyCols = new Set<number>();
  private readonly groundSampler: (x: number, z: number) => number;
  private editedVoxelCount = 0;
  private needsSupportCheck = false;
  private submergeCursor = 0;
  private shardCursor = 0;
  // Reusable BFS & Taubin smoothing scratch buffers (zero per-tick allocation GC spikes!)
  private readonly groundedBuf: Uint8Array;
  private readonly bfsQueue: Int32Array;
  private taubinSumBuf = new Float32Array(0);
  private taubinCntBuf = new Uint16Array(0);

  // Scratch array reused across Surface Nets builds to minimize GC
  private readonly cornerVals = new Float32Array(8);

  constructor(cfg: VoxelSandConfig, groundSampler: (x: number, z: number) => number) {
    this.voxelSize = cfg.voxelSize ?? 0.25;
    this.chunkSize = cfg.chunkSize ?? 12;
    this.fullTerrain = Boolean(cfg.fullTerrain);
    this.minX = cfg.minX;
    this.minY = cfg.minY;
    this.minZ = cfg.minZ;
    this.nx = Math.max(8, Math.ceil((cfg.maxX - cfg.minX) / this.voxelSize) + 1);
    this.ny = Math.max(8, Math.ceil((cfg.maxY - cfg.minY) / this.voxelSize) + 1);
    this.nz = Math.max(8, Math.ceil((cfg.maxZ - cfg.minZ) / this.voxelSize) + 1);
    this.maxX = this.minX + (this.nx - 1) * this.voxelSize;
    this.maxY = this.minY + (this.ny - 1) * this.voxelSize;
    this.maxZ = this.minZ + (this.nz - 1) * this.voxelSize;
    this.clipMinX = cfg.clipMinX ?? this.minX;
    this.clipMaxX = cfg.clipMaxX ?? this.maxX;
    this.clipMinZ = cfg.clipMinZ ?? this.minZ;
    this.clipMaxZ = cfg.clipMaxZ ?? this.maxZ;
    this.floorMinY = cfg.floorMinY ?? this.minY + this.voxelSize * 0.6;

    this.cxCount = Math.ceil((this.nx - 1) / this.chunkSize);
    this.cyCount = Math.ceil((this.ny - 1) / this.chunkSize);
    this.czCount = Math.ceil((this.nz - 1) / this.chunkSize);

    const total = this.nx * this.ny * this.nz;
    this.sdf = new Float32Array(total);
    this.materialType = new Uint8Array(total);
    this.floorBase = new Float32Array(this.nx * this.nz);
    this.heightCache = new Float32Array(this.nx * this.nz);
    this.edited = new Uint8Array(total);
    this.groundedBuf = new Uint8Array(total);
    this.bfsQueue = new Int32Array(total);
    this.groundSampler = groundSampler;

    this.reset();
  }

  public isFullTerrain(): boolean {
    return this.fullTerrain;
  }

  public chunkKey(cx: number, cy: number, cz: number): number {
    return (cz * this.cyCount + cy) * this.cxCount + cx;
  }

  public decodeChunkKey(key: number): [number, number, number] {
    const cx = key % this.cxCount;
    const rem = Math.floor(key / this.cxCount);
    const cy = rem % this.cyCount;
    const cz = Math.floor(rem / this.cyCount);
    return [cx, cy, cz];
  }

  private idx(ix: number, iy: number, iz: number): number {
    return (iz * this.ny + iy) * this.nx + ix;
  }

  public worldX(ix: number): number {
    return this.minX + ix * this.voxelSize;
  }

  public worldY(iy: number): number {
    return this.minY + iy * this.voxelSize;
  }

  public worldZ(iz: number): number {
    return this.minZ + iz * this.voxelSize;
  }

  public getFloorAtGrid(ix: number, iz: number): number {
    const cx = clamp(ix, 0, this.nx - 1);
    const cz = clamp(iz, 0, this.nz - 1);
    return this.floorBase[cz * this.nx + cx];
  }

  private updateHeightColumn(ix: number, iz: number): void {
    const colIdx = iz * this.nx + ix;
    for (let iy = this.ny - 1; iy >= 1; iy--) {
      const dHi = this.sdf[this.idx(ix, iy, iz)];
      const dLo = this.sdf[this.idx(ix, iy - 1, iz)];
      if (dHi > 0 && dLo <= 0) {
        const t = dLo / (dLo - dHi || 1);
        this.heightCache[colIdx] = this.worldY(iy - 1) + t * this.voxelSize;
        return;
      }
      if (dHi <= 0) {
        this.heightCache[colIdx] = this.worldY(iy);
        return;
      }
    }
    this.heightCache[colIdx] = this.floorBase[colIdx];
  }

  private updateHeightBounds(ix0: number, iz0: number, ix1: number, iz1: number): void {
    const x0 = clamp(ix0, 0, this.nx - 1);
    const x1 = clamp(ix1, 0, this.nx - 1);
    const z0 = clamp(iz0, 0, this.nz - 1);
    const z1 = clamp(iz1, 0, this.nz - 1);
    for (let iz = z0; iz <= z1; iz++) {
      for (let ix = x0; ix <= x1; ix++) {
        this.updateHeightColumn(ix, iz);
      }
    }
  }

  /** Fast O(1) bilinear top surface Y lookup from heightCache across the entire diorama. */
  public sampleSurfaceY(wx: number, wz: number): number {
    const fx = clamp((wx - this.minX) / this.voxelSize, 0, this.nx - 1.0001);
    const fz = clamp((wz - this.minZ) / this.voxelSize, 0, this.nz - 1.0001);
    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const x1 = Math.min(this.nx - 1, x0 + 1);
    const z1 = Math.min(this.nz - 1, z0 + 1);
    const tx = fx - x0;
    const tz = fz - z0;
    const h00 = this.heightCache[z0 * this.nx + x0];
    const h10 = this.heightCache[z0 * this.nx + x1];
    const h01 = this.heightCache[z1 * this.nx + x0];
    const h11 = this.heightCache[z1 * this.nx + x1];
    const h0 = h00 + (h10 - h00) * tx;
    const h1 = h01 + (h11 - h01) * tx;
    return h0 + (h1 - h0) * tz;
  }

  /** Queue every chunk containing an isosurface crossing (used to materialize full-terrain beach on startup). */
  public queueAllSurfaceChunks(): void {
    for (let cz = 0; cz < this.czCount; cz++) {
      const iz0 = cz * this.chunkSize;
      const iz1 = Math.min(this.nz - 1, iz0 + this.chunkSize);
      for (let cy = 0; cy < this.cyCount; cy++) {
        const iy0 = cy * this.chunkSize;
        const iy1 = Math.min(this.ny - 1, iy0 + this.chunkSize);
        for (let cx = 0; cx < this.cxCount; cx++) {
          const ix0 = cx * this.chunkSize;
          const ix1 = Math.min(this.nx - 1, ix0 + this.chunkSize);
          let hasNeg = false;
          let hasPos = false;
          for (let iz = Math.max(0, iz0 - 1); iz <= iz1 && !(hasNeg && hasPos); iz++) {
            for (let iy = Math.max(0, iy0 - 1); iy <= iy1 && !(hasNeg && hasPos); iy++) {
              const row = (iz * this.ny + iy) * this.nx;
              for (let ix = Math.max(0, ix0 - 1); ix <= ix1; ix++) {
                const v = this.sdf[row + ix];
                if (v < 0) hasNeg = true;
                else hasPos = true;
                if (hasNeg && hasPos) break;
              }
            }
          }
          if (hasNeg && hasPos) {
            this.dirtyChunks.add(this.chunkKey(cx, cy, cz));
          }
        }
      }
    }
  }

  public refreshFloorBase(queueSupportCheck = false): void {
    for (let iz = 0; iz < this.nz; iz++) {
      const wz = this.worldZ(iz);
      for (let ix = 0; ix < this.nx; ix++) {
        const wx = this.worldX(ix);
        this.floorBase[iz * this.nx + ix] = this.groundSampler(wx, wz);
      }
    }
    // Sync unedited voxels cleanly to updated beach floor
    for (let iz = 0; iz < this.nz; iz++) {
      for (let ix = 0; ix < this.nx; ix++) {
        const fy = this.floorBase[iz * this.nx + ix];
        for (let iy = 0; iy < this.ny; iy++) {
          const i = this.idx(ix, iy, iz);
          if (!this.edited[i]) {
            this.sdf[i] = this.worldY(iy) - fy;
          }
        }
        this.updateHeightColumn(ix, iz);
      }
    }
    if (this.fullTerrain) {
      this.queueAllSurfaceChunks();
    }
    if (queueSupportCheck && this.editedVoxelCount > 0) {
      this.needsSupportCheck = true;
      for (const k of this.editedChunks) {
        this.reposeChunks.add(k);
        this.dirtyChunks.add(k);
      }
    }
  }

  /** Fast localized floor sync (only updates voxels inside the shovel brush radius instead of entire volume!). */
  public refreshFloorBaseLocal(wx: number, wz: number, radius: number, queueSupportCheck = false): void {
    const pad = radius + this.voxelSize * 2;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    let lowered = false;
    for (let iz = iz0; iz <= iz1; iz++) {
      const gz = this.worldZ(iz);
      for (let ix = ix0; ix <= ix1; ix++) {
        const gx = this.worldX(ix);
        const prevFy = this.floorBase[iz * this.nx + ix];
        const nextFy = this.groundSampler(gx, gz);
        if (Math.abs(nextFy - prevFy) < 0.002) continue;
        if (nextFy < prevFy - 0.01) lowered = true;
        this.floorBase[iz * this.nx + ix] = nextFy;
        for (let iy = 0; iy < this.ny; iy++) {
          const i = this.idx(ix, iy, iz);
          if (!this.edited[i]) {
            this.sdf[i] = this.worldY(iy) - nextFy;
          }
        }
      }
    }
    if (queueSupportCheck && lowered && this.editedVoxelCount > 0) {
      const cx0 = clamp(Math.floor((ix0 - 1) / this.chunkSize), 0, this.cxCount - 1);
      const cz0 = clamp(Math.floor((iz0 - 1) / this.chunkSize), 0, this.czCount - 1);
      const cx1 = clamp(Math.floor((ix1 + 1) / this.chunkSize), 0, this.cxCount - 1);
      const cz1 = clamp(Math.floor((iz1 + 1) / this.chunkSize), 0, this.czCount - 1);
      let touchedActive = false;
      for (let cz = cz0; cz <= cz1; cz++) {
        for (let cy = 0; cy < this.cyCount; cy++) {
          for (let cx = cx0; cx <= cx1; cx++) {
            const k = this.chunkKey(cx, cy, cz);
            if (this.editedChunks.has(k)) {
              this.dirtyChunks.add(k);
              this.reposeChunks.add(k);
              touchedActive = true;
            }
          }
        }
      }
      if (touchedActive) {
        this.needsSupportCheck = true;
      }
    }
  }

  public reset(): void {
    for (let iz = 0; iz < this.nz; iz++) {
      const wz = this.worldZ(iz);
      for (let ix = 0; ix < this.nx; ix++) {
        const wx = this.worldX(ix);
        const fy = this.groundSampler(wx, wz);
        this.floorBase[iz * this.nx + ix] = fy;
        this.heightCache[iz * this.nx + ix] = fy;
        for (let iy = 0; iy < this.ny; iy++) {
          this.sdf[this.idx(ix, iy, iz)] = this.worldY(iy) - fy;
        }
      }
    }
    this.edited.fill(0);
    this.materialType.fill(VoxelMaterial.DrySand);
    this.editedVoxelCount = 0;
    this.dirtyChunks.clear();
    this.reposeChunks.clear();
    this.editedChunks.clear();
    this.needsSupportCheck = false;
    this.submergeCursor = 0;
    this.shardCursor = 0;
    if (this.fullTerrain) {
      this.queueAllSurfaceChunks();
    }
  }

  public getStats(): VoxelSandStats {
    return {
      dims: [this.nx, this.ny, this.nz],
      chunkDims: [this.cxCount, this.cyCount, this.czCount],
      totalChunks: this.cxCount * this.cyCount * this.czCount,
      activeChunks: this.editedChunks.size,
      editedVoxels: this.editedVoxelCount,
      dirtyChunks: this.dirtyChunks.size,
    };
  }

  public hasAnyEdits(): boolean {
    return this.editedVoxelCount > 0;
  }

  /** Fast O(activeChunks) check: returns true if any edited voxel chunk overlaps circle (wx, wz, radius). */
  public hasEditedNear(wx: number, wz: number, radius: number): boolean {
    if (this.editedChunks.size === 0) return false;
    const minX = wx - radius;
    const maxX = wx + radius;
    const minZ = wz - radius;
    const maxZ = wz + radius;
    const chunkWorld = this.chunkSize * this.voxelSize;
    for (const key of this.editedChunks) {
      const [cx, , cz] = this.decodeChunkKey(key);
      const cMinX = this.minX + cx * chunkWorld - this.voxelSize;
      const cMaxX = cMinX + chunkWorld + this.voxelSize * 2;
      const cMinZ = this.minZ + cz * chunkWorld - this.voxelSize;
      const cMaxZ = cMinZ + chunkWorld + this.voxelSize * 2;
      if (maxX >= cMinX && minX <= cMaxX && maxZ >= cMinZ && minZ <= cMaxZ) {
        return true;
      }
    }
    return false;
  }

  /**
   * True 3D SDF wall/tower collision in XZ for characters & NPCs.
   * Samples chest/waist heights above beach floor so hollow arch tunnels (`sdf > 0`) stay walk-through!
   */
  public pushOutCircleXZ(
    wx: number,
    wz: number,
    radius: number,
    floorY: number,
  ): { x: number; z: number; hit: boolean } {
    if (!this.hasEditedNear(wx, wz, radius + 0.35)) {
      return { x: wx, z: wz, hit: false };
    }
    let px = wx;
    let pz = wz;
    let hit = false;
    const eps = this.voxelSize * 0.75;
    // Check waist (0.58) & chest (1.02) heights: lets actors climb low slopes and walk through tall arches!
    const h0 = floorY + 0.58;
    const h1 = floorY + 1.02;
    for (let iter = 0; iter < 2; iter++) {
      const d0 = this.sampleSDF(px, h0, pz);
      const d1 = this.sampleSDF(px, h1, pz);
      const sampleY = d0 <= d1 ? h0 : h1;
      const d = Math.min(d0, d1);
      if (d < radius * 0.65) {
        const gx = this.sampleSDF(px + eps, sampleY, pz) - this.sampleSDF(px - eps, sampleY, pz);
        const gz = this.sampleSDF(px, sampleY, pz + eps) - this.sampleSDF(px, sampleY, pz - eps);
        const len = Math.hypot(gx, gz);
        if (len > 1e-4) {
          const push = Math.min(0.45, radius * 0.65 - d);
          px += (gx / len) * push;
          pz += (gz / len) * push;
          hit = true;
        }
      } else {
        break;
      }
    }
    return { x: px, z: pz, hit };
  }

  public sampleSDF(wx: number, wy: number, wz: number): number {
    const fx = (wx - this.minX) / this.voxelSize;
    const fy = (wy - this.minY) / this.voxelSize;
    const fz = (wz - this.minZ) / this.voxelSize;
    const x0 = clamp(Math.floor(fx), 0, this.nx - 2);
    const y0 = clamp(Math.floor(fy), 0, this.ny - 2);
    const z0 = clamp(Math.floor(fz), 0, this.nz - 2);
    const tx = clamp(fx - x0, 0, 1);
    const ty = clamp(fy - y0, 0, 1);
    const tz = clamp(fz - z0, 0, 1);

    const c000 = this.sdf[this.idx(x0, y0, z0)];
    const c100 = this.sdf[this.idx(x0 + 1, y0, z0)];
    const c010 = this.sdf[this.idx(x0, y0 + 1, z0)];
    const c110 = this.sdf[this.idx(x0 + 1, y0 + 1, z0)];
    const c001 = this.sdf[this.idx(x0, y0, z0 + 1)];
    const c101 = this.sdf[this.idx(x0 + 1, y0, z0 + 1)];
    const c011 = this.sdf[this.idx(x0, y0 + 1, z0 + 1)];
    const c111 = this.sdf[this.idx(x0 + 1, y0 + 1, z0 + 1)];

    const c00 = c000 + (c100 - c000) * tx;
    const c10 = c010 + (c110 - c010) * tx;
    const c01 = c001 + (c101 - c001) * tx;
    const c11 = c011 + (c111 - c011) * tx;
    const c0 = c00 + (c10 - c00) * ty;
    const c1 = c01 + (c11 - c01) * ty;
    return c0 + (c1 - c0) * tz;
  }

  /** Smooth outward SDF gradient via trilinear central differences at world position (wx, wy, wz). */
  public sampleGradient(
    wx: number,
    wy: number,
    wz: number,
    eps = this.voxelSize * 0.45,
  ): [number, number, number] {
    const gx = this.sampleSDF(wx + eps, wy, wz) - this.sampleSDF(wx - eps, wy, wz);
    const gy = this.sampleSDF(wx, wy + eps, wz) - this.sampleSDF(wx, wy - eps, wz);
    const gz = this.sampleSDF(wx, wy, wz + eps) - this.sampleSDF(wx, wy, wz - eps);
    const len = Math.hypot(gx, gy, gz);
    if (len < 1e-6) return [0, 1, 0];
    const inv = 1 / len;
    return [gx * inv, gy * inv, gz * inv];
  }

  /** Highest solid sand surface Y at world (wx, wz), or null if no edited sand exists there. */
  public sampleTopSurfaceY(wx: number, wz: number): number | null {
    const ix = Math.round((wx - this.minX) / this.voxelSize);
    const iz = Math.round((wz - this.minZ) / this.voxelSize);
    if (ix < 0 || ix >= this.nx || iz < 0 || iz >= this.nz) return null;
    let hasColEdit = false;
    for (let iy = this.ny - 1; iy >= 1; iy--) {
      const i = this.idx(ix, iy, iz);
      if (this.edited[i]) hasColEdit = true;
      if (!hasColEdit) continue;
      const dHi = this.sdf[i];
      const dLo = this.sdf[this.idx(ix, iy - 1, iz)];
      if (dHi > 0 && dLo <= 0) {
        const t = dLo / (dLo - dHi || 1);
        return this.worldY(iy - 1) + t * this.voxelSize;
      }
    }
    return null;
  }

  private markDirtyBounds(
    ix0: number,
    iy0: number,
    iz0: number,
    ix1: number,
    iy1: number,
    iz1: number,
    queueRepose = false,
  ): void {
    const cx0 = clamp(Math.floor((ix0 - 1) / this.chunkSize), 0, this.cxCount - 1);
    const cy0 = clamp(Math.floor((iy0 - 1) / this.chunkSize), 0, this.cyCount - 1);
    const cz0 = clamp(Math.floor((iz0 - 1) / this.chunkSize), 0, this.czCount - 1);
    const cx1 = clamp(Math.floor((ix1 + 1) / this.chunkSize), 0, this.cxCount - 1);
    const cy1 = clamp(Math.floor((iy1 + 1) / this.chunkSize), 0, this.cyCount - 1);
    const cz1 = clamp(Math.floor((iz1 + 1) / this.chunkSize), 0, this.czCount - 1);
    for (let cz = cz0; cz <= cz1; cz++) {
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const k = this.chunkKey(cx, cy, cz);
          this.dirtyChunks.add(k);
          this.editedChunks.add(k);
          if (queueRepose) this.reposeChunks.add(k);
        }
      }
    }
  }

  /**
   * Marks the owning chunk of voxel (ix, iy, iz) dirty AND any neighboring chunk whose
   * 1-cell border margin overlaps this voxel, preventing cracks/seams during erosion or slumping.
   */
  private markVoxelWithBorders(
    ix: number,
    iy: number,
    iz: number,
    queueRepose = false,
  ): void {
    const cx0 = clamp(Math.floor((ix - 1) / this.chunkSize), 0, this.cxCount - 1);
    const cy0 = clamp(Math.floor((iy - 1) / this.chunkSize), 0, this.cyCount - 1);
    const cz0 = clamp(Math.floor((iz - 1) / this.chunkSize), 0, this.czCount - 1);
    const cx1 = clamp(Math.floor((ix + 1) / this.chunkSize), 0, this.cxCount - 1);
    const cy1 = clamp(Math.floor((iy + 1) / this.chunkSize), 0, this.cyCount - 1);
    const cz1 = clamp(Math.floor((iz + 1) / this.chunkSize), 0, this.czCount - 1);
    for (let cz = cz0; cz <= cz1; cz++) {
      for (let cy = cy0; cy <= cy1; cy++) {
        for (let cx = cx0; cx <= cx1; cx++) {
          const k = this.chunkKey(cx, cy, cz);
          this.dirtyChunks.add(k);
          if (queueRepose && this.editedChunks.has(k)) {
            this.reposeChunks.add(k);
          }
        }
      }
    }
  }

  public consumeDirtyChunkKeys(maxCount = 24): number[] {
    const out: number[] = [];
    for (const k of this.dirtyChunks) {
      out.push(k);
      this.dirtyChunks.delete(k);
      if (out.length >= maxCount) break;
    }
    return out;
  }

  public hasDirtyChunks(): boolean {
    return this.dirtyChunks.size > 0;
  }

  /**
   * Apply a generic CSG SDF operation within a world-space bounding box.
   * mode='union': merges sand into terrain; if `baseSmoothZone` is given, uses wet-sand `smin`
   *               ONLY near the beach floor and crisp hard union (`Math.min` / tight k) above!
   * mode='subtract': smooth-carves sand away via smax
   */
  public applyShapeCSG(
    bMinX: number,
    bMinY: number,
    bMinZ: number,
    bMaxX: number,
    bMaxY: number,
    bMaxZ: number,
    smoothK: number,
    mode: 'union' | 'subtract',
    sdfFn: (wx: number, wy: number, wz: number) => number,
    queueRepose = false,
    baseSmoothZone?: { baseY: number; height: number; upperK?: number },
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const pad = smoothK + this.voxelSize * 1.5;
    const ix0 = clamp(Math.floor((bMinX - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy0 = clamp(Math.floor((bMinY - pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz0 = clamp(Math.floor((bMinZ - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const ix1 = clamp(Math.ceil((bMaxX + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy1 = clamp(Math.ceil((bMaxY + pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz1 = clamp(Math.ceil((bMaxZ + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);

    let changed = 0;
    let carvedToAir = false;
    for (let iz = iz0; iz <= iz1; iz++) {
      const wz = this.worldZ(iz);
      for (let iy = iy0; iy <= iy1; iy++) {
        const wy = this.worldY(iy);
        let effK = smoothK;
        if (baseSmoothZone && mode === 'union') {
          const dy = wy - baseSmoothZone.baseY;
          const upperK = baseSmoothZone.upperK ?? 0.02;
          if (dy >= baseSmoothZone.height) {
            effK = upperK;
          } else if (dy > 0) {
            const t = dy / Math.max(0.05, baseSmoothZone.height);
            // Smooth cubic falloff from wet-sand base fillet to razor-crisp upper architecture
            const s = t * t * (3 - 2 * t);
            effK = smoothK + (upperK - smoothK) * s;
          }
        }
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.worldX(ix);
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const d = sdfFn(wx, wy, wz);
          const rawNext = mode === 'union'
            ? (effK <= 0.005 ? Math.min(cur, d) : smin(cur, d, effK))
            : smax(cur, -d, effK);
          // Prevent carving beneath the bottom diorama slab cap
          let safeRaw = wy < this.floorMinY && mode === 'subtract' ? Math.min(rawNext, -0.06) : rawNext;
          // Always keep an open-air ceiling margin so Surface Nets closes top domes instead of slicing flat hollow bowls!
          if (iy >= this.ny - 2) {
            safeRaw = Math.max(safeRaw, Math.max(0.24, this.voxelSize * 0.9));
          }
          // Clamp signed distance to a consistent iso-band so interpolation & rain smoothing stay uniform
          const next = clamp(safeRaw, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.0025) {
            if (cur < 0 && next >= 0) carvedToAir = true;
            this.sdf[i] = next;
            if (mode === 'union' && next < 0.08 && d < cur + 0.12) {
              this.materialType[i] = material;
            }
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, queueRepose);
      if (mode === 'subtract' && carvedToAir) {
        this.needsSupportCheck = true;
      }
    }
    return changed;
  }

  /**
   * Flatten beach/sand volume cleanly inside a vertical cylinder toward plane `y = targetY`.
   */
  public flatten(
    wx: number,
    wz: number,
    targetY: number,
    radius = 1.4,
    strength = 0.65,
  ): number {
    const pad = radius + this.voxelSize * 1.5;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const clampedTargetY = Math.max(this.floorMinY + 0.08, Math.min(this.maxY - 0.3, targetY));
    const iy0 = clamp(Math.floor((Math.min(clampedTargetY - 1.2, this.floorMinY) - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iy1 = clamp(Math.ceil((Math.max(clampedTargetY + 1.2, this.maxY) - this.minY) / this.voxelSize), 0, this.ny - 1);
    const r2 = radius * radius;
    const blend = clamp(strength * 0.42, 0.08, 0.85);
    let changed = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      for (let ix = ix0; ix <= ix1; ix++) {
        const dx = this.worldX(ix) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const falloff = Math.pow(1 - d2 / r2, 1.35) * blend;
        for (let iy = iy0; iy <= iy1; iy++) {
          const wy = this.worldY(iy);
          if (wy < this.floorMinY || iy >= this.ny - 2) continue;
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const desired = clamp(wy - clampedTargetY, -1.5, 1.5);
          if (Math.abs(desired - cur) < 0.004) continue;
          const next = clamp(cur + (desired - cur) * falloff, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.0025) {
            this.sdf[i] = next;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, true);
      this.needsSupportCheck = true;
    }
    return changed;
  }

  /**
   * True 3D local SDF neighborhood smoothing brush (melts jagged rims, bumps & harsh corners smoothly).
   */
  public smooth(
    wx: number,
    wy: number,
    wz: number,
    radius = 1.4,
    strength = 0.65,
  ): number {
    const pad = radius + this.voxelSize * 1.5;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 1, this.nx - 2);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 1, this.nx - 2);
    const iy0 = clamp(Math.floor((wy - pad - this.minY) / this.voxelSize), 1, this.ny - 2);
    const iy1 = clamp(Math.ceil((wy + pad - this.minY) / this.voxelSize), 1, this.ny - 2);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 1, this.nz - 2);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 1, this.nz - 2);
    const r2 = radius * radius;
    const blend = clamp(strength * 0.48, 0.1, 0.72);
    const strideY = this.nx;
    const strideZ = this.nx * this.ny;
    const updates: Array<[number, number]> = [];

    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      for (let iy = iy0; iy <= iy1; iy++) {
        const py = this.worldY(iy);
        if (py < this.floorMinY) continue;
        const dy = py - wy;
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = this.worldX(ix) - wx;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2) continue;
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          if (Math.abs(cur) > this.voxelSize * 3.0) continue;
          const avg = (
            cur * 2 +
            this.sdf[i - 1] +
            this.sdf[i + 1] +
            this.sdf[i - strideY] +
            this.sdf[i + strideY] +
            this.sdf[i - strideZ] +
            this.sdf[i + strideZ]
          ) / 8;
          const fall = Math.pow(1 - d2 / r2, 1.2) * blend;
          const next = clamp(cur + (avg - cur) * fall, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.0025) {
            updates.push([i, next]);
          }
        }
      }
    }
    for (let k = 0; k < updates.length; k++) {
      const [i, next] = updates[k];
      this.sdf[i] = next;
      if (!this.edited[i]) {
        this.edited[i] = 1;
        this.editedVoxelCount++;
      }
    }
    if (updates.length > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, true);
      this.needsSupportCheck = true;
    }
    return updates.length;
  }

  /**
   * Shift seabed/beach floor height within a circle inside the single SDF volume (for wave erosion, digging & tide sculpting).
   * Uses a smooth vertical falloff envelope to avoid internal SDF discontinuities and supports
   * mass-conserving berm lips, breakwater shielding, offshore sandbars, and longshore drift!
   */
  public applyFloorDeltaCircle(
    wx: number,
    wz: number,
    radius: number,
    deltaY: number,
    opts?: {
      shieldAt?: (px: number, pz: number) => number;
      depositBerm?: boolean;
      offshoreShare?: number;
      longshoreDriftX?: number;
      protectMinZ?: number;
    },
  ): number {
    const pad = radius + this.voxelSize * 1.5;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const r2 = radius * radius;
    const vHalf = Math.max(0.85, this.voxelSize * 3.8);
    let changed = 0;
    let totalRemoved = 0;
    let minIy = this.ny - 1;
    let maxIy = 0;

    const shiftColumnSmooth = (ix: number, iz: number, shift: number): number => {
      if (ix < 0 || ix >= this.nx || iz < 0 || iz >= this.nz || Math.abs(shift) < 0.001) return 0;
      const surfY = this.heightCache[iz * this.nx + ix];
      const colIy0 = clamp(Math.floor((surfY - vHalf - this.minY) / this.voxelSize), 0, this.ny - 1);
      const colIy1 = clamp(Math.ceil((surfY + vHalf - this.minY) / this.voxelSize), 0, this.ny - 1);
      let colChanged = 0;
      for (let iy = colIy0; iy <= colIy1; iy++) {
        const wy = this.worldY(iy);
        if (wy < this.floorMinY && shift < 0) continue;
        // Preserve open-air ceiling margin so raised dunes close smoothly at the top
        if (iy >= this.ny - 2 && shift > 0) continue;
        // Smooth cosine vertical taper eliminates abrupt SDF jumps below surfY - vHalf
        const vNorm = Math.abs(wy - surfY) / vHalf;
        if (vNorm >= 1) continue;
        const vWeight = 0.5 + 0.5 * Math.cos(vNorm * Math.PI);
        const effShift = shift * vWeight;
        const i = this.idx(ix, iy, iz);
        const cur = this.sdf[i];
        const next = clamp(cur - effShift, -1.5, 1.5);
        if (Math.abs(next - cur) > 0.002) {
          this.sdf[i] = next;
          if (!this.edited[i]) {
            this.edited[i] = 1;
            this.editedVoxelCount++;
          }
          colChanged++;
          if (iy < minIy) minIy = iy;
          if (iy > maxIy) maxIy = iy;
        }
      }
      return colChanged;
    };

    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = this.worldZ(iz);
      if (opts?.protectMinZ !== undefined && pz < opts.protectMinZ) continue;
      const dz = pz - wz;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = this.worldX(ix);
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const f = 1 - d2 / r2;
        const shield = opts?.shieldAt ? opts.shieldAt(px, pz) : 1.0;
        const shift = deltaY * f * f * shield;
        if (Math.abs(shift) < 0.001) continue;
        const c = shiftColumnSmooth(ix, iz, shift);
        if (c > 0) {
          changed += c;
          if (shift < 0) totalRemoved += -shift;
        }
      }
    }

    let bIx0 = ix0;
    let bIx1 = ix1;
    let bIz0 = iz0;
    let bIz1 = iz1;

    // 1) Mass-conserving berm rim lip when digging
    if (opts?.depositBerm && deltaY < 0 && totalRemoved > 0.01) {
      const outerR = radius * 1.48;
      const oIx0 = clamp(Math.floor((wx - outerR - this.minX) / this.voxelSize), 0, this.nx - 1);
      const oIx1 = clamp(Math.ceil((wx + outerR - this.minX) / this.voxelSize), 0, this.nx - 1);
      const oIz0 = clamp(Math.floor((wz - outerR - this.minZ) / this.voxelSize), 0, this.nz - 1);
      const oIz1 = clamp(Math.ceil((wz + outerR - this.minZ) / this.voxelSize), 0, this.nz - 1);
      let rimSum = 0;
      for (let iz = oIz0; iz <= oIz1; iz++) {
        const dz = this.worldZ(iz) - wz;
        for (let ix = oIx0; ix <= oIx1; ix++) {
          const dx = this.worldX(ix) - wx;
          const dist = Math.hypot(dx, dz);
          if (dist < radius * 0.78 || dist >= outerR) continue;
          const t = (dist - radius * 0.78) / (outerR - radius * 0.78);
          rimSum += Math.sin(t * Math.PI);
        }
      }
      if (rimSum > 0.01) {
        const perW = (totalRemoved * 0.58) / rimSum;
        for (let iz = oIz0; iz <= oIz1; iz++) {
          const dz = this.worldZ(iz) - wz;
          for (let ix = oIx0; ix <= oIx1; ix++) {
            const dx = this.worldX(ix) - wx;
            const dist = Math.hypot(dx, dz);
            if (dist < radius * 0.78 || dist >= outerR) continue;
            const t = (dist - radius * 0.78) / (outerR - radius * 0.78);
            const lip = Math.sin(t * Math.PI) * perW;
            if (lip > 0.001) {
              changed += shiftColumnSmooth(ix, iz, lip);
            }
          }
        }
        bIx0 = Math.min(bIx0, oIx0);
        bIx1 = Math.max(bIx1, oIx1);
        bIz0 = Math.min(bIz0, oIz0);
        bIz1 = Math.max(bIz1, oIz1);
      }
    }

    // 2) Mass-conserving offshore sandbar & wind-driven longshore drift during wave erosion
    if (opts?.offshoreShare && opts.offshoreShare > 0 && deltaY < 0 && totalRemoved > 0.005) {
      const barCenterX = wx + (opts.longshoreDriftX ?? 0) * radius * 1.1;
      const barCenterZ = wz + radius * 1.45;
      const barR = radius * 1.15;
      const barShare = (totalRemoved * opts.offshoreShare) / Math.max(1, Math.PI * (barR / this.voxelSize) ** 2 * 0.35);
      const sIx0 = clamp(Math.floor((barCenterX - barR - this.minX) / this.voxelSize), 0, this.nx - 1);
      const sIx1 = clamp(Math.ceil((barCenterX + barR - this.minX) / this.voxelSize), 0, this.nx - 1);
      const sIz0 = clamp(Math.floor((barCenterZ - barR - this.minZ) / this.voxelSize), 0, this.nz - 1);
      const sIz1 = clamp(Math.ceil((barCenterZ + barR - this.minZ) / this.voxelSize), 0, this.nz - 1);
      for (let iz = sIz0; iz <= sIz1; iz++) {
        const dz = this.worldZ(iz) - barCenterZ;
        for (let ix = sIx0; ix <= sIx1; ix++) {
          const dx = this.worldX(ix) - barCenterX;
          const d2 = dx * dx + dz * dz;
          if (d2 >= barR * barR) continue;
          const w = 1 - d2 / (barR * barR);
          const dep = Math.min(0.06, barShare * w * w);
          if (dep > 0.001) {
            changed += shiftColumnSmooth(ix, iz, dep);
          }
        }
      }
      bIx0 = Math.min(bIx0, sIx0);
      bIx1 = Math.max(bIx1, sIx1);
      bIz0 = Math.min(bIz0, sIz0);
      bIz1 = Math.max(bIz1, sIz1);
    }

    if (changed > 0) {
      this.updateHeightBounds(bIx0, bIz0, bIx1, bIz1);
      this.markDirtyBounds(bIx0, minIy, bIz0, bIx1, maxIy, bIz1, true);
      if (deltaY < 0) this.needsSupportCheck = true;
    }
    return changed;
  }

  /** Smoothly level/mound a circular foundation directly inside the single 3D voxel terrain volume. */
  public moldFoundation(
    wx: number,
    wz: number,
    radius: number,
    targetY: number,
    blendStrength = 0.55,
    moundLift = 0,
  ): number {
    const pad = radius + this.voxelSize * 1.5;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const r2 = radius * radius;
    let changed = 0;
    let minIy = this.ny - 1;
    let maxIy = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      for (let ix = ix0; ix <= ix1; ix++) {
        const dx = this.worldX(ix) - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const dNorm = Math.sqrt(d2) / radius;
        const smoothFall = Math.pow(1 - dNorm, 1.85);
        const curY = this.heightCache[iz * this.nx + ix];
        const goalY = curY + (targetY - curY) * (smoothFall * blendStrength) + smoothFall * moundLift;
        const desiredShift = goalY - curY;
        if (Math.abs(desiredShift) < 0.004) continue;
        const iy0 = clamp(Math.floor((Math.min(curY, goalY) - 0.85 - this.minY) / this.voxelSize), 0, this.ny - 1);
        const iy1 = clamp(Math.ceil((Math.max(curY, goalY) + 0.85 - this.minY) / this.voxelSize), 0, this.ny - 1);
        for (let iy = iy0; iy <= iy1; iy++) {
          const wy = this.worldY(iy);
          if (wy < this.floorMinY && desiredShift < 0) continue;
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const next = clamp(cur - desiredShift, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.0025) {
            this.sdf[i] = next;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
            if (iy < minIy) minIy = iy;
            if (iy > maxIy) maxIy = iy;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, minIy, iz0, ix1, maxIy, iz1, false);
    }
    return changed;
  }

  /** Returns true when a solid voxel arch/bridge sits above `waterY` with hollow air right below it. */
  public isArchHollowAt(wx: number, wz: number, waterY: number): boolean {
    if (!this.hasEditedNear(wx, wz, this.voxelSize * 2)) return false;
    const ix = clamp(Math.round((wx - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz = clamp(Math.round((wz - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const topY = this.heightCache[iz * this.nx + ix];
    if (topY <= waterY + this.voxelSize * 1.8) return false;
    const dAtWater = this.sampleSDF(wx, waterY + 0.08, wz);
    const dMid = this.sampleSDF(wx, waterY + Math.min(0.65, (topY - waterY) * 0.45), wz);
    return dAtWater > 0.02 && dMid > 0.02;
  }

  /** Get the stored VoxelMaterial at world coordinates (defaults to DrySand outside bounds). */
  public getMaterialAt(wx: number, wy: number, wz: number): VoxelMaterial {
    const ix = clamp(Math.round((wx - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy = clamp(Math.round((wy - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz = clamp(Math.round((wz - this.minZ) / this.voxelSize), 0, this.nz - 1);
    return this.materialType[this.idx(ix, iy, iz)] as VoxelMaterial;
  }

  /** Set the VoxelMaterial at world coordinates (useful for reinforcing walls or rock defenses). */
  public setMaterialAt(wx: number, wy: number, wz: number, material: VoxelMaterial): void {
    const ix = clamp(Math.round((wx - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy = clamp(Math.round((wy - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz = clamp(Math.round((wz - this.minZ) / this.voxelSize), 0, this.nz - 1);
    this.materialType[this.idx(ix, iy, iz)] = material;
  }

  /** Convert DrySand surface voxels inside radius into cohesive WetSand (Sprayer tool!). */
  public dampAndReinforceSphere(wx: number, wy: number, wz: number, radius = 0.85): number {
    const ix0 = clamp(Math.floor((wx - radius - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy0 = clamp(Math.floor((wy - radius - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz0 = clamp(Math.floor((wz - radius - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const ix1 = clamp(Math.ceil((wx + radius - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy1 = clamp(Math.ceil((wy + radius - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz1 = clamp(Math.ceil((wz + radius - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const r2 = radius * radius;
    let upgraded = 0;
    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      const cz = clamp(Math.floor(iz / this.chunkSize), 0, this.czCount - 1);
      for (let iy = iy0; iy <= iy1; iy++) {
        const dy = this.worldY(iy) - wy;
        const cy = clamp(Math.floor(iy / this.chunkSize), 0, this.cyCount - 1);
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = this.worldX(ix) - wx;
          if (dx * dx + dy * dy + dz * dz > r2) continue;
          const i = this.idx(ix, iy, iz);
          if (this.sdf[i] < 0.08 && this.materialType[i] === VoxelMaterial.DrySand) {
            this.materialType[i] = VoxelMaterial.WetSand;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
              const cx = clamp(Math.floor(ix / this.chunkSize), 0, this.cxCount - 1);
              this.editedChunks.add(this.chunkKey(cx, cy, cz));
            }
            upgraded++;
          }
        }
      }
    }
    return upgraded;
  }

  /** Carve crisp parallel decorative grooves into surface sand (Rake tool; deeper along-shore, Nyquist-safe!). */
  public applyRakeGrooves(
    wx: number,
    wz: number,
    dirX = 1,
    dirZ = 0,
    radius = 1.0,
    depth = 0.06,
  ): number {
    const len = Math.hypot(dirX, dirZ) || 1;
    const ndx = dirX / len;
    const ndz = dirZ / len;
    // Perpendicular vector across rake tines
    const px = -ndz;
    const pz = ndx;
    // Sandcastle detail: grooves drawn parallel to the shoreline (|ndx| high) carve slightly deeper!
    const shoreAlign = 0.65 + 0.55 * Math.abs(ndx);
    // Keep groove wavelength well above Nyquist (2 * voxelSize) so coarse grids never alias into Moire noise.
    const wavelength = Math.max(0.75, this.voxelSize * 3.4);
    const freq = (Math.PI * 2) / wavelength;
    // Scale groove depth gently with voxelSize so patterns survive Taubin smoothing cleanly.
    const effDepth = Math.max(depth, this.voxelSize * 0.42) * shoreAlign;
    const r2 = radius * radius;
    const pad = radius + this.voxelSize;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    let changed = 0;
    let minIy = this.ny - 1;
    let maxIy = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const worldZ = this.worldZ(iz);
      const dz = worldZ - wz;
      for (let ix = ix0; ix <= ix1; ix++) {
        const worldX = this.worldX(ix);
        const dx = worldX - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const fall = 1 - d2 / r2;
        // World-anchored phase keeps parallel grooves continuous across drag frames instead of scrambling!
        const worldAcross = worldX * px + worldZ * pz;
        const ridge = Math.sin(worldAcross * freq);
        const shift = ridge * effDepth * fall * fall;
        if (Math.abs(shift) < 0.002) continue;
        const surfY = this.heightCache[iz * this.nx + ix];
        const band = Math.max(0.5, this.voxelSize * 2.4);
        const iy0 = clamp(Math.floor((surfY - band - this.minY) / this.voxelSize), 1, this.ny - 3);
        const iy1 = clamp(Math.ceil((surfY + band - this.minY) / this.voxelSize), 1, this.ny - 3);
        for (let iy = iy0; iy <= iy1; iy++) {
          const wy = this.worldY(iy);
          if (wy < this.floorMinY) continue;
          const vNorm = Math.abs(wy - surfY) / band;
          if (vNorm >= 1) continue;
          const vW = 0.5 + 0.5 * Math.cos(vNorm * Math.PI);
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const next = clamp(cur - shift * vW, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.002) {
            this.sdf[i] = next;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
            if (iy < minIy) minIy = iy;
            if (iy > maxIy) maxIy = iy;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, minIy, iz0, ix1, maxIy, iz1, false);
    }
    return changed;
  }

  /** Get wind erosion resistance multiplier for the top solid surface voxel at (wx, wz). */
  public getSurfaceWindFactor(wx: number, wz: number): number {
    const ix = clamp(Math.round((wx - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz = clamp(Math.round((wz - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const topY = this.heightCache[iz * this.nx + ix];
    let iy = clamp(Math.floor((topY - this.minY) / this.voxelSize), 0, this.ny - 1);
    let idx = this.idx(ix, iy, iz);
    if (this.sdf[idx] >= 0 && iy > 0) {
      iy -= 1;
      idx = this.idx(ix, iy, iz);
    }
    const mat = this.materialType[idx] as VoxelMaterial;
    return VOXEL_MATERIAL_RESISTANCE[mat]?.wind ?? 1.0;
  }

  /** Returns true if the column at (wx, wz) has an air cavity underneath its surface (overhang/cave/floating lip). */
  public isOverhangAt(wx: number, wz: number): boolean {
    if (!this.hasEditedNear(wx, wz, this.voxelSize * 1.5)) return false;
    const ix = clamp(Math.round((wx - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iz = clamp(Math.round((wz - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const topY = this.heightCache[iz * this.nx + ix];
    const baseY = this.floorBase[iz * this.nx + ix];
    const topIy = clamp(Math.floor((topY - this.minY) / this.voxelSize), 1, this.ny - 1);
    const minCheckY = Math.max(this.floorMinY + 0.08, Math.min(baseY - 0.1, topY - 1.8));
    const minIy = clamp(Math.ceil((minCheckY - this.minY) / this.voxelSize), 1, topIy);
    for (let iy = topIy - 1; iy >= minIy; iy--) {
      if (this.sdf[this.idx(ix, iy, iz)] >= 0) {
        return true;
      }
    }
    return false;
  }

  /** Estimate fraction (0..1) of surface columns eroded below their initial baseline height. */
  public estimateErosionRatio(): number {
    let total = 0;
    let erodedSum = 0;
    for (let iz = 0; iz < this.nz; iz += 2) {
      for (let ix = 0; ix < this.nx; ix += 2) {
        const k = iz * this.nx + ix;
        const diff = this.floorBase[k] - this.heightCache[k];
        total++;
        if (diff > 0.03) erodedSum += Math.min(1, diff / 0.65);
      }
    }
    return total > 0 ? erodedSum / total : 0;
  }

  // --- High-level organic sandcastle stamp operations ---

  /** Crisp battered sand tower: wet-sand smin fillet ONLY at beach contact, sharp cornice & merlons above! */
  public addTower(
    wx: number,
    baseY: number,
    wz: number,
    radius = 0.85,
    height = 2.05,
    smoothK = 0.28,
    withSpire = false,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const pad = radius + 0.45;
    const spireH = withSpire ? radius * 1.15 : 0;
    return this.applyShapeCSG(
      wx - pad,
      baseY - 0.5,
      wz - pad,
      wx + pad,
      baseY + height + spireH + 0.45,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => {
        const lx = x - wx;
        const ly = y - (baseY - 0.2);
        const lz = z - wz;
        const totalH = height + 0.2;
        const ang = Math.atan2(lz, lx);
        // Subtle crisp masonry-like vertical taper
        let d = sdfTaperedCylinder(lx, ly, lz, radius * 1.04, radius * 0.78, totalH, 0.025);
        // Flared wet-sand skirt right at beach floor
        const collar = sdfTaperedCylinder(lx, ly, lz, radius * 1.22, radius * 0.96, 0.36, 0.04);
        d = smin(d, collar, 0.14);
        // Crisp stepped parapet cornice ring (hard union!)
        const cornice = sdfTaperedCylinder(lx, ly - (totalH - 0.34), lz, radius * 0.89, radius * 0.91, 0.34, 0.02);
        d = Math.min(d, cornice);
        // Crisp alternating battlement merlons around crown
        if (ly > totalH - 0.26 && !withSpire) {
          const scallop = Math.cos(ang * 6.0);
          if (scallop < -0.05) {
            d = Math.max(d, totalH - 0.24 - ly);
          }
        }
        // Optional pointed conical European spire roof!
        if (withSpire) {
          const roof = sdfCone(lx, ly - (totalH - 0.04), lz, radius * 0.88, spireH, 0.025);
          d = Math.min(d, roof);
        }
        // Subtle recessed vertical window slit on front & back
        const slitBox = sdfRoundBox(lx, ly - totalH * 0.62, Math.abs(lz) - radius * 0.78, 0.075, 0.18, 0.14, 0.01);
        d = Math.max(d, -slitBox);
        return d;
      },
      false,
      { baseY, height: 0.42, upperK: 0.02 },
      material,
    );
  }

  /** Crisp battered sand rampart wall: smooth base fillet ONLY at floor, sharp merlons & corners above! */
  public addWall(
    wx: number,
    baseY: number,
    wz: number,
    length = 2.6,
    thickness = 0.78,
    height = 1.4,
    rotY = 0,
    smoothK = 0.26,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(length * 0.5, thickness * 0.5) + 0.35;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    return this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.45,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.38,
      wz + halfSpan,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.18);
        const totalH = height + 0.18;
        const yNorm = clamp(ly / Math.max(0.1, totalH), 0, 1);
        const taper = 1.1 - yNorm * 0.2;
        let d = sdfRoundBox(lx, ly - totalH * 0.5, lz, length * 0.5, totalH * 0.5, thickness * 0.5 * taper, 0.035);
        // Crisp stepped parapet lip along top
        const cap = sdfRoundBox(lx, ly - (totalH - 0.18), lz, length * 0.5 + 0.02, 0.18, thickness * 0.48, 0.02);
        d = Math.min(d, cap);
        // Crisp square battlement merlon notches
        if (ly > totalH - 0.24) {
          const crenel = Math.cos(lx * 4.4);
          if (crenel < -0.1) {
            d = Math.max(d, (totalH - 0.22) - ly);
          }
        }
        return d;
      },
      false,
      { baseY, height: 0.38, upperK: 0.02 },
      material,
    );
  }

  /** REAL hollow vaulted sand arch/tunnel: smooth base fillet at beach, razor-clean arch & parapet above! */
  public addArch(
    wx: number,
    baseY: number,
    wz: number,
    width = 2.4,
    height = 1.95,
    depth = 1.05,
    rotY = 0,
    smoothK = 0.24,
  ): number {
    const halfSpan = Math.hypot(width * 0.5, depth * 0.5) + 0.38;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    const added = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.45,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.38,
      wz + halfSpan,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.18);
        const totalH = height + 0.18;
        const yNorm = clamp(ly / Math.max(0.1, totalH), 0, 1);
        const taper = 1.08 - yNorm * 0.16;
        let d = sdfRoundBox(lx, ly - totalH * 0.5, lz, width * 0.5 * taper, totalH * 0.5, depth * 0.5 * taper, 0.04);
        // Crisp parapet lip & merlons along gatehouse crown
        const cap = sdfRoundBox(lx, ly - (totalH - 0.16), lz, width * 0.48, 0.16, depth * 0.48, 0.02);
        d = Math.min(d, cap);
        if (ly > totalH - 0.22) {
          const crenel = Math.cos(lx * 4.2);
          if (crenel < -0.1) {
            d = Math.max(d, (totalH - 0.2) - ly);
          }
        }
        return d;
      },
      false,
      { baseY, height: 0.38, upperK: 0.02 },
    );
    // Carve sharp vaulted walk-through opening right through the solid gatehouse!
    const carved = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.2,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height,
      wz + halfSpan,
      0.03,
      'subtract',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.05);
        return sdfArchVoid(lx, ly, lz, width * 0.26, height * 0.44, depth * 0.92);
      },
      false,
    );
    return added + carved;
  }

  /** Crisp sculpted sand dome with hollow arched entrance doorway. */
  public addDome(wx: number, baseY: number, wz: number, radius = 1.15, smoothK = 0.24): number {
    const pad = radius + 0.35;
    const a = this.applyShapeCSG(
      wx - pad,
      baseY - 0.42,
      wz - pad,
      wx + pad,
      baseY + radius + 0.35,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => sdfSphere(x - wx, (y - baseY) * 0.92, z - wz, radius),
      false,
      { baseY, height: 0.32, upperK: 0.02 },
    );
    const b = this.applyShapeCSG(
      wx - radius * 0.65,
      baseY - 0.18,
      wz - 0.1,
      wx + radius * 0.65,
      baseY + radius * 0.85,
      wz + pad,
      0.03,
      'subtract',
      (x, y, z) => sdfArchVoid(x - wx, y - (baseY - 0.05), z - (wz + radius * 0.48), radius * 0.34, radius * 0.32, radius * 0.85),
      false,
    );
    return a + b;
  }

  /** Crisp stepped sand pyramid (4 clean tiers) seamlessly fused at the beach floor. */
  public addPyramid(wx: number, baseY: number, wz: number, halfW = 1.25, height = 1.75, smoothK = 0.24): number {
    const pad = halfW + 0.4;
    return this.applyShapeCSG(
      wx - pad,
      baseY - 0.42,
      wz - pad,
      wx + pad,
      baseY + height + 0.3,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => {
        const lx = x - wx;
        const lz = z - wz;
        const ly = y - (baseY - 0.16);
        const totalH = height + 0.16;
        let d = 1e6;
        const steps = 4;
        for (let s = 0; s < steps; s++) {
          const y0 = (s / steps) * totalH;
          const stepH = totalH / steps;
          const w = halfW * (1 - s * 0.22);
          const tier = sdfRoundBox(lx, ly - (y0 + stepH * 0.5), lz, w, stepH * 0.5 + 0.01, w, 0.025);
          d = Math.min(d, tier);
        }
        return d;
      },
      false,
      { baseY, height: 0.34, upperK: 0.015 },
    );
  }

  /** Classic beach bucket mold (small tapered cylinder with crisp rim lip). */
  public addBucketMold(wx: number, baseY: number, wz: number, radius = 0.62, height = 0.92, smoothK = 0.18): number {
    const pad = radius + 0.35;
    return this.applyShapeCSG(
      wx - pad,
      baseY - 0.32,
      wz - pad,
      wx + pad,
      baseY + height + 0.25,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => sdfTaperedCylinder(x - wx, y - (baseY - 0.15), z - wz, radius * 1.06, radius * 0.72, height + 0.15, 0.03),
      false,
      { baseY, height: 0.26, upperK: 0.015 },
    );
  }

  /** Real 3D shovel scoop: carves curved spherical holes, overhangs & walk-through tunnels out of sand & castles alike! */
  public scoop(wx: number, wy: number, wz: number, radius = 0.62, smoothK = 0.06): number {
    return this.applyShapeCSG(
      wx - radius - 0.18,
      wy - radius - 0.18,
      wz - radius - 0.18,
      wx + radius + 0.18,
      wy + radius + 0.18,
      wz + radius + 0.18,
      smoothK,
      'subtract',
      (x, y, z) => sdfSphere(x - wx, y - wy, z - wz, radius),
      true,
    );
  }

  /** Smooth 3D sand deposit: piles wet sand onto dunes, roofs, bridges, or walls. */
  public deposit(wx: number, wy: number, wz: number, radius = 0.58, smoothK = 0.18): number {
    return this.applyShapeCSG(
      wx - radius - 0.2,
      wy - radius - 0.2,
      wz - radius - 0.2,
      wx + radius + 0.2,
      wy + radius + 0.2,
      wz + radius + 0.2,
      smoothK,
      'union',
      (x, y, z) => sdfSphere(x - wx, (y - wy) * 1.15, z - wz, radius),
      true,
    );
  }

  /**
   * Soft progressive 3D shovel scoop: carves smoothly with cubic falloff (`1 - smoothstep(0, R, d)`)
   * scaled by `strength`, avoiding harsh 1-frame spherical notch clipping!
   */
  public scoopSoft(wx: number, wy: number, wz: number, radius = 0.62, strength = 0.36): number {
    const pad = radius + this.voxelSize;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy0 = clamp(Math.floor((wy - pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy1 = clamp(Math.ceil((wy + pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const r2 = radius * radius;
    const mag = Math.max(0.05, strength);
    let changed = 0;
    let carvedToAir = false;

    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      for (let iy = iy0; iy <= iy1; iy++) {
        const py = this.worldY(iy);
        if (py < this.floorMinY) continue;
        const dy = py - wy;
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = this.worldX(ix) - wx;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2) continue;
          const t = Math.sqrt(d2) / radius;
          // Smooth cubic falloff: 1 at center, smoothly tapering to 0 at edge
          const fall = 1 - t * t * (3 - 2 * t);
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const next = clamp(cur + mag * fall, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.002) {
            if (cur < 0 && next >= 0) carvedToAir = true;
            this.sdf[i] = next;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, true);
      if (carvedToAir) this.needsSupportCheck = true;
    }
    return changed;
  }

  /**
   * Soft progressive 3D sand deposit: accumulates smooth rounded mounds with cubic falloff,
   * gently seats overhangs toward the surface below in fullTerrain mode, and ALWAYS closes top domes
   * cleanly below the open-air ceiling margin (zero flat open bowls!).
   */
  public depositSoft(
    wx: number,
    wy: number,
    wz: number,
    radius = 0.56,
    strength = 0.36,
    anchorToFloor = true,
  ): number {
    const ceilingLimit = this.maxY - this.voxelSize * 2.4;
    let centerY = Math.min(ceilingLimit, wy);
    if (anchorToFloor && this.fullTerrain) {
      // Gently seat floating/side-raycast deposits downward so holding deposit builds cohesive piles, not leaning mushrooms
      const belowProbe = this.sampleSDF(wx, centerY - radius * 0.85, wz);
      if (belowProbe > 0.08) {
        const floorY = this.groundSampler(wx, wz);
        centerY = Math.min(ceilingLimit, Math.max(floorY + radius * 0.2, centerY - radius * 0.55));
      }
    }
    const pad = radius + this.voxelSize;
    const ix0 = clamp(Math.floor((wx - pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy0 = clamp(Math.floor((centerY - pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz0 = clamp(Math.floor((wz - pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const ix1 = clamp(Math.ceil((wx + pad - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy1 = clamp(Math.ceil((centerY + pad - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz1 = clamp(Math.ceil((wz + pad - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const r2 = radius * radius;
    const mag = Math.max(0.05, strength);
    let changed = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const dz = this.worldZ(iz) - wz;
      for (let iy = iy0; iy <= iy1; iy++) {
        if (iy >= this.ny - 2) continue;
        const py = this.worldY(iy);
        // Slightly flatten vertical profile for realistic wet-sand piling
        const dy = (py - centerY) * 1.18;
        // Soft taper near top ceiling so mounds always dome over smoothly
        const topHeadroom = Math.max(0, Math.min(1, (this.maxY - this.voxelSize * 2.1 - py) / Math.max(0.35, this.voxelSize * 2.5)));
        if (topHeadroom <= 0.01) continue;
        for (let ix = ix0; ix <= ix1; ix++) {
          const dx = this.worldX(ix) - wx;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= r2) continue;
          const t = Math.sqrt(d2) / radius;
          const fall = (1 - t * t * (3 - 2 * t)) * topHeadroom;
          const i = this.idx(ix, iy, iz);
          const cur = this.sdf[i];
          const next = clamp(cur - mag * fall, -1.5, 1.5);
          if (Math.abs(next - cur) > 0.002) {
            this.sdf[i] = next;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            changed++;
          }
        }
      }
    }
    if (changed > 0) {
      this.updateHeightBounds(ix0, iz0, ix1, iz1);
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, true);
    }
    return changed;
  }

  /** Build a crisp unified miniature sandcastle showcase (central spire keep + 2 crenellated towers + walls + vaulted hollow arch gate!). */
  public stampSampleCastle(cx: number, cz: number): number {
    const baseY = this.groundSampler(cx, cz);
    let total = 0;
    total += this.addArch(cx, baseY, cz + 0.9, 2.35, 1.85, 1.0, 0, 0.24);
    total += this.addTower(cx - 1.55, this.groundSampler(cx - 1.55, cz + 0.72), cz + 0.72, 0.76, 2.15, 0.26, false);
    total += this.addTower(cx + 1.55, this.groundSampler(cx + 1.55, cz + 0.72), cz + 0.72, 0.76, 2.0, 0.26, false);
    total += this.addWall(cx - 1.55, this.groundSampler(cx - 1.55, cz - 0.5), cz - 0.5, 2.15, 0.66, 1.32, Math.PI * 0.5, 0.24);
    total += this.addWall(cx + 1.55, this.groundSampler(cx + 1.55, cz - 0.5), cz - 0.5, 2.15, 0.66, 1.32, Math.PI * 0.5, 0.24);
    total += this.addTower(cx, this.groundSampler(cx, cz - 1.2), cz - 1.2, 0.92, 2.45, 0.28, true);
    return total;
  }

  /**
   * Local wave / rain erosion against exposed solid voxel sand surfaces.
   * Rounds sharp tops & carves directional notches on the wave-impacted face, then queues angle-of-repose!
   */
  public erodeAround(
    wx: number,
    wy: number,
    wz: number,
    radius: number,
    amount: number,
    dirX = 0,
    dirZ = 1,
  ): number {
    const ix0 = clamp(Math.floor((wx - radius - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy0 = clamp(Math.floor((wy - radius - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz0 = clamp(Math.floor((wz - radius - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const ix1 = clamp(Math.ceil((wx + radius - this.minX) / this.voxelSize), 0, this.nx - 1);
    const iy1 = clamp(Math.ceil((wy + radius - this.minY) / this.voxelSize), 0, this.ny - 1);
    const iz1 = clamp(Math.ceil((wz + radius - this.minZ) / this.voxelSize), 0, this.nz - 1);
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const ndx = dirX / dLen;
    const ndz = dirZ / dLen;
    const r2 = radius * radius;
    let changed = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const vz = this.worldZ(iz);
      const dz = vz - wz;
      for (let iy = iy0; iy <= iy1; iy++) {
        const vy = this.worldY(iy);
        const dy = vy - wy;
        for (let ix = ix0; ix <= ix1; ix++) {
          const i = this.idx(ix, iy, iz);
          if (!this.edited[i]) continue;
          const vx = this.worldX(ix);
          const dx = vx - wx;
          const dist2 = dx * dx + dy * dy + dz * dz;
          if (dist2 >= r2) continue;
          const cur = this.sdf[i];
          // Only erode near the exposed solid sand surface (within 2 voxels of iso=0)
          if (cur > this.voxelSize * 0.8 || cur < -this.voxelSize * 2.4) continue;
          // Bias erosion gently onto the wave-facing side
          const dist = Math.sqrt(dist2);
          const fall = 1 - dist / radius;
          const facing = dist > 0.01 ? 0.65 + 0.55 * Math.max(0, (dx * ndx + dz * ndz) / dist) : 1.0;
          const n = 0.72 + 0.56 * hash3(ix, iy, iz);
          const floorY = this.getFloorAtGrid(ix, iz);
          if (vy < floorY - 0.12) continue;
          const delta = amount * fall * facing * n;
          if (delta > 0.002) {
            this.sdf[i] = cur + delta;
            changed++;
          }
        }
      }
    }
    if (changed > 0) {
      this.markDirtyBounds(ix0, iy0, iz0, ix1, iy1, iz1, true);
    }
    return changed;
  }

  /**
   * Local angle-of-repose settling pass on recently scooped/eroded chunks:
   * Gently removes tiny floating crumbs & relaxes overly steep unsupported overhangs downward.
   * When `wetnessAt` is provided, damp sand acts as cohesive glue (holds steeper sculpted walls),
   * while bone-dry sand and water-saturated sand slump more readily.
   */
  public stepAngleOfRepose(
    maxChunks = 2,
    relax = 0.18,
    wetnessAt?: (wx: number, wz: number) => number,
  ): number {
    let adjusted = 0;
    const keys: number[] = [];
    for (const k of this.reposeChunks) {
      keys.push(k);
      this.reposeChunks.delete(k);
      if (keys.length >= maxChunks) break;
    }
    if (keys.length === 0) return 0;

    for (const key of keys) {
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix0 = Math.max(1, cx * this.chunkSize);
      const iy0 = Math.max(1, cy * this.chunkSize);
      const iz0 = Math.max(1, cz * this.chunkSize);
      const ix1 = Math.min(this.nx - 2, (cx + 1) * this.chunkSize);
      const iy1 = Math.min(this.ny - 2, (cy + 1) * this.chunkSize);
      const iz1 = Math.min(this.nz - 2, (cz + 1) * this.chunkSize);
      let chunkChanged = 0;
      let flippedToAir = false;

      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.worldZ(iz);
        for (let iy = iy0; iy <= iy1; iy++) {
          const wy = this.worldY(iy);
          for (let ix = ix0; ix <= ix1; ix++) {
            const i = this.idx(ix, iy, iz);
            if (!this.edited[i]) continue;
            if (wy <= this.getFloorAtGrid(ix, iz) + 0.08) continue;
            const cur = this.sdf[i];
            if (cur >= 0) continue;
            // Count solid orthogonal neighbors
            const below = this.sdf[this.idx(ix, iy - 1, iz)];
            const above = this.sdf[this.idx(ix, iy + 1, iz)];
            const left = this.sdf[this.idx(ix - 1, iy, iz)];
            const right = this.sdf[this.idx(ix + 1, iy, iz)];
            const back = this.sdf[this.idx(ix, iy, iz - 1)];
            const front = this.sdf[this.idx(ix, iy, iz + 1)];
            let solidN = 0;
            if (below < 0) solidN++;
            if (above < 0) solidN++;
            if (left < 0) solidN++;
            if (right < 0) solidN++;
            if (back < 0) solidN++;
            if (front < 0) solidN++;

            // Wetness cohesion curve:
            // damp (0.25..0.75) holds together strongly ("lem sementara"),
            // dry (<0.15) slumps faster, over-saturated (>0.85) liquefies slightly
            let cohesionMul = 1.0;
            if (wetnessAt) {
              const w = clamp(wetnessAt(this.worldX(ix), wz), 0, 1);
              if (w < 0.2) {
                cohesionMul = 1.35 - (w / 0.2) * 0.35;
              } else if (w <= 0.8) {
                const dampBell = Math.sin(((w - 0.2) / 0.6) * Math.PI);
                cohesionMul = 1.0 - dampBell * 0.62;
              } else {
                cohesionMul = 0.95 + ((w - 0.8) / 0.2) * 0.32;
              }
            }

            let nextVal = cur;
            let dropAmt = 0;
            // Dissolve isolated floating sand specks & gently slump thin unsupported ledges
            if (solidN <= 1 && below > 0) {
              dropAmt = relax * 1.4 * Math.max(0.55, cohesionMul);
              nextVal = clamp(cur + dropAmt, -1.5, 1.5);
            } else if (below > this.voxelSize * 0.4 && solidN <= 2) {
              // Mild slumping if unsupported straight below and thin sideways (preserves strong arches!)
              dropAmt = relax * 0.55 * cohesionMul;
              nextVal = clamp(cur + dropAmt, -1.5, 1.5);
            } else {
              continue;
            }
            this.sdf[i] = nextVal;
            // Mass conservation: transfer a share of slumped sand mass downward into empty air below
            if (dropAmt > 0 && iy > 1 && below >= 0) {
              const belowIdx = this.idx(ix, iy - 1, iz);
              this.sdf[belowIdx] = clamp(below - dropAmt * 0.45, -1.5, 1.5);
              if (!this.edited[belowIdx]) {
                this.edited[belowIdx] = 1;
                this.editedVoxelCount++;
              }
            }
            if (nextVal >= 0) flippedToAir = true;
            chunkChanged++;
            if (ix <= ix0 + 1 || ix >= ix1 - 1 || iy <= iy0 + 1 || iy >= iy1 - 1 || iz <= iz0 + 1 || iz >= iz1 - 1) {
              this.markVoxelWithBorders(ix, iy, iz, true);
            }
          }
        }
      }
      if (chunkChanged > 0) {
        adjusted += chunkChanged;
        this.dirtyChunks.add(key);
        this.reposeChunks.add(key);
        this.updateHeightBounds(ix0, iz0, ix1, iz1);
        if (flippedToAir) this.needsSupportCheck = true;
      }
    }
    return adjusted;
  }

  /**
   * Automatic Thin-Shell & Shard Collapse:
   * Erodes fragile 1-voxel-thick horizontal crusts, hanging flaps, and narrow bridges above the floor,
   * respects wet-sand cohesion (damp sand resists crumbling), transfers slumped mass downward,
   * and keeps thick solid arches/tunnels (>= 2 voxels thick) standing intact.
   */
  public collapseThinShards(
    maxChunks = 3,
    rate = 0.22,
    wetnessAt?: (wx: number, wz: number) => number,
  ): { collapsed: number; collapsedPositions: Array<[number, number, number]> } {
    const collapsedPositions: Array<[number, number, number]> = [];
    if (this.editedChunks.size === 0) return { collapsed: 0, collapsedPositions };

    const keys = Array.from(this.editedChunks);
    const startIdx = this.shardCursor % keys.length;
    const strideY = this.nx;
    const strideZ = this.nx * this.ny;
    let collapsed = 0;

    for (let step = 0; step < Math.min(maxChunks, keys.length); step++) {
      const key = keys[(startIdx + step) % keys.length];
      this.shardCursor = (startIdx + step + 1) % keys.length;
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix0 = Math.max(1, cx * this.chunkSize);
      const iy0 = Math.max(1, cy * this.chunkSize);
      const iz0 = Math.max(1, cz * this.chunkSize);
      const ix1 = Math.min(this.nx - 2, (cx + 1) * this.chunkSize);
      const iy1 = Math.min(this.ny - 2, (cy + 1) * this.chunkSize);
      const iz1 = Math.min(this.nz - 2, (cz + 1) * this.chunkSize);
      let chunkTouched = false;
      let flippedToAir = false;

      for (let iz = iz0; iz <= iz1; iz++) {
        const wz = this.worldZ(iz);
        for (let ix = ix0; ix <= ix1; ix++) {
          const wx = this.worldX(ix);
          const floorY = this.getFloorAtGrid(ix, iz);
          let cohesionMul = 1.0;
          if (wetnessAt) {
            const w = clamp(wetnessAt(wx, wz), 0, 1);
            if (w < 0.2) {
              cohesionMul = 1.25 - (w / 0.2) * 0.25; // dry sand crumbles faster
            } else if (w <= 0.8) {
              const dampBell = Math.sin(((w - 0.2) / 0.6) * Math.PI);
              cohesionMul = 1.0 - dampBell * 0.45; // damp cohesive sand resists crumbling
            } else {
              cohesionMul = 1.0 + ((w - 0.8) / 0.2) * 0.3; // saturated sand slumps faster
            }
          }
          for (let iy = iy0; iy <= iy1; iy++) {
            const wy = this.worldY(iy);
            if (wy <= this.floorMinY + 0.14) continue;
            const i = this.idx(ix, iy, iz);
            const cur = this.sdf[i];
            if (cur >= 0) continue;

            const below = this.sdf[i - strideY];
            // Also detect unedited thin beach floor ceilings directly hovering above an edited carved cave!
            const aboveCarvedCave = this.fullTerrain && this.edited[i - strideY] === 1 && below >= 0;
            if (!this.edited[i] && !aboveCarvedCave) continue;
            const above = this.sdf[i + strideY];
            const left = this.sdf[i - 1];
            const right = this.sdf[i + 1];
            const back = this.sdf[i - strideZ];
            const front = this.sdf[i + strideZ];

            let solidN = 0;
            if (below < 0) solidN++;
            if (above < 0) solidN++;
            if (left < 0) solidN++;
            if (right < 0) solidN++;
            if (back < 0) solidN++;
            if (front < 0) solidN++;

            // Guard wy > floorY - 0.18 so pit rims below original floor aren't endlessly chewed up
            const paperThinVert = above >= 0 && below >= 0 && wy > floorY - 0.18;
            // In fullTerrain mode, also crumble 2-voxel-thick undermined beach floor shelves hovering over dug caves
            // (strictly below floorY + 0.36 so thick castle arches above the beach stay intact!)
            const above2 = iy + 2 < this.ny ? this.sdf[i + strideY * 2] : 1.0;
            const thinFloorShelf =
              this.fullTerrain &&
              below >= 0 &&
              (above >= 0 || above2 >= 0) &&
              wy <= floorY + 0.36 &&
              wy > this.floorMinY + 0.28;
            const paperThinSide = ((left >= 0 && right >= 0) || (back >= 0 && front >= 0)) && solidN <= 2 && below >= 0;
            const isolatedShard = solidN <= 2 && below >= 0;
            if (!paperThinVert && !thinFloorShelf && !paperThinSide && !isolatedShard) continue;

            const erodeStep = (paperThinVert || thinFloorShelf ? rate * 1.45 : rate) * cohesionMul;
            const nextVal = clamp(cur + erodeStep, -1.5, 1.5);
            this.sdf[i] = nextVal;
            if (!this.edited[i]) {
              this.edited[i] = 1;
              this.editedVoxelCount++;
            }
            // Mass conservation: drop slumped sand mass into air directly below!
            if (iy > 1 && below >= 0) {
              const belowIdx = i - strideY;
              const transfer = Math.min(erodeStep * 0.42, 0.25);
              this.sdf[belowIdx] = clamp(below - transfer, -1.5, 1.5);
              if (!this.edited[belowIdx]) {
                this.edited[belowIdx] = 1;
                this.editedVoxelCount++;
              }
            }
            if (nextVal >= 0) flippedToAir = true;
            this.markVoxelWithBorders(ix, iy, iz, true);
            chunkTouched = true;
            collapsed++;
            if (collapsedPositions.length < 10 && (collapsed & 3) === 1) {
              collapsedPositions.push([wx, wy, wz]);
            }
          }
        }
      }
      if (chunkTouched) {
        this.dirtyChunks.add(key);
        this.reposeChunks.add(key);
        this.updateHeightBounds(ix0, iz0, ix1, iz1);
        if (flippedToAir) this.needsSupportCheck = true;
      }
    }
    return { collapsed, collapsedPositions };
  }

  /**
   * True Structural Support + Vertical Sand Fall (eliminates ALL floating castle islands!):
   * Flood-fills from edited solid voxels anchored on/below the beach floor.
   * Intact arches & bridges STAY STANDING because both pillars connect to ground!
   * Disconnected floating chunks fall downward into empty space below & emit particle positions.
   */
  public resolveFloatingSandFall(maxDropVoxels = 240): {
    moved: number;
    fallenPositions: Array<[number, number, number]>;
  } {
    const fallenPositions: Array<[number, number, number]> = [];
    if (!this.needsSupportCheck || this.editedVoxelCount === 0) {
      return { moved: 0, fallenPositions };
    }
    this.needsSupportCheck = false;

    const grounded = this.groundedBuf;
    grounded.fill(0);
    const queue = this.bfsQueue;
    let tail = 0;

    const strideY = this.nx;
    // Seed BFS from real solid anchors:
    // - In fullTerrain mode: seed strictly from bottom bedrock OR unedited solid soil with solid column below
    //   (prevents walls hovering above a freshly dug pit at old floorBase from falsely staying "grounded"!)
    // - In legacy overlay mode: untouched floorBase acts as infinite solid bed.
    for (const key of this.editedChunks) {
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix0 = Math.max(0, cx * this.chunkSize - 1);
      const iy0 = Math.max(0, cy * this.chunkSize - 1);
      const iz0 = Math.max(0, cz * this.chunkSize - 1);
      const ix1 = Math.min(this.nx - 1, (cx + 1) * this.chunkSize + 1);
      const iy1 = Math.min(this.ny - 1, (cy + 1) * this.chunkSize + 1);
      const iz1 = Math.min(this.nz - 1, (cz + 1) * this.chunkSize + 1);
      for (let iz = iz0; iz <= iz1; iz++) {
        for (let ix = ix0; ix <= ix1; ix++) {
          const floorY = this.getFloorAtGrid(ix, iz);
          for (let iy = iy0; iy <= iy1; iy++) {
            const i = this.idx(ix, iy, iz);
            if (this.sdf[i] >= 0) continue;
            const wy = this.worldY(iy);
            let isAnchor = false;
            if (this.fullTerrain) {
              if (iy === 0 || wy <= this.floorMinY + this.voxelSize * 1.15) {
                isAnchor = true;
              } else if (!this.edited[i] && wy <= floorY + this.voxelSize * 1.15 && this.sdf[i - strideY] < 0) {
                isAnchor = true;
              }
            } else if (wy <= floorY + this.voxelSize * 1.15 || (!this.edited[i] && wy <= floorY + this.voxelSize * 1.6)) {
              isAnchor = true;
            }
            if (isAnchor && !grounded[i]) {
              grounded[i] = 1;
              queue[tail++] = i;
            }
          }
        }
      }
    }

    // Fast zero-alloc 6-neighbor BFS flood-fill through solid sand
    const strideZ = this.nx * this.ny;
    let head = 0;
    while (head < tail) {
      const cur = queue[head++];
      const ix = cur % this.nx;
      const rem = (cur - ix) / this.nx;
      const iy = rem % this.ny;
      const iz = (rem - iy) / this.ny;

      if (ix > 0) {
        const n = cur - 1;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
      if (ix + 1 < this.nx) {
        const n = cur + 1;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
      if (iy > 0) {
        const n = cur - strideY;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
      if (iy + 1 < this.ny) {
        const n = cur + strideY;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
      if (iz > 0) {
        const n = cur - strideZ;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
      if (iz + 1 < this.nz) {
        const n = cur + strideZ;
        if (!grounded[n] && this.sdf[n] < 0) { grounded[n] = 1; queue[tail++] = n; }
      }
    }

    // Collect disconnected floating solid voxels bottom-up so whole islands slump downward naturally
    let moved = 0;
    let remainingFloating = false;
    const activeKeys = Array.from(this.editedChunks);
    for (const key of activeKeys) {
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix0 = Math.max(1, cx * this.chunkSize);
      const iy0 = Math.max(1, cy * this.chunkSize);
      const iz0 = Math.max(1, cz * this.chunkSize);
      const ix1 = Math.min(this.nx - 2, (cx + 1) * this.chunkSize);
      const iy1 = Math.min(this.ny - 2, (cy + 1) * this.chunkSize);
      const iz1 = Math.min(this.nz - 2, (cz + 1) * this.chunkSize);
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let iz = iz0; iz <= iz1; iz++) {
          for (let ix = ix0; ix <= ix1; ix++) {
            const i = this.idx(ix, iy, iz);
            if (!this.edited[i] || grounded[i] || this.sdf[i] >= 0) continue;
            if (moved >= maxDropVoxels) {
              remainingFloating = true;
              continue;
            }
            const curVal = this.sdf[i];
            const belowIdx = i - strideY;
            // Drop solid mass straight down one voxel into empty air below (Vertical Sand Fall)
            if (iy > 1 && this.sdf[belowIdx] >= 0) {
              const transfer = Math.min(-curVal, this.voxelSize * 1.15);
              this.sdf[i] = curVal + transfer + 0.08;
              this.sdf[belowIdx] = Math.min(this.sdf[belowIdx] - transfer * 0.9, -0.04);
              if (!this.edited[belowIdx]) {
                this.edited[belowIdx] = 1;
                this.editedVoxelCount++;
              }
              grounded[belowIdx] = 0;
              this.updateHeightColumn(ix, iz);
              this.markDirtyBounds(ix, iy - 1, iz, ix, iy, iz, true);
              if (fallenPositions.length < 14) {
                fallenPositions.push([this.worldX(ix), this.worldY(iy), this.worldZ(iz)]);
              }
              moved++;
              remainingFloating = true;
            } else {
              // Crumble bottom edge if blocked by floor/neighbor without ground connection
              this.sdf[i] = curVal + this.voxelSize * 1.35;
              this.updateHeightColumn(ix, iz);
              this.markDirtyBounds(ix, iy, iz, ix, iy, iz, true);
              moved++;
              if (this.sdf[i] < 0) remainingFloating = true;
            }
          }
        }
      }
    }
    if (remainingFloating) {
      this.needsSupportCheck = true;
    }
    return { moved, fallenPositions };
  }

  /**
   * Real Waterline Wave Submergence Erosion (bottom-up!):
   * Reduces density on exposed solid sand voxels sitting beneath waterHeightAt(wx, wz),
   * causing sea waves, rising tides, floods & tsunamis to undercut walls naturally before collapse!
   */
  public erodeSubmerged(
    waterHeightAt: (wx: number, wz: number) => number,
    rate: number,
    maxPerTick = 260,
  ): {
    eroded: number;
    hitPositions: Array<[number, number, number]>;
    hitMaterials: VoxelMaterial[];
  } {
    const hitPositions: Array<[number, number, number]> = [];
    const hitMaterials: VoxelMaterial[] = [];
    if (this.editedChunks.size === 0 || rate <= 0) return { eroded: 0, hitPositions, hitMaterials };
    let eroded = 0;
    const strideY = this.nx;
    const strideZ = this.nx * this.ny;
    const keys = Array.from(this.editedChunks);
    const startIdx = keys.length > 0 ? this.submergeCursor % keys.length : 0;

    for (let step = 0; step < keys.length; step++) {
      if (eroded >= maxPerTick) break;
      const key = keys[(startIdx + step) % keys.length];
      this.submergeCursor = (startIdx + step + 1) % keys.length;
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix0 = Math.max(1, cx * this.chunkSize);
      const iy0 = Math.max(1, cy * this.chunkSize);
      const iz0 = Math.max(1, cz * this.chunkSize);
      const ix1 = Math.min(this.nx - 2, (cx + 1) * this.chunkSize);
      const iy1 = Math.min(this.ny - 2, (cy + 1) * this.chunkSize);
      const iz1 = Math.min(this.nz - 2, (cz + 1) * this.chunkSize);
      let chunkTouched = false;
      let flippedToAir = false;

      for (let iz = iz0; iz <= iz1 && eroded < maxPerTick; iz++) {
        const wz = this.worldZ(iz);
        for (let ix = ix0; ix <= ix1 && eroded < maxPerTick; ix++) {
          const wx = this.worldX(ix);
          const waterY = waterHeightAt(wx, wz);
          // Sentinel <= -90 means truly dry cell (no open fluid depth!) — strictly skip erosion
          if (waterY <= -90) continue;
          const floorY = this.getFloorAtGrid(ix, iz);
          if (waterY <= floorY + 0.04) continue;
          for (let iy = iy0; iy <= iy1 && eroded < maxPerTick; iy++) {
            const wy = this.worldY(iy);
            if (wy > waterY + 0.14 || wy <= this.floorMinY + 0.14) continue;
            // Calm waves (rate < 0.032) should not endlessly hollow out the flat beach/seabed floor!
            if (rate < 0.032 && wy <= floorY + this.voxelSize * 0.35) continue;
            if (wy < floorY - 0.18) continue;
            const i = this.idx(ix, iy, iz);
            if (!this.edited[i]) continue;
            const cur = this.sdf[i];
            if (cur >= 0 || cur < -this.voxelSize * 2.2) continue;
            const mat = this.materialType[i] as VoxelMaterial;
            const waveRes = VOXEL_MATERIAL_RESISTANCE[mat]?.wave ?? 1.0;
            // Rock walls stay immune to calm everyday waves; only storm/tsunami surges slowly chip them
            if (mat === VoxelMaterial.Rock && rate < 0.032) continue;
            if (waveRes <= 0) continue;
            // Only erode voxels exposed to open water (at least 1 air neighbor)
            const exposed =
              this.sdf[i - 1] >= 0 ||
              this.sdf[i + 1] >= 0 ||
              this.sdf[i + strideY] >= 0 ||
              this.sdf[i - strideZ] >= 0 ||
              this.sdf[i + strideZ] >= 0;
            if (!exposed) continue;
            const n = 0.7 + 0.6 * hash3(ix, iy, iz);
            const nextVal = clamp(cur + rate * waveRes * n, -1.5, 1.5);
            this.sdf[i] = nextVal;
            if (nextVal >= 0) flippedToAir = true;
            this.markVoxelWithBorders(ix, iy, iz, true);
            chunkTouched = true;
            eroded++;
            if (hitPositions.length < 8 && (eroded & 7) === 1) {
              hitPositions.push([wx, wy, wz]);
              hitMaterials.push(mat);
            }
          }
        }
      }
      if (chunkTouched) {
        this.updateHeightBounds(ix0, iz0, ix1, iz1);
        this.dirtyChunks.add(key);
        this.reposeChunks.add(key);
        if (flippedToAir) this.needsSupportCheck = true;
      }
    }
    return { eroded, hitPositions, hitMaterials };
  }

  /**
   * Real Top-Surface Rain Melting & Smoothing Erosion:
   * Samples exposed upper surface voxels (solid with air directly above) across active edited chunks,
   * lowers density gently & blends lightly toward neighbors so battlements soften & melt realistically!
   */
  public erodeRainSurface(intensity: number, sampleBudget = 90): number {
    if (this.editedChunks.size === 0 || intensity <= 0.05) return 0;
    let eroded = 0;
    const chunks = this.rainChunkScratch;
    chunks.length = 0;
    this.editedChunks.forEach((k) => chunks.push(k));
    const dirtyCols = this.rainDirtyCols;
    dirtyCols.clear();
    const strideY = this.nx;
    const strideZ = this.nx * this.ny;
    const rate = intensity * 0.014;

    for (let s = 0; s < sampleBudget; s++) {
      const key = chunks[Math.floor(Math.random() * chunks.length)];
      const [cx, cy, cz] = this.decodeChunkKey(key);
      const ix = clamp(cx * this.chunkSize + Math.floor(Math.random() * this.chunkSize), 1, this.nx - 2);
      const iy = clamp(cy * this.chunkSize + Math.floor(Math.random() * this.chunkSize), 1, this.ny - 2);
      const iz = clamp(cz * this.chunkSize + Math.floor(Math.random() * this.chunkSize), 1, this.nz - 2);
      const i = this.idx(ix, iy, iz);
      if (!this.edited[i]) continue;
      const cur = this.sdf[i];
      if (cur >= 0) continue;
      // Target ONLY exposed upper surface voxels (air directly above!)
      const above = this.sdf[i + strideY];
      if (above < 0) continue;
      const floorY = this.getFloorAtGrid(ix, iz);
      if (this.worldY(iy) <= floorY + 0.14) continue;
      const mat = this.materialType[i] as VoxelMaterial;
      const rainRes = VOXEL_MATERIAL_RESISTANCE[mat]?.rain ?? 1.0;
      if (rainRes <= 0.001) continue; // Rock walls are immune to rain erosion!

      const avgN = (
        this.sdf[i - 1] +
        this.sdf[i + 1] +
        this.sdf[i - strideY] +
        above +
        this.sdf[i - strideZ] +
        this.sdf[i + strideZ]
      ) / 6;
      const melted = cur + rate * rainRes * (0.75 + 0.5 * Math.random());
      // Gentle smoothing rounds sharp corners proportionally to material rain vulnerability!
      const baseSmoothW = mat === VoxelMaterial.WetSand ? 0.16 : 0.12;
      const smoothW = baseSmoothW * Math.min(1, rainRes);
      const nextVal = clamp(melted * (1 - smoothW) + avgN * smoothW, -1.5, 1.5);
      this.sdf[i] = nextVal;
      dirtyCols.add(iz * this.nx + ix);
      this.markVoxelWithBorders(ix, iy, iz, true);
      if (nextVal >= 0) this.needsSupportCheck = true;
      eroded++;
    }
    if (dirtyCols.size > 0) {
      dirtyCols.forEach((colKey) => {
        const iz = Math.floor(colKey / this.nx);
        const ix = colKey - iz * this.nx;
        this.updateHeightColumn(ix, iz);
      });
    }
    return eroded;
  }

  /**
   * Build silky smooth outward-wound Naive Surface Nets mesh for a single chunk.
   * Skips flat untouched floor patches so there is ZERO Z-fighting with beachGeo!
   */
  public buildChunkMesh(chunkKey: number): ChunkMeshData {
    const [cx, cy, cz] = this.decodeChunkKey(chunkKey);
    const xStart = cx * this.chunkSize;
    const yStart = cy * this.chunkSize;
    const zStart = cz * this.chunkSize;
    const xEnd = Math.min(this.nx - 1, xStart + this.chunkSize);
    const yEnd = Math.min(this.ny - 1, yStart + this.chunkSize);
    const zEnd = Math.min(this.nz - 1, zStart + this.chunkSize);

    // Include 1-cell border on low side so cross-chunk quads stay 100% seamless
    const sx0 = Math.max(0, xStart - 1);
    const sy0 = Math.max(0, yStart - 1);
    const sz0 = Math.max(0, zStart - 1);
    const spanX = xEnd - sx0;
    const spanY = yEnd - sy0;
    const spanZ = zEnd - sz0;

    // Early out for non-fullTerrain untouched empty chunks (zero Z-fighting with legacy floor!)
    if (!this.fullTerrain) {
      let anyEdited = false;
      for (let iz = sz0; iz <= zEnd && !anyEdited; iz++) {
        for (let iy = sy0; iy <= yEnd && !anyEdited; iy++) {
          const row = (iz * this.ny + iy) * this.nx;
          for (let ix = sx0; ix <= xEnd; ix++) {
            if (this.edited[row + ix]) {
              anyEdited = true;
              break;
            }
          }
        }
      }
      if (!anyEdited) {
        this.editedChunks.delete(chunkKey);
        return {
          key: chunkKey,
          cx,
          cy,
          cz,
          positions: new Float32Array(0),
          normals: new Float32Array(0),
          indices: new Uint32Array(0),
          triangleCount: 0,
        };
      }
    }

    const vertLookup = new Int32Array(spanX * spanY * spanZ);
    vertLookup.fill(-1);
    const flatFloorFlags: number[] = [];
    const tuckedFlags: number[] = [];
    const smoothLockFlags: number[] = [];
    const vIdx = (lx: number, ly: number, lz: number) => (lz * spanY + ly) * spanX + lx;

    const posArr: number[] = [];
    const nrmArr: number[] = [];
    const idxArr: number[] = [];
    const cv = this.cornerVals;
    const vs = this.voxelSize;
    const flatEps = Math.min(0.022, vs * 0.12);
    const skirtTuck = Math.min(0.02, vs * 0.12);
    const gradEps = vs * 0.45;
    const isFull = this.fullTerrain;

    // Build a single smooth Surface Nets dual vertex for local cell (lx, ly, lz) if it crosses the isosurface
    const buildCellVertex = (lx: number, ly: number, lz: number, requireEdited: boolean): number => {
      if (lx < 0 || ly < 0 || lz < 0 || lx >= spanX || ly >= spanY || lz >= spanZ) return -1;
      const lookupIdx = vIdx(lx, ly, lz);
      const existing = vertLookup[lookupIdx];
      if (existing >= 0) return existing;

      const ix = sx0 + lx;
      const iy = sy0 + ly;
      const iz = sz0 + lz;
      let mask = 0;
      let cellEdited = isFull;
      let maxFloorDelta = 0;

      for (let c = 0; c < 8; c++) {
        const [dx, dy, dz] = CORNER_OFFSETS[c];
        const cxI = ix + dx;
        const cyI = iy + dy;
        const czI = iz + dz;
        const gi = this.idx(cxI, cyI, czI);
        const v = this.sdf[gi];
        cv[c] = v;
        if (v < 0) mask |= 1 << c;
        if (!isFull) {
          if (this.edited[gi]) cellEdited = true;
          const floorD = Math.abs(v - (this.worldY(cyI) - this.floorBase[czI * this.nx + cxI]));
          if (floorD > maxFloorDelta) maxFloorDelta = floorD;
        }
      }

      if (mask === 0 || mask === 255) return -1;
      if (requireEdited && !cellEdited) return -1;

      // Average edge-crossing points along all sign-changing cube edges
      let avgX = 0;
      let avgY = 0;
      let avgZ = 0;
      let edgeHits = 0;
      for (let e = 0; e < 12; e++) {
        const [a, b] = CUBE_EDGES[e];
        const va = cv[a];
        const vb = cv[b];
        if ((va < 0) === (vb < 0)) continue;
        const t = va / (va - vb || 1e-6);
        const [ax, ay, az] = CORNER_OFFSETS[a];
        const [bx, by, bz] = CORNER_OFFSETS[b];
        avgX += ax + (bx - ax) * t;
        avgY += ay + (by - ay) * t;
        avgZ += az + (bz - az) * t;
        edgeHits++;
      }
      if (edgeHits === 0) return -1;
      const inv = 1 / edgeHits;
      let wx = this.minX + (ix + avgX * inv) * vs;
      const wy = this.minY + (iy + avgY * inv) * vs;
      let wz = this.minZ + (iz + avgZ * inv) * vs;

      // Lock perimeter vertices flush to diorama cutaway bounds in fullTerrain mode
      let atClipEdge = false;
      if (isFull) {
        if (wx <= this.clipMinX) { wx = this.clipMinX; atClipEdge = true; }
        else if (wx >= this.clipMaxX) { wx = this.clipMaxX; atClipEdge = true; }
        if (wz <= this.clipMinZ) { wz = this.clipMinZ; atClipEdge = true; }
        else if (wz >= this.clipMaxZ) { wz = this.clipMaxZ; atClipEdge = true; }
      }

      // Interpolated trilinear SDF gradient at exact vertex world position eliminates grid-step normal creases!
      const [nx, ny, nz] = this.sampleGradient(wx, wy, wz, gradEps);

      // In legacy overlay mode only, flag cells matching flat unedited floor plane to suppress coplanar double-sheets
      const isFlat = !isFull && maxFloorDelta < flatEps && ny > 0.85 ? 1 : 0;
      const isChunkBorder =
        atClipEdge ||
        lx <= 1 || lx >= spanX - 2 ||
        ly <= 1 || ly >= spanY - 2 ||
        lz <= 1 || lz >= spanZ - 2;
      const isFeatherRing =
        !isChunkBorder &&
        (lx === 2 || lx === spanX - 3 || ly === 2 || ly === spanY - 3 || lz === 2 || lz === spanZ - 3);

      const outVert = posArr.length / 3;
      posArr.push(wx, wy, wz);
      nrmArr.push(nx, ny, nz);
      flatFloorFlags.push(isFlat);
      tuckedFlags.push(0);
      smoothLockFlags.push(isChunkBorder ? 1 : isFeatherRing ? 2 : 0);
      vertLookup[lookupIdx] = outVert;
      return outVert;
    };

    // Pass 1: place one smooth Surface Nets vertex inside every relevant sign-changing voxel cell
    for (let lz = 0; lz < spanZ; lz++) {
      for (let ly = 0; ly < spanY; ly++) {
        for (let lx = 0; lx < spanX; lx++) {
          buildCellVertex(lx, ly, lz, !isFull);
        }
      }
    }

    // Helper emitting an outward-wound quad; lazily builds any missing boundary neighbor vertex so
    // zero pinholes/seams appear across chunk or edit boundaries!
    const emitQuad = (
      ax: number, ay: number, az: number,
      bx: number, by: number, bz: number,
      cxL: number, cyL: number, czL: number,
      dx: number, dy: number, dz: number,
      flip: boolean,
    ) => {
      const a = buildCellVertex(ax, ay, az, false);
      const b = buildCellVertex(bx, by, bz, false);
      const c = buildCellVertex(cxL, cyL, czL, false);
      const d = buildCellVertex(dx, dy, dz, false);
      if (a < 0 || b < 0 || c < 0 || d < 0) return;

      if (!isFull) {
        const fa = flatFloorFlags[a];
        const fb = flatFloorFlags[b];
        const fc = flatFloorFlags[c];
        const fd = flatFloorFlags[d];
        if (fa && fb && fc && fd) return;

        if (fa && !tuckedFlags[a]) { posArr[a * 3 + 1] -= skirtTuck; tuckedFlags[a] = 1; }
        if (fb && !tuckedFlags[b]) { posArr[b * 3 + 1] -= skirtTuck; tuckedFlags[b] = 1; }
        if (fc && !tuckedFlags[c]) { posArr[c * 3 + 1] -= skirtTuck; tuckedFlags[c] = 1; }
        if (fd && !tuckedFlags[d]) { posArr[d * 3 + 1] -= skirtTuck; tuckedFlags[d] = 1; }
      }

      if (flip) {
        idxArr.push(a, c, b, a, d, c);
      } else {
        idxArr.push(a, b, c, a, c, d);
      }
    };

    // Pass 2: connect adjacent dual-grid vertices strictly inside this chunk's ownership range
    for (let iz = zStart; iz < zEnd; iz++) {
      const lz = iz - sz0;
      for (let iy = yStart; iy < yEnd; iy++) {
        const ly = iy - sy0;
        for (let ix = xStart; ix < xEnd; ix++) {
          const lx = ix - sx0;
          const s0 = this.sdf[this.idx(ix, iy, iz)];
          const e0 = isFull ? 1 : this.edited[this.idx(ix, iy, iz)];

          // Edge along +X -> dual quad in YZ plane
          if (ly > 0 && lz > 0 && ix + 1 < this.nx) {
            const s1 = this.sdf[this.idx(ix + 1, iy, iz)];
            if ((s0 < 0) !== (s1 < 0) && (isFull || e0 || this.edited[this.idx(ix + 1, iy, iz)])) {
              emitQuad(
                lx, ly - 1, lz - 1,
                lx, ly, lz - 1,
                lx, ly, lz,
                lx, ly - 1, lz,
                s0 >= 0,
              );
            }
          }

          // Edge along +Y -> dual quad in ZX plane
          if (lx > 0 && lz > 0 && iy + 1 < this.ny) {
            const s1 = this.sdf[this.idx(ix, iy + 1, iz)];
            if ((s0 < 0) !== (s1 < 0) && (isFull || e0 || this.edited[this.idx(ix, iy + 1, iz)])) {
              emitQuad(
                lx - 1, ly, lz - 1,
                lx - 1, ly, lz,
                lx, ly, lz,
                lx, ly, lz - 1,
                s0 >= 0,
              );
            }
          }

          // Edge along +Z -> dual quad in XY plane
          if (lx > 0 && ly > 0 && iz + 1 < this.nz) {
            const s1 = this.sdf[this.idx(ix, iy, iz + 1)];
            if ((s0 < 0) !== (s1 < 0) && (isFull || e0 || this.edited[this.idx(ix, iy, iz + 1)])) {
              emitQuad(
                lx - 1, ly - 1, lz,
                lx, ly - 1, lz,
                lx, ly, lz,
                lx - 1, ly, lz,
                s0 >= 0,
              );
            }
          }
        }
      }
    }

    // Boundary-locked Taubin smoothing with feathered interior border ring & reused scratch buffers
    // (zero per-rebuild GC allocation, zero cross-chunk cracks, zero stiff flat seam pinch!)
    const vertCount = posArr.length / 3;
    if (isFull && vertCount > 0 && idxArr.length > 0) {
      if (this.taubinSumBuf.length < vertCount * 3) {
        this.taubinSumBuf = new Float32Array(Math.max(vertCount * 3, 2048 * 3));
      }
      if (this.taubinCntBuf.length < vertCount) {
        this.taubinCntBuf = new Uint16Array(Math.max(vertCount, 2048));
      }
      const sumBuf = this.taubinSumBuf;
      const cntBuf = this.taubinCntBuf;
      const runLaplacianStep = (weight: number) => {
        sumBuf.fill(0, 0, vertCount * 3);
        cntBuf.fill(0, 0, vertCount);
        for (let t = 0; t < idxArr.length; t += 3) {
          const i0 = idxArr[t];
          const i1 = idxArr[t + 1];
          const i2 = idxArr[t + 2];
          sumBuf[i0 * 3] += posArr[i1 * 3] + posArr[i2 * 3];
          sumBuf[i0 * 3 + 1] += posArr[i1 * 3 + 1] + posArr[i2 * 3 + 1];
          sumBuf[i0 * 3 + 2] += posArr[i1 * 3 + 2] + posArr[i2 * 3 + 2];
          cntBuf[i0] += 2;

          sumBuf[i1 * 3] += posArr[i0 * 3] + posArr[i2 * 3];
          sumBuf[i1 * 3 + 1] += posArr[i0 * 3 + 1] + posArr[i2 * 3 + 1];
          sumBuf[i1 * 3 + 2] += posArr[i0 * 3 + 2] + posArr[i2 * 3 + 2];
          cntBuf[i1] += 2;

          sumBuf[i2 * 3] += posArr[i0 * 3] + posArr[i1 * 3];
          sumBuf[i2 * 3 + 1] += posArr[i0 * 3 + 1] + posArr[i1 * 3 + 1];
          sumBuf[i2 * 3 + 2] += posArr[i0 * 3 + 2] + posArr[i1 * 3 + 2];
          cntBuf[i2] += 2;
        }
        for (let v = 0; v < vertCount; v++) {
          const lock = smoothLockFlags[v];
          if (lock === 1) continue;
          const c = cntBuf[v];
          if (c === 0) continue;
          const w = lock === 2 ? weight * 0.5 : weight;
          const invC = 1 / c;
          const o = v * 3;
          posArr[o] += (sumBuf[o] * invC - posArr[o]) * w;
          posArr[o + 1] += (sumBuf[o + 1] * invC - posArr[o + 1]) * w;
          posArr[o + 2] += (sumBuf[o + 2] * invC - posArr[o + 2]) * w;
        }
      };

      // Two gentle Taubin cycles (shrink then inflate) for silky smooth organic sand
      runLaplacianStep(0.38);
      runLaplacianStep(-0.39);
      runLaplacianStep(0.32);
      runLaplacianStep(-0.33);

      // Recompute exact trilinear SDF normals at the final smoothed positions
      for (let v = 0; v < vertCount; v++) {
        if (smoothLockFlags[v] === 1) continue;
        const o = v * 3;
        const [nx, ny, nz] = this.sampleGradient(posArr[o], posArr[o + 1], posArr[o + 2], gradEps);
        nrmArr[o] = nx;
        nrmArr[o + 1] = ny;
        nrmArr[o + 2] = nz;
      }
    }

    if (!isFull && idxArr.length === 0) {
      // Check if chunk still contains ANY solid edited voxel; if completely eroded away, prune it!
      let anySolidEdited = false;
      for (let iz = zStart; iz <= zEnd && !anySolidEdited; iz++) {
        for (let iy = yStart; iy <= yEnd && !anySolidEdited; iy++) {
          const row = (iz * this.ny + iy) * this.nx;
          for (let ix = xStart; ix <= xEnd; ix++) {
            const gi = row + ix;
            if (this.edited[gi] && this.sdf[gi] < 0) {
              anySolidEdited = true;
              break;
            }
          }
        }
      }
      if (!anySolidEdited) {
        // Reclaim dead air-only edited voxels so editedVoxelCount & hasAnyEdits() stay accurate!
        for (let iz = zStart; iz <= zEnd; iz++) {
          for (let iy = yStart; iy <= yEnd; iy++) {
            const row = (iz * this.ny + iy) * this.nx;
            for (let ix = xStart; ix <= xEnd; ix++) {
              const gi = row + ix;
              if (this.edited[gi]) {
                this.edited[gi] = 0;
                if (this.editedVoxelCount > 0) this.editedVoxelCount--;
              }
            }
          }
        }
        this.editedChunks.delete(chunkKey);
      }
    }

    return {
      key: chunkKey,
      cx,
      cy,
      cz,
      positions: new Float32Array(posArr),
      normals: new Float32Array(nrmArr),
      indices: new Uint32Array(idxArr),
      triangleCount: idxArr.length / 3,
    };
  }

  /**
   * Compact sparse serializer with surface-first priority:
   * Pass 1 saves every visible/near-surface voxel (|sdf| <= voxelSize * 2.5) and solid voxels so
   * large castles keep 100% of their silhouette intact even if an upper cap is approached.
   * Pass 2 fills remaining budget with deep-air carved voxels.
   */
  public serializeSparse(maxEntries = 55000): VoxelSandSparseData {
    const entries: number[] = [];
    const materials: number[] = [];
    const capNumbers = maxEntries * 2;
    const nearBand = this.voxelSize * 2.5;
    // Pass 1: priority solid / surface voxels
    for (let i = 0; i < this.edited.length; i++) {
      if (!this.edited[i]) continue;
      const v = this.sdf[i];
      if (v > nearBand) continue;
      entries.push(i, Math.round(v * 100));
      materials.push(this.materialType[i]);
      if (entries.length >= capNumbers) break;
    }
    // Pass 2: remaining deep-air carved voxels (keeps hollow scoops faithful)
    if (entries.length < capNumbers) {
      for (let i = 0; i < this.edited.length; i++) {
        if (!this.edited[i]) continue;
        const v = this.sdf[i];
        if (v <= nearBand) continue;
        entries.push(i, Math.round(v * 100));
        materials.push(this.materialType[i]);
        if (entries.length >= capNumbers) break;
      }
    }
    return {
      minX: this.minX,
      minY: this.minY,
      minZ: this.minZ,
      voxelSize: this.voxelSize,
      nx: this.nx,
      ny: this.ny,
      nz: this.nz,
      entries,
      materials,
    };
  }

  public loadSparse(data: VoxelSandSparseData): boolean {
    if (
      !data ||
      data.nx !== this.nx ||
      data.ny !== this.ny ||
      data.nz !== this.nz ||
      !Array.isArray(data.entries)
    ) {
      return false;
    }
    this.reset();
    const hasMats = Array.isArray(data.materials);
    for (let k = 0; k + 1 < data.entries.length; k += 2) {
      const i = data.entries[k];
      const q = data.entries[k + 1];
      if (i < 0 || i >= this.sdf.length || !Number.isFinite(q)) continue;
      this.sdf[i] = clamp(q / 100, -1.5, 1.5);
      this.edited[i] = 1;
      if (hasMats) {
        const m = data.materials![k >> 1];
        this.materialType[i] = Number.isFinite(m) ? clamp(Math.round(m), 0, 4) : VoxelMaterial.WetSand;
      }
      this.editedVoxelCount++;
      const ix = i % this.nx;
      const rem = Math.floor(i / this.nx);
      const iy = rem % this.ny;
      const iz = Math.floor(rem / this.ny);
      this.markDirtyBounds(ix, iy, iz, ix, iy, iz, false);
    }
    this.updateHeightBounds(0, 0, this.nx - 1, this.nz - 1);
    return true;
  }
}
