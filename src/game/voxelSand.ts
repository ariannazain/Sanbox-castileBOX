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

import {
  samplePathWorldBounds,
  type SmartLinkType,
  type SplinePathPoint,
} from './buildingNodes';

export type VoxelSandTool =
  | 'none'
  | 'tower'
  | 'square_tower'
  | 'wall'
  | 'arch'
  | 'dome'
  | 'pyramid'
  | 'cone_spire'
  | 'bucket'
  | 'scoop'
  | 'deposit'
  | 'sprayer'
  | 'rake'
  | 'draw_wall';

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
  /** Disable organic Taubin smoothing so architectural Dual Contouring corners stay 100% razor sharp. */
  sharpArchitectural?: boolean;
  /** Crease angle in degrees above which edges split to hard normals (default 34 deg). */
  creaseAngleDeg?: number;
  /** Disable automatic split hard normals (default false). */
  disableSplitNormals?: boolean;
}

export type FineCastleKind =
  | 'tower'
  | 'square_tower'
  | 'wall'
  | 'castle_gate'
  | 'castle_bridge'
  | 'castle_fort'
  | 'sand_dome'
  | 'sand_pyramid'
  | 'sand_arch'
  | 'sand_stairs'
  | 'cone_spire'
  | 'bucket'
  | 'smart_wall';

export interface FineCastleRecipe {
  id: string;
  kind: FineCastleKind;
  wx: number;
  baseY: number;
  wz: number;
  rotY: number;
  scale: number;
  stackLevel: number;
  lengthScale?: number;
  heightScale?: number;
  connectedToId?: string;
  linkFromId?: string;
  linkType?: SmartLinkType;
  linkBend?: number;
  wallThickness?: number;
  wallHeight?: number;
  crenellated?: boolean;
  splinePoints?: SplinePathPoint[];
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

/** Horizontal capsule/arch opening oriented along local Z axis for carving crisp walk-through tunnels. */
export function sdfArchVoid(
  px: number,
  py: number,
  pz: number,
  halfW: number,
  wallH: number,
  halfDepth: number,
): number {
  // Crisp vertical side jambs up to wallH + exact semicircular vault above wallH
  const rectY = py - wallH * 0.5;
  const boxD = sdfRoundBox(px, rectY, pz, halfW, wallH * 0.5, halfDepth, 0.01);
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
  tipRound = 0.016,
): number {
  const yNorm = clamp(py / Math.max(0.05, h), 0, 1);
  const radAtY = Math.max(0.012, r * (1 - yNorm));
  const radial = Math.hypot(px, pz) - radAtY;
  const vertical = Math.max(-py, py - h);
  return Math.hypot(Math.max(radial, 0), Math.max(vertical, 0)) + Math.min(Math.max(radial, vertical), 0) - tipRound;
}

/**
 * Solve a regularized 3x3 Quadratic Error Function (QEF) for Hermite Dual Contouring:
 *   min_x  sum_k (n_k · (x - p_k))^2 + lambda * ||x - mass||^2
 * Strictly clamped inside [0, 1]^3 cell space to prevent any overshoot or non-manifold spike.
 */
function solveCellQEF(
  points: Float32Array,
  normals: Float32Array,
  count: number,
  massX: number,
  massY: number,
  massZ: number,
  lambda = 0.045,
): [number, number, number] {
  // Build symmetric 3x3 matrix A = N^T N + lambda * I and rhs b = N^T (N*p - N*mass)
  let a00 = lambda, a01 = 0, a02 = 0;
  let a11 = lambda, a12 = 0;
  let a22 = lambda;
  let b0 = 0, b1 = 0, b2 = 0;

  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const nx = normals[o];
    const ny = normals[o + 1];
    const nz = normals[o + 2];
    const dx = points[o] - massX;
    const dy = points[o + 1] - massY;
    const dz = points[o + 2] - massZ;
    const d = nx * dx + ny * dy + nz * dz;
    a00 += nx * nx;
    a01 += nx * ny;
    a02 += nx * nz;
    a11 += ny * ny;
    a12 += ny * nz;
    a22 += nz * nz;
    b0 += nx * d;
    b1 += ny * d;
    b2 += nz * d;
  }

  // Cramer's rule solve for 3x3 SPD system (fast, allocation-free)
  const c00 = a11 * a22 - a12 * a12;
  const c01 = -(a01 * a22 - a02 * a12);
  const c02 = a01 * a12 - a02 * a11;
  const det = a00 * c00 + a01 * c01 + a02 * c02;
  if (!Number.isFinite(det) || Math.abs(det) < 1e-6) {
    return [clamp(massX, 0, 1), clamp(massY, 0, 1), clamp(massZ, 0, 1)];
  }
  const c11 = a00 * a22 - a02 * a02;
  const c12 = -(a00 * a12 - a01 * a02);
  const c22 = a00 * a11 - a01 * a01;
  const invDet = 1 / det;

  const ox = (c00 * b0 + c01 * b1 + c02 * b2) * invDet;
  const oy = (c01 * b0 + c11 * b1 + c12 * b2) * invDet;
  const oz = (c02 * b0 + c12 * b1 + c22 * b2) * invDet;

  // Reject wild off-cell solutions and softly clamp inside cell bounds
  if (!Number.isFinite(ox) || !Number.isFinite(oy) || !Number.isFinite(oz)) {
    return [clamp(massX, 0, 1), clamp(massY, 0, 1), clamp(massZ, 0, 1)];
  }
  const rx = massX + clamp(ox, -0.55, 0.55);
  const ry = massY + clamp(oy, -0.55, 0.55);
  const rz = massZ + clamp(oz, -0.55, 0.55);
  return [clamp(rx, -0.08, 1.08), clamp(ry, -0.08, 1.08), clamp(rz, -0.08, 1.08)];
}

/**
 * Split hard crease edges where adjacent triangle face normals differ by more than `creaseCos`,
 * while keeping smooth curved regions (cylinders, cones, dunes, arches) smoothly welded!
 */
function applySplitHardNormals(
  posArr: number[],
  nrmArr: number[],
  idxArr: number[],
  creaseCos: number,
): { positions: Float32Array; normals: Float32Array; indices: Uint32Array } {
  const triCount = (idxArr.length / 3) | 0;
  const srcVertCount = (posArr.length / 3) | 0;
  if (triCount === 0 || srcVertCount === 0) {
    return {
      positions: new Float32Array(posArr),
      normals: new Float32Array(nrmArr),
      indices: new Uint32Array(idxArr),
    };
  }

  // 1) Compute unnormalized area-weighted geometric face normals
  const faceNx = new Float32Array(triCount);
  const faceNy = new Float32Array(triCount);
  const faceNz = new Float32Array(triCount);
  const faceUx = new Float32Array(triCount);
  const faceUy = new Float32Array(triCount);
  const faceUz = new Float32Array(triCount);
  // CSR adjacency: which triangles touch each source vertex
  const vertCounts = new Int32Array(srcVertCount);

  for (let t = 0; t < triCount; t++) {
    const a = idxArr[t * 3];
    const b = idxArr[t * 3 + 1];
    const c = idxArr[t * 3 + 2];
    const ax = posArr[a * 3], ay = posArr[a * 3 + 1], az = posArr[a * 3 + 2];
    const e1x = posArr[b * 3] - ax, e1y = posArr[b * 3 + 1] - ay, e1z = posArr[b * 3 + 2] - az;
    const e2x = posArr[c * 3] - ax, e2y = posArr[c * 3 + 1] - ay, e2z = posArr[c * 3 + 2] - az;
    const fx = e1y * e2z - e1z * e2y;
    const fy = e1z * e2x - e1x * e2z;
    const fz = e1x * e2y - e1y * e2x;
    const len = Math.hypot(fx, fy, fz);
    faceNx[t] = fx;
    faceNy[t] = fy;
    faceNz[t] = fz;
    if (len > 1e-8) {
      const inv = 1 / len;
      faceUx[t] = fx * inv;
      faceUy[t] = fy * inv;
      faceUz[t] = fz * inv;
    } else {
      faceUx[t] = nrmArr[a * 3] || 0;
      faceUy[t] = nrmArr[a * 3 + 1] || 1;
      faceUz[t] = nrmArr[a * 3 + 2] || 0;
    }
    vertCounts[a]++;
    vertCounts[b]++;
    vertCounts[c]++;
  }

  const offsets = new Int32Array(srcVertCount + 1);
  for (let v = 0; v < srcVertCount; v++) {
    offsets[v + 1] = offsets[v] + vertCounts[v];
  }
  const adjTris = new Int32Array(offsets[srcVertCount]);
  const writePtr = new Int32Array(offsets);
  for (let t = 0; t < triCount; t++) {
    for (let k = 0; k < 3; k++) {
      const v = idxArr[t * 3 + k];
      adjTris[writePtr[v]++] = t;
    }
  }

  // 2) For each source vertex, check whether ALL incident faces agree within creaseCos.
  //    Smooth vertices stay welded; sharp vertices split cleanly by compatible face normal!
  const outPos: number[] = [];
  const outNrm: number[] = [];
  const outIdx = new Uint32Array(triCount * 3);
  const smoothVertMap = new Int32Array(srcVertCount);
  smoothVertMap.fill(-1);

  for (let v = 0; v < srcVertCount; v++) {
    const start = offsets[v];
    const end = offsets[v + 1];
    if (start === end) continue;
    const t0 = adjTris[start];
    const refX = faceUx[t0], refY = faceUy[t0], refZ = faceUz[t0];
    let allSmooth = true;
    for (let p = start + 1; p < end; p++) {
      const t = adjTris[p];
      if (refX * faceUx[t] + refY * faceUy[t] + refZ * faceUz[t] < creaseCos) {
        allSmooth = false;
        break;
      }
    }
    if (allSmooth) {
      let sx = 0, sy = 0, sz = 0;
      for (let p = start; p < end; p++) {
        const t = adjTris[p];
        sx += faceNx[t];
        sy += faceNy[t];
        sz += faceNz[t];
      }
      const sl = Math.hypot(sx, sy, sz);
      const ov = outPos.length / 3;
      outPos.push(posArr[v * 3], posArr[v * 3 + 1], posArr[v * 3 + 2]);
      if (sl > 1e-8) {
        outNrm.push(sx / sl, sy / sl, sz / sl);
      } else {
        outNrm.push(nrmArr[v * 3], nrmArr[v * 3 + 1], nrmArr[v * 3 + 2]);
      }
      smoothVertMap[v] = ov;
    }
  }

  // Emit indices; sharp vertices emit crisp angle-filtered normals
  for (let t = 0; t < triCount; t++) {
    const ux = faceUx[t], uy = faceUy[t], uz = faceUz[t];
    for (let k = 0; k < 3; k++) {
      const cIdx = t * 3 + k;
      const v = idxArr[cIdx];
      const mapped = smoothVertMap[v];
      if (mapped >= 0) {
        outIdx[cIdx] = mapped;
        continue;
      }
      const start = offsets[v];
      const end = offsets[v + 1];
      let sx = 0, sy = 0, sz = 0;
      for (let p = start; p < end; p++) {
        const nt = adjTris[p];
        if (ux * faceUx[nt] + uy * faceUy[nt] + uz * faceUz[nt] >= creaseCos) {
          sx += faceNx[nt];
          sy += faceNy[nt];
          sz += faceNz[nt];
        }
      }
      const sl = Math.hypot(sx, sy, sz);
      const ov = outPos.length / 3;
      outPos.push(posArr[v * 3], posArr[v * 3 + 1], posArr[v * 3 + 2]);
      if (sl > 1e-8) {
        outNrm.push(sx / sl, sy / sl, sz / sl);
      } else {
        outNrm.push(ux, uy, uz);
      }
      outIdx[cIdx] = ov;
    }
  }

  return {
    positions: new Float32Array(outPos),
    normals: new Float32Array(outNrm),
    indices: outIdx,
  };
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
  public readonly sharpArchitectural: boolean;
  private readonly creaseCos: number;
  private readonly disableSplitNormals: boolean;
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

  // Scratch arrays reused across Dual Contouring builds to minimize GC
  private readonly cornerVals = new Float32Array(8);
  private readonly qefPts = new Float32Array(12 * 3);
  private readonly qefNrms = new Float32Array(12 * 3);
  private readonly diagBuf = new Int32Array(4);

  constructor(cfg: VoxelSandConfig, groundSampler: (x: number, z: number) => number) {
    this.voxelSize = cfg.voxelSize ?? 0.25;
    this.chunkSize = cfg.chunkSize ?? 12;
    this.fullTerrain = Boolean(cfg.fullTerrain);
    this.sharpArchitectural = Boolean(cfg.sharpArchitectural);
    this.disableSplitNormals = Boolean(cfg.disableSplitNormals);
    this.creaseCos = Math.cos(((cfg.creaseAngleDeg ?? 34) * Math.PI) / 180);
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

  /** 01. ROUND TOWER: crisp tapered cylinder, flared crown, 6 exact square box merlons, recessed deck & arched doorway! */
  public addTower(
    wx: number,
    baseY: number,
    wz: number,
    radius = 0.88,
    height = 2.08,
    smoothK = 0.24,
    withSpire = false,
    material: VoxelMaterial = VoxelMaterial.WetSand,
    rotY = 0,
  ): number {
    const pad = radius + 0.5;
    const spireH = withSpire ? radius * 1.15 : 0;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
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
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.2);
        const totalH = height + 0.2;
        // Crisp battered cylindrical shaft (wider base, narrower neck)
        let d = sdfTaperedCylinder(lx, ly, lz, radius * 1.06, radius * 0.84, totalH - 0.16, 0.012);
        // Subtle sand mound collar right at beach floor
        const collar = sdfTaperedCylinder(lx, ly, lz, radius * 1.24, radius * 0.96, 0.3, 0.03);
        d = smin(d, collar, 0.1);
        // Flared crown cornice ring at top
        const crownBot = totalH - 0.52;
        const crown = sdfTaperedCylinder(lx, ly - crownBot, lz, radius * 0.9, radius * 1.02, 0.26, 0.01);
        d = Math.min(d, crown);
        if (!withSpire) {
          // Outer parapet base ring with sunken circular platform deck
          const parapetFloor = sdfTaperedCylinder(lx, ly - (totalH - 0.28), lz, radius * 1.0, radius * 0.99, 0.09, 0.008);
          d = Math.min(d, parapetFloor);
          // 6 TRUE exact crisp square box merlons rotated cleanly around the rim (continuous Euclidean SDF!)
          const merlonR = radius * 0.83;
          const mW = radius * 0.22;
          const mDepth = radius * 0.18;
          const mH = 0.15;
          const mCenterY = totalH - 0.22 + mH;
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI * 2) / 6;
            const mc = Math.cos(a);
            const ms = Math.sin(a);
            const mx = lx * mc + lz * ms - merlonR;
            const mz = -lx * ms + lz * mc;
            const merlon = sdfRoundBox(mx, ly - mCenterY, mz, mDepth, mH, mW, 0.008);
            d = Math.min(d, merlon);
          }
        } else {
          // Optional conical European spire roof
          const roof = sdfCone(lx, ly - (totalH - 0.12), lz, radius * 1.02, spireH, 0.015);
          d = Math.min(d, roof);
        }
        // Subtle recessed arched doorway impression on front face (+Z)
        const doorVoid = sdfArchVoid(lx, ly - 0.08, lz - radius * 0.9, radius * 0.32, height * 0.25, 0.24);
        d = Math.max(d, -doorVoid);
        return d;
      },
      false,
      { baseY, height: 0.32, upperK: 0 },
      material,
    );
  }

  /**
   * Smart terrain-following curved/straight/diagonal wall connecting two live BuildingNodes.
   * Evaluated in a single smooth-unioned CSG pass so joints never crack and merlons follow arc length!
   */
  public addSmartWallSpline(
    points: ReadonlyArray<SplinePathPoint>,
    thickness = 0.72,
    height = 1.38,
    smoothK = 0.1,
    material: VoxelMaterial = VoxelMaterial.WetSand,
    crenellated = true,
  ): number {
    if (points.length < 2) return 0;
    const bounds = samplePathWorldBounds(points, thickness, height);
    const totalArc = points[points.length - 1].arcLen || 1;
    const bodyH = crenellated ? Math.max(0.24, height - 0.24) : Math.max(0.28, height);
    const mHalfY = 0.15;
    const mHalfZ = thickness * 0.35;
    // Precompute segment deltas for ultra-fast closest-point projection inside CSG
    const segCount = points.length - 1;
    const segAx = new Float32Array(segCount);
    const segAz = new Float32Array(segCount);
    const segDx = new Float32Array(segCount);
    const segDz = new Float32Array(segCount);
    const segLenSq = new Float32Array(segCount);
    const segAy = new Float32Array(segCount);
    const segDy = new Float32Array(segCount);
    const segArcA = new Float32Array(segCount);
    const segArcD = new Float32Array(segCount);
    for (let i = 0; i < segCount; i++) {
      const a = points[i];
      const b = points[i + 1];
      segAx[i] = a.pos.x;
      segAz[i] = a.pos.z;
      segAy[i] = a.pos.y;
      segDx[i] = b.pos.x - a.pos.x;
      segDz[i] = b.pos.z - a.pos.z;
      segDy[i] = b.pos.y - a.pos.y;
      segLenSq[i] = Math.max(1e-6, segDx[i] * segDx[i] + segDz[i] * segDz[i]);
      segArcA[i] = a.arcLen;
      segArcD[i] = b.arcLen - a.arcLen;
    }

    const merlonPitch = 0.62;
    const baseMinY = bounds.minY;

    return this.applyShapeCSG(
      bounds.minX,
      bounds.minY,
      bounds.minZ,
      bounds.maxX,
      bounds.maxY,
      bounds.maxZ,
      smoothK,
      'union',
      (x, y, z) => {
        // Find closest horizontal projection onto polyline spline
        let bestDistSq = Infinity;
        let bestY = baseMinY;
        let bestArc = 0;
        for (let i = 0; i < segCount; i++) {
          const px = x - segAx[i];
          const pz = z - segAz[i];
          const t = clamp((px * segDx[i] + pz * segDz[i]) / segLenSq[i], 0, 1);
          const cx = segAx[i] + segDx[i] * t;
          const cz = segAz[i] + segDz[i] * t;
          const ex = x - cx;
          const ez = z - cz;
          const dSq = ex * ex + ez * ez;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestY = segAy[i] + segDy[i] * t;
            bestArc = segArcA[i] + segArcD[i] * t;
          }
        }
        const horizDist = Math.sqrt(bestDistSq);
        const ly = y - (bestY - 0.24);
        const totalBodyH = bodyH + 0.24;
        const yNorm = clamp(ly / Math.max(0.1, totalBodyH), 0, 1);
        const halfT = thickness * (0.58 - yNorm * 0.22);

        // Tapered wall body SDF in (horizontal distance from spline, vertical offset)
        const dH = horizDist - halfT;
        const dV = Math.abs(ly - totalBodyH * 0.5) - totalBodyH * 0.5;
        let d = Math.hypot(Math.max(dH, 0), Math.max(dV, 0)) + Math.min(Math.max(dH, dV), 0) - 0.01;

        // Crisp repeating square merlons following the spline arc length (skip very ends near tower sockets)
        if (crenellated && bestArc > 0.24 && bestArc < totalArc - 0.24 && ly > totalBodyH - 0.14) {
          const phase = ((bestArc - 0.24) % merlonPitch) / merlonPitch;
          const mDistAlong = Math.abs(phase - 0.5) * merlonPitch - merlonPitch * 0.24;
          const mDistCross = horizDist - mHalfZ;
          const mDistY = Math.abs(ly - (totalBodyH + mHalfY - 0.03)) - mHalfY;
          const qx = Math.max(mDistAlong, 0);
          const qy = Math.max(mDistY, 0);
          const qz = Math.max(mDistCross, 0);
          const m = Math.hypot(qx, qy, qz) + Math.min(Math.max(mDistAlong, Math.max(mDistY, mDistCross)), 0) - 0.008;
          d = Math.min(d, m);
        }
        return d;
      },
      false,
      { baseY: baseMinY + 0.2, height: 0.3, upperK: 0 },
      material,
    );
  }

  /** 02. SQUARE TOWER: razor-crisp tapered square shaft, flared parapet collar, 8 square merlons & recessed arched doorway! */
  public addSquareTower(
    wx: number,
    baseY: number,
    wz: number,
    halfW = 0.86,
    height = 2.05,
    rotY = 0,
    smoothK = 0.22,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const pad = halfW * 1.45 + 0.45;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    return this.applyShapeCSG(
      wx - pad,
      baseY - 0.5,
      wz - pad,
      wx + pad,
      baseY + height + 0.48,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.2);
        const totalH = height + 0.2;
        const bodyH = totalH - 0.32;
        const yNorm = clamp(ly / Math.max(0.1, bodyH), 0, 1);
        // Tapered battered square tower shaft with crisp 90-degree edges
        const wAtY = halfW * (1.06 - yNorm * 0.2);
        let d = sdfRoundBox(lx, ly - bodyH * 0.5, lz, wAtY, bodyH * 0.5, wAtY, 0.01);
        // Flared square parapet collar near top
        const collar = sdfRoundBox(lx, ly - (totalH - 0.42), lz, halfW * 1.0, 0.16, halfW * 1.0, 0.01);
        d = Math.min(d, collar);
        // 8 crisp square merlons (4 corners + 4 mid-edges) around recessed square top deck
        const merlonBaseY = totalH - 0.28;
        const mH = 0.16;
        const mW = halfW * 0.23;
        const edgeOff = halfW * 0.77;
        const merlonPts: Array<[number, number]> = [
          [-edgeOff, -edgeOff], [0, -edgeOff], [edgeOff, -edgeOff],
          [-edgeOff, 0],                        [edgeOff, 0],
          [-edgeOff, edgeOff],  [0, edgeOff],  [edgeOff, edgeOff],
        ];
        for (let i = 0; i < merlonPts.length; i++) {
          const [mx, mz] = merlonPts[i];
          const mBox = sdfRoundBox(lx - mx, ly - (merlonBaseY + mH), lz - mz, mW, mH, mW, 0.008);
          d = Math.min(d, mBox);
        }
        // Subtle recessed arched doorway impression on front face (+Z)
        const doorVoid = sdfArchVoid(lx, ly - 0.08, lz - halfW * 0.9, halfW * 0.34, height * 0.25, 0.24);
        d = Math.max(d, -doorVoid);
        return d;
      },
      false,
      { baseY, height: 0.32, upperK: 0 },
      material,
    );
  }

  /** 03. STRAIGHT WALL: razor-crisp tapered straight rampart with 5 evenly spaced square merlons! */
  public addWall(
    wx: number,
    baseY: number,
    wz: number,
    length = 2.85,
    thickness = 0.78,
    height = 1.44,
    rotY = 0,
    smoothK = 0.22,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(length * 0.5, thickness * 0.5) + 0.4;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    return this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.45,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.42,
      wz + halfSpan,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.2);
        const totalH = height + 0.2;
        const bodyH = totalH - 0.32;
        const yNorm = clamp(ly / Math.max(0.1, bodyH), 0, 1);
        // Sleek tapered wedge profile (wider solid base -> crisp top walk)
        const halfT = thickness * (0.58 - yNorm * 0.22);
        let d = sdfRoundBox(lx, ly - bodyH * 0.5, lz, length * 0.5, bodyH * 0.5, halfT, 0.01);
        // 5 crisp square merlons spanning edge-to-edge along the top of the wall
        const merlonCount = Math.max(3, Math.round(length / 0.56));
        const pitch = length / (merlonCount * 2 - 1);
        const mHalfX = pitch * 0.5;
        const mHalfZ = thickness * 0.36;
        const mHalfY = 0.17;
        for (let i = 0; i < merlonCount; i++) {
          const mx = -length * 0.5 + mHalfX + i * pitch * 2;
          const m = sdfRoundBox(lx - mx, ly - (bodyH + mHalfY - 0.02), lz, mHalfX, mHalfY, mHalfZ, 0.008);
          d = Math.min(d, m);
        }
        return d;
      },
      false,
      { baseY, height: 0.32, upperK: 0 },
      material,
    );
  }

  /** 05. ARCHED GATEWAY: twin tapered square crenellated towers flanking a real hollow vaulted arched bridge! */
  public addArchedGateway(
    wx: number,
    baseY: number,
    wz: number,
    width = 3.65,
    height = 2.08,
    depth = 1.02,
    rotY = 0,
    smoothK = 0.24,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(width * 0.5, depth * 0.5) + 0.55;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    const towerHalfW = Math.max(0.46, width * 0.145);
    const towerX = width * 0.5 - towerHalfW;
    const bridgeH = height * 0.8;

    const added = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.5,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.52,
      wz + halfSpan,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.2);
        const totalH = height + 0.2;
        const bTotalH = bridgeH + 0.2;
        let d = 1e6;

        // Twin flanking tapered square towers + flared collars + corner merlons
        for (const side of [-1, 1]) {
          const tx = side * towerX;
          const tBodyH = totalH - 0.28;
          const tNorm = clamp(ly / Math.max(0.1, tBodyH), 0, 1);
          const tw = towerHalfW * (1.14 - tNorm * 0.22);
          const td = depth * 0.52 * (1.12 - tNorm * 0.18);
          let tD = sdfRoundBox(lx - tx, ly - tBodyH * 0.5, lz, tw, tBodyH * 0.5, td, 0.01);
          const collar = sdfRoundBox(lx - tx, ly - (tBodyH - 0.08), lz, towerHalfW * 1.06, 0.12, depth * 0.52, 0.009);
          tD = Math.min(tD, collar);
          // 4 crisp corner merlons on each tower top
          for (const sx of [-1, 1]) {
            for (const sz of [-1, 1]) {
              const mx = tx + sx * towerHalfW * 0.62;
              const mz = sz * depth * 0.3;
              tD = Math.min(tD, sdfRoundBox(lx - mx, ly - (tBodyH + 0.14), lz - mz, towerHalfW * 0.28, 0.16, depth * 0.17, 0.008));
            }
          }
          d = Math.min(d, tD);
        }

        // Connecting center bridge span + 3 crisp merlons along the arch crown
        const bNorm = clamp(ly / Math.max(0.1, bTotalH), 0, 1);
        const bHalfT = depth * (0.44 - bNorm * 0.08);
        d = Math.min(d, sdfRoundBox(lx, ly - bTotalH * 0.5, lz, towerX + towerHalfW * 0.2, bTotalH * 0.5, bHalfT, 0.01));
        for (let m = -1; m <= 1; m++) {
          const mx = m * (towerX * 0.48);
          d = Math.min(d, sdfRoundBox(lx - mx, ly - (bTotalH + 0.14), lz, 0.2, 0.15, depth * 0.34, 0.008));
        }
        return d;
      },
      false,
      { baseY, height: 0.32, upperK: 0 },
      material,
    );

    // Carve real hollow vaulted walk-through archway straight through the center span!
    const archHalfW = Math.max(0.55, towerX - towerHalfW - 0.12);
    const archWallH = bridgeH * 0.36;
    const carved = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.25,
      wz - halfSpan,
      wx + halfSpan,
      baseY + bridgeH + 0.05,
      wz + halfSpan,
      0.008,
      'subtract',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.08);
        return sdfArchVoid(lx, ly, lz, archHalfW, archWallH, depth * 0.96);
      },
      false,
    );
    return added + carved;
  }

  /**
   * Final-pass hollow arch cutout: forcefully subtracts an exact tunnel void so
   * overlapping wall links or terrain deposits can never block a Gatehouse/Arch opening.
   * Under this field's SDF convention (solid < 0, air > 0), max(cur, -archHoleSdf)
   * matches `density = min(density, -archHoleSdf)` in positive-solid fields.
   */
  public carveArchHole(
    wx: number,
    baseY: number,
    wz: number,
    archHalfW: number,
    archWallH: number,
    halfDepth: number,
    rotY = 0,
  ): number {
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    const halfSpan = Math.hypot(archHalfW + 0.15, halfDepth + 0.15);
    const maxY = baseY + archWallH + archHalfW + 0.2;
    return this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.15,
      wz - halfSpan,
      wx + halfSpan,
      maxY,
      wz + halfSpan,
      0.004,
      'subtract',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.08);
        return sdfArchVoid(lx, ly, lz, archHalfW, archWallH, halfDepth);
      },
      false,
    );
  }

  /** Alias keeping backward compatibility with existing addArch callers & tests. */
  public addArch(
    wx: number,
    baseY: number,
    wz: number,
    width = 3.2,
    height = 2.0,
    depth = 1.05,
    rotY = 0,
    smoothK = 0.24,
  ): number {
    return this.addArchedGateway(wx, baseY, wz, width, height, depth, rotY, smoothK);
  }

  /** Graceful freestanding open sand arch (for `sand_arch` / Gapura Pasir). */
  public addSimpleArch(
    wx: number,
    baseY: number,
    wz: number,
    width = 2.5,
    height = 1.92,
    depth = 0.88,
    rotY = 0,
    smoothK = 0.22,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(width * 0.5, depth * 0.5) + 0.4;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    const added = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.45,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.35,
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
        const archOuter = sdfArchVoid(lx, ly, lz, width * 0.5, totalH * 0.46, depth * 0.5);
        return archOuter;
      },
      false,
      { baseY, height: 0.32, upperK: 0.015 },
      material,
    );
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
        return sdfArchVoid(lx, y - (baseY - 0.06), lz, width * 0.3, height * 0.44, depth * 0.9);
      },
      false,
    );
    return added + carved;
  }

  /** Crisp sculpted sand dome pavilion with hollow arched entrance doorway. */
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

  /** 04. STEPPED PYRAMID: crisp 4-tier stepped square sand pyramid fused smoothly at beach floor! */
  public addPyramid(wx: number, baseY: number, wz: number, halfW = 1.38, height = 1.72, smoothK = 0.24, rotY = 0): number {
    const pad = halfW * 1.45 + 0.42;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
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
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.18);
        const totalH = height + 0.18;
        let d = 1e6;
        const steps = 4;
        for (let s = 0; s < steps; s++) {
          const y0 = (s / steps) * totalH;
          const stepH = totalH / steps;
          const w = halfW * (1 - s * 0.22);
          const tier = sdfRoundBox(lx, ly - (y0 + stepH * 0.5), lz, w, stepH * 0.5 + 0.012, w, 0.008);
          d = Math.min(d, tier);
        }
        return d;
      },
      false,
      { baseY, height: 0.28, upperK: 0 },
    );
  }

  /** 06. CONE SPIRE: smooth tapered solid sand cone spire fused cleanly at the beach floor! */
  public addConeSpire(
    wx: number,
    baseY: number,
    wz: number,
    radius = 0.96,
    height = 2.05,
    smoothK = 0.22,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const pad = radius + 0.42;
    return this.applyShapeCSG(
      wx - pad,
      baseY - 0.42,
      wz - pad,
      wx + pad,
      baseY + height + 0.35,
      wz + pad,
      smoothK,
      'union',
      (x, y, z) => sdfCone(x - wx, y - (baseY - 0.18), z - wz, radius * 1.06, height + 0.18, 0.016),
      false,
      { baseY, height: 0.3, upperK: 0 },
      material,
    );
  }

  /** Vaulted sand castle bridge with hollow pass-through arch & crenellated side parapets. */
  public addBridge(
    wx: number,
    baseY: number,
    wz: number,
    length = 2.95,
    width = 1.38,
    height = 1.48,
    rotY = 0,
    smoothK = 0.2,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(length * 0.5, width * 0.5) + 0.42;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    const added = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.45,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.4,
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
        let d = sdfRoundBox(lx, ly - (totalH * 0.42), lz, length * 0.5, totalH * 0.42, width * 0.5, 0.01);
        // Side parapet rails & merlons along both bridge edges
        for (const side of [-1, 1]) {
          const pz = side * (width * 0.4);
          d = Math.min(d, sdfRoundBox(lx, ly - (totalH * 0.88), lz - pz, length * 0.48, 0.14, 0.14, 0.008));
          for (let i = -2; i <= 2; i++) {
            const mx = i * (length * 0.19);
            d = Math.min(d, sdfRoundBox(lx - mx, ly - (totalH + 0.06), lz - pz, 0.17, 0.14, 0.14, 0.008));
          }
        }
        return d;
      },
      false,
      { baseY, height: 0.28, upperK: 0 },
      material,
    );
    const carved = this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.2,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height * 0.85,
      wz + halfSpan,
      0.008,
      'subtract',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        return sdfArchVoid(lx, y - (baseY - 0.06), lz, length * 0.24, height * 0.22, width * 0.9);
      },
      false,
    );
    return added + carved;
  }

  /** Stepped sand staircase rising between two low battered side cheek walls. */
  public addStairs(
    wx: number,
    baseY: number,
    wz: number,
    width = 1.65,
    length = 2.05,
    height = 1.38,
    rotY = 0,
    smoothK = 0.2,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const halfSpan = Math.hypot(width * 0.5, length * 0.5) + 0.42;
    const ca = Math.cos(-rotY);
    const sa = Math.sin(-rotY);
    return this.applyShapeCSG(
      wx - halfSpan,
      baseY - 0.42,
      wz - halfSpan,
      wx + halfSpan,
      baseY + height + 0.36,
      wz + halfSpan,
      smoothK,
      'union',
      (x, y, z) => {
        const dx = x - wx;
        const dz = z - wz;
        const lx = dx * ca - dz * sa;
        const lz = dx * sa + dz * ca;
        const ly = y - (baseY - 0.16);
        const totalH = height + 0.16;
        let d = 1e6;
        const steps = 6;
        const stepLen = length / steps;
        for (let s = 0; s < steps; s++) {
          const sh = ((s + 1) / steps) * totalH;
          const sz = length * 0.5 - (s + 0.5) * stepLen;
          const stepBox = sdfRoundBox(lx, ly - sh * 0.5, lz - sz, width * 0.42, sh * 0.5, stepLen * 0.56, 0.008);
          d = Math.min(d, stepBox);
        }
        // Sloped side cheek walls framing the steps
        const tZ = clamp((length * 0.5 - lz) / Math.max(0.1, length), 0, 1);
        const railH = 0.36 + tZ * (totalH - 0.12);
        for (const side of [-1, 1]) {
          const rail = sdfRoundBox(lx - side * (width * 0.46), ly - railH * 0.5, lz, 0.14, railH * 0.5, length * 0.52, 0.009);
          d = Math.min(d, rail);
        }
        return d;
      },
      false,
      { baseY, height: 0.28, upperK: 0 },
      material,
    );
  }

  /** Grand 4-tower European sandcastle fort with arched front gateway, crenellated curtain walls & central spire keep. */
  public addFort(
    wx: number,
    baseY: number,
    wz: number,
    rotY = 0,
    scale = 1.0,
    material: VoxelMaterial = VoxelMaterial.WetSand,
  ): number {
    const ca = Math.cos(rotY);
    const sa = Math.sin(rotY);
    const toW = (lx: number, lz: number): [number, number] => [
      wx + (lx * ca + lz * sa) * scale,
      wz + (-lx * sa + lz * ca) * scale,
    ];
    let total = 0;
    const hw = 1.55;
    const [gx, gz] = toW(0, hw);
    total += this.addArchedGateway(gx, baseY, gz, 3.1 * scale, 1.85 * scale, 0.88 * scale, rotY, 0.22, material);
    const [bx, bz] = toW(0, -hw);
    total += this.addWall(bx, baseY, bz, 2.75 * scale, 0.68 * scale, 1.48 * scale, rotY, 0.22, material);
    const [lx, lz] = toW(-hw, 0);
    total += this.addWall(lx, baseY, lz, 2.75 * scale, 0.68 * scale, 1.48 * scale, rotY + Math.PI * 0.5, 0.22, material);
    const [rx, rz] = toW(hw, 0);
    total += this.addWall(rx, baseY, rz, 2.75 * scale, 0.68 * scale, 1.48 * scale, rotY + Math.PI * 0.5, 0.22, material);
    const corners: Array<[number, number]> = [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]];
    for (const [cx, cz] of corners) {
      const [px, pz] = toW(cx, cz);
      total += this.addSquareTower(px, baseY, pz, 0.58 * scale, 2.05 * scale, rotY, 0.22, material);
    }
    total += this.addTower(wx, baseY, wz, 0.78 * scale, 2.45 * scale, 0.24, true, material, rotY);
    return total;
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
            // Mass conservation: drop sand straight down if open, and spill laterally
            // into open 4-neighbor diagonal-down cells to form realistic conical mounds.
            if (dropAmt > 0 && iy > 1) {
              const srcMat = this.materialType[i];
              const budget = dropAmt * 0.45;
              const openDiag = this.diagBuf;
              let diagCount = 0;
              const d0 = this.idx(ix - 1, iy - 1, iz);
              const d1 = this.idx(ix + 1, iy - 1, iz);
              const d2 = this.idx(ix, iy - 1, iz - 1);
              const d3 = this.idx(ix, iy - 1, iz + 1);
              if (this.sdf[d0] >= 0) openDiag[diagCount++] = d0;
              if (this.sdf[d1] >= 0) openDiag[diagCount++] = d1;
              if (this.sdf[d2] >= 0) openDiag[diagCount++] = d2;
              if (this.sdf[d3] >= 0) openDiag[diagCount++] = d3;

              if (below >= 0) {
                const belowIdx = this.idx(ix, iy - 1, iz);
                const straightShare = diagCount > 0 ? budget * 0.62 : budget;
                this.sdf[belowIdx] = clamp(below - straightShare, -1.5, 1.5);
                this.materialType[belowIdx] = srcMat;
                if (!this.edited[belowIdx]) {
                  this.edited[belowIdx] = 1;
                  this.editedVoxelCount++;
                }
                if (diagCount > 0) {
                  const perDiag = (budget - straightShare) / diagCount;
                  for (let dc = 0; dc < diagCount; dc++) {
                    const di = openDiag[dc];
                    this.sdf[di] = clamp(this.sdf[di] - perDiag, -1.5, 1.5);
                    this.materialType[di] = srcMat;
                    if (!this.edited[di]) {
                      this.edited[di] = 1;
                      this.editedVoxelCount++;
                    }
                  }
                }
              } else if (diagCount > 0) {
                const perDiag = budget / diagCount;
                for (let dc = 0; dc < diagCount; dc++) {
                  const di = openDiag[dc];
                  this.sdf[di] = clamp(this.sdf[di] - perDiag, -1.5, 1.5);
                  this.materialType[di] = srcMat;
                  if (!this.edited[di]) {
                    this.edited[di] = 1;
                    this.editedVoxelCount++;
                  }
                }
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
        this.updateHeightBounds(
          Math.max(1, ix0 - 1),
          Math.max(1, iz0 - 1),
          Math.min(this.nx - 2, ix1 + 1),
          Math.min(this.nz - 2, iz1 + 1),
        );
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
    opts?: {
      conserveMass?: boolean;
      driftX?: number;
      driftZ?: number;
      onOverflowDeposit?: (wx: number, wz: number, mass: number) => void;
    },
  ): {
    eroded: number;
    deposited: number;
    overflowMass: number;
    hitPositions: Array<[number, number, number]>;
    hitMaterials: VoxelMaterial[];
  } {
    const hitPositions: Array<[number, number, number]> = [];
    const hitMaterials: VoxelMaterial[] = [];
    if (this.editedChunks.size === 0 || rate <= 0) {
      return { eroded: 0, deposited: 0, overflowMass: 0, hitPositions, hitMaterials };
    }
    const conserveMass = Boolean(opts?.conserveMass);
    const driftX = opts?.driftX ?? 0;
    const driftZ = opts?.driftZ ?? 0;
    const driftLen = Math.hypot(driftX, driftZ);
    const dirX = driftLen > 0.01 ? driftX / driftLen : 0;
    const dirZ = driftLen > 0.01 ? driftZ / driftLen : 1;
    let eroded = 0;
    let deposited = 0;
    let overflowMass = 0;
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
            const removed = Math.max(0, nextVal - cur);
            this.sdf[i] = nextVal;
            if (nextVal >= 0) flippedToAir = true;
            this.markVoxelWithBorders(ix, iy, iz, true);
            chunkTouched = true;
            eroded++;

            // Mass conservation: sweep removed sand downward & along wave/backwash direction to pile nearby!
            if (conserveMass && removed > 0.0005) {
              const stepIx = Math.round(dirX * 1.4 + (hash3(ix + 7, iy, iz) - 0.5) * 0.9);
              const stepIz = Math.round(dirZ * 1.4 + (hash3(ix, iy + 5, iz + 3) - 0.5) * 0.9);
              const dShare = removed * 0.92;
              const tx = ix + stepIx;
              const tz = iz + stepIz;
              const ty = Math.max(1, iy - 1);
              let placedLocally = false;
              if (tx >= 1 && tx <= this.nx - 2 && tz >= 1 && tz <= this.nz - 2 && ty >= 1 && ty <= this.ny - 2) {
                const ti = this.idx(tx, ty, tz);
                if (this.sdf[ti] > -this.voxelSize * 1.15) {
                  this.sdf[ti] = clamp(this.sdf[ti] - dShare, -1.5, 1.5);
                  this.markVoxelWithBorders(tx, ty, tz, true);
                  this.updateHeightColumn(tx, tz);
                  deposited++;
                  placedLocally = true;
                }
              }
              if (!placedLocally) {
                // Overflow onto parent beach terrain / down-current wake so total sand volume never vanishes
                const dropX = wx + dirX * (0.45 + hash3(ix + 3, iy, iz) * 0.55);
                const dropZ = wz + dirZ * (0.45 + hash3(ix, iy, iz + 11) * 0.55);
                overflowMass += dShare;
                opts?.onOverflowDeposit?.(dropX, dropZ, dShare);
              }
            }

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
    return { eroded, deposited, overflowMass, hitPositions, hitMaterials };
  }

  /**
   * Real Top-Surface Rain Melting & Smoothing Erosion:
   * Samples exposed upper surface voxels (solid with air directly above) across active edited chunks,
   * lowers density gently & blends lightly toward neighbors so battlements soften & melt realistically!
   * When `opts.conserveMass` is enabled, melted crest sand slumps downward and flares outward at the
   * base skirt into a smooth rounded conical mound (preserving sand volume instead of vanishing!).
   */
  public erodeRainSurface(
    intensity: number,
    sampleBudget = 90,
    opts?: {
      conserveMass?: boolean;
      centerX?: number;
      centerZ?: number;
      onOverflowDeposit?: (wx: number, wz: number, mass: number) => void;
    },
  ): number {
    if (this.editedChunks.size === 0 || intensity <= 0.05) return 0;
    const conserveMass = Boolean(opts?.conserveMass);
    let eroded = 0;
    const chunks = this.rainChunkScratch;
    chunks.length = 0;
    this.editedChunks.forEach((k) => chunks.push(k));
    const dirtyCols = this.rainDirtyCols;
    dirtyCols.clear();
    const strideY = this.nx;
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
        this.sdf[i - this.nx * this.ny] +
        this.sdf[i + this.nx * this.ny]
      ) / 6;
      const melted = cur + rate * rainRes * (0.75 + 0.5 * Math.random());
      // Gentle smoothing rounds sharp corners proportionally to material rain vulnerability!
      const baseSmoothW = mat === VoxelMaterial.WetSand ? 0.16 : 0.12;
      const smoothW = baseSmoothW * Math.min(1, rainRes);
      const nextVal = clamp(melted * (1 - smoothW) + avgN * smoothW, -1.5, 1.5);
      const removed = Math.max(0, nextVal - cur);
      this.sdf[i] = nextVal;
      dirtyCols.add(iz * this.nx + ix);
      this.markVoxelWithBorders(ix, iy, iz, true);
      if (nextVal >= 0) this.needsSupportCheck = true;

      // Mass-conserving slump: flare melted crest sand outward down the slope into a wide conical apron!
      if (conserveMass && removed > 0.0004) {
        const wx = this.worldX(ix);
        const wz = this.worldZ(iz);
        let outX = 0;
        let outZ = 0;
        if (opts?.centerX !== undefined && opts?.centerZ !== undefined) {
          outX = wx - opts.centerX;
          outZ = wz - opts.centerZ;
        }
        const outLen = Math.hypot(outX, outZ);
        let dx: number;
        let dz: number;
        if (outLen > 0.04) {
          const jitter = (Math.random() - 0.5) * 0.9;
          const c = Math.cos(jitter);
          const sn = Math.sin(jitter);
          const ux = outX / outLen;
          const uz = outZ / outLen;
          dx = Math.round(ux * c - uz * sn);
          dz = Math.round(ux * sn + uz * c);
        } else {
          const a = Math.random() * Math.PI * 2;
          dx = Math.round(Math.cos(a));
          dz = Math.round(Math.sin(a));
        }
        if (dx === 0 && dz === 0) dx = Math.random() < 0.5 ? 1 : -1;

        const share = removed * 0.95;
        let depositedLocal = false;
        const heightAboveBase = Math.max(1, iy - Math.ceil((floorY - this.minY) / this.voxelSize));
        // Higher crests slide further down the slope toward the outer base skirt (conical repose angle!)
        const minStep = heightAboveBase >= 3 ? 2 : 1;
        for (let step = minStep; step <= 6; step++) {
          const tx = ix + dx * step;
          const tz = iz + dz * step;
          if (tx < 1 || tx > this.nx - 2 || tz < 1 || tz > this.nz - 2) break;
          const colFloorY = this.getFloorAtGrid(tx, tz);
          const baseIy = clamp(Math.ceil((colFloorY + 0.04 - this.minY) / this.voxelSize), 1, this.ny - 2);
          // Search downward from just below current voxel to find the exposed slope/apron surface
          for (let ty = Math.max(baseIy, Math.min(iy - 1, this.ny - 2)); ty >= baseIy; ty--) {
            const ti = this.idx(tx, ty, tz);
            if (this.sdf[ti] >= 0) {
              const belowSolid = ty === baseIy || this.sdf[this.idx(tx, ty - 1, tz)] < 0;
              if (belowSolid) {
                this.sdf[ti] = clamp(this.sdf[ti] - share, -1.5, 1.5);
                this.markVoxelWithBorders(tx, ty, tz, true);
                dirtyCols.add(tz * this.nx + tx);
                depositedLocal = true;
                break;
              }
            }
          }
          if (depositedLocal) break;
        }
        if (!depositedLocal) {
          const dropX = wx + dx * this.voxelSize * 2.5;
          const dropZ = wz + dz * this.voxelSize * 2.5;
          opts?.onOverflowDeposit?.(dropX, dropZ, share);
        }
      }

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
    const sharpCellFlags: number[] = [];
    const vIdx = (lx: number, ly: number, lz: number) => (lz * spanY + ly) * spanX + lx;

    const posArr: number[] = [];
    const nrmArr: number[] = [];
    const idxArr: number[] = [];
    const cv = this.cornerVals;
    const vs = this.voxelSize;
    const flatEps = Math.min(0.022, vs * 0.12);
    const skirtTuck = Math.min(0.02, vs * 0.12);
    const gradEps = vs * 0.32;
    const isFull = this.fullTerrain;
    const isSharpArch = this.sharpArchitectural;
    const qPts = this.qefPts;
    const qNrms = this.qefNrms;

    // Build a Sharp-Feature Dual Contouring (Hermite QEF) dual vertex for cell (lx, ly, lz)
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

      // Gather Hermite edge-crossing points & exact local SDF normals along all sign-changing cube edges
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
        const px = ax + (bx - ax) * t;
        const py = ay + (by - ay) * t;
        const pz = az + (bz - az) * t;
        const pwx = this.minX + (ix + px) * vs;
        const pwy = this.minY + (iy + py) * vs;
        const pwz = this.minZ + (iz + pz) * vs;
        const [hnx, hny, hnz] = this.sampleGradient(pwx, pwy, pwz, gradEps);
        const o = edgeHits * 3;
        qPts[o] = px;
        qPts[o + 1] = py;
        qPts[o + 2] = pz;
        qNrms[o] = hnx;
        qNrms[o + 1] = hny;
        qNrms[o + 2] = hnz;
        avgX += px;
        avgY += py;
        avgZ += pz;
        edgeHits++;
      }
      if (edgeHits === 0) return -1;
      const inv = 1 / edgeHits;
      const massX = avgX * inv;
      const massY = avgY * inv;
      const massZ = avgZ * inv;

      // Measure normal divergence across crossings to detect sharp 90° edges/corners/steps
      let minDot = 1.0;
      for (let i = 0; i < edgeHits; i++) {
        const oi = i * 3;
        for (let j = i + 1; j < edgeHits; j++) {
          const oj = j * 3;
          const d = qNrms[oi] * qNrms[oj] + qNrms[oi + 1] * qNrms[oj + 1] + qNrms[oi + 2] * qNrms[oj + 2];
          if (d < minDot) minDot = d;
        }
      }
      const isSharp = minDot < 0.9;
      let localX = massX;
      let localY = massY;
      let localZ = massZ;
      if (isSharp || isSharpArch) {
        [localX, localY, localZ] = solveCellQEF(
          qPts,
          qNrms,
          edgeHits,
          massX,
          massY,
          massZ,
          isSharpArch ? 0.02 : 0.045,
        );
      }

      let wx = this.minX + (ix + localX) * vs;
      const wy = this.minY + (iy + localY) * vs;
      let wz = this.minZ + (iz + localZ) * vs;

      // Lock perimeter vertices flush to diorama cutaway bounds in fullTerrain mode
      let atClipEdge = false;
      if (isFull) {
        if (wx <= this.clipMinX) { wx = this.clipMinX; atClipEdge = true; }
        else if (wx >= this.clipMaxX) { wx = this.clipMaxX; atClipEdge = true; }
        if (wz <= this.clipMinZ) { wz = this.clipMinZ; atClipEdge = true; }
        else if (wz >= this.clipMaxZ) { wz = this.clipMaxZ; atClipEdge = true; }
      }

      // Interpolated trilinear SDF gradient at exact vertex world position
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
      sharpCellFlags.push(isSharp ? 1 : 0);
      smoothLockFlags.push(isChunkBorder || isSharp ? 1 : isFeatherRing ? 2 : 0);
      vertLookup[lookupIdx] = outVert;
      return outVert;
    };

    // Pass 1: place one Dual Contouring vertex inside every relevant sign-changing voxel cell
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

    // Sharp-feature-locked Taubin smoothing: smooths ONLY organic low-curvature terrain,
    // leaving 90° corners, merlons, stairs, arches & architectural edges 100% crisp!
    const vertCount = posArr.length / 3;
    if (isFull && !isSharpArch && vertCount > 0 && idxArr.length > 0) {
      // Also feather-lock immediate neighbors of sharp architectural vertices
      for (let t = 0; t < idxArr.length; t += 3) {
        const a = idxArr[t];
        const b = idxArr[t + 1];
        const c = idxArr[t + 2];
        if (sharpCellFlags[a] || sharpCellFlags[b] || sharpCellFlags[c]) {
          if (smoothLockFlags[a] === 0) smoothLockFlags[a] = 2;
          if (smoothLockFlags[b] === 0) smoothLockFlags[b] = 2;
          if (smoothLockFlags[c] === 0) smoothLockFlags[c] = 2;
        }
      }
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
          const w = lock === 2 ? weight * 0.35 : weight;
          const invC = 1 / c;
          const o = v * 3;
          posArr[o] += (sumBuf[o] * invC - posArr[o]) * w;
          posArr[o + 1] += (sumBuf[o + 1] * invC - posArr[o + 1]) * w;
          posArr[o + 2] += (sumBuf[o + 2] * invC - posArr[o + 2]) * w;
        }
      };

      // Gentle Taubin cycles ONLY for organic beach sand (sharp edges are locked above!)
      runLaplacianStep(0.32);
      runLaplacianStep(-0.33);
      runLaplacianStep(0.24);
      runLaplacianStep(-0.25);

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

    // Apply crease-preserving Split Hard Normals so 90° edges catch razor-sharp shadow creases
    // while curved surfaces (cylinders, cones, vaults, beach slopes) remain silky smooth!
    const finalMesh =
      !this.disableSplitNormals && idxArr.length > 0
        ? applySplitHardNormals(posArr, nrmArr, idxArr, this.creaseCos)
        : {
            positions: new Float32Array(posArr),
            normals: new Float32Array(nrmArr),
            indices: new Uint32Array(idxArr),
          };

    return {
      key: chunkKey,
      cx,
      cy,
      cz,
      positions: finalMesh.positions,
      normals: finalMesh.normals,
      indices: finalMesh.indices,
      triangleCount: finalMesh.indices.length / 3,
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

export interface FineCastleMergedMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  triangleCount: number;
}

/** Compute tight world-space bounds and optimal high-resolution voxel size for a sandcastle mold. */
function computeFineCastleBounds(recipe: FineCastleRecipe): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  voxelSize: number;
} {
  const s = clamp(recipe.scale, 0.55, 1.8);
  const lenScale = clamp(recipe.lengthScale ?? 1, 0.65, 3.2);
  const heightScale = clamp(recipe.heightScale ?? 1, 0.65, 2.2);
  const hMult = (1 + (Math.max(1, recipe.stackLevel) - 1) * 0.42) * heightScale;
  const resScale = clamp(s, 0.78, 1.35);

  if (recipe.kind === 'smart_wall' && recipe.splinePoints && recipe.splinePoints.length >= 2) {
    const wt = recipe.wallThickness ?? 0.72 * s;
    const wh = (recipe.wallHeight ?? 1.38 * s) * heightScale;
    const b = samplePathWorldBounds(recipe.splinePoints, wt, wh);
    const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ, 2.5);
    const voxelSize = clamp(span / 48, 0.072, 0.14);
    const pad = voxelSize * 2.5;
    return {
      minX: b.minX - pad,
      maxX: b.maxX + pad,
      minY: b.minY - pad * 0.4,
      maxY: b.maxY + pad,
      minZ: b.minZ - pad,
      maxZ: b.maxZ + pad,
      voxelSize,
    };
  }

  let lx = 1.65 * s;
  let lz = 1.65 * s;
  let height = 2.6 * s * hMult;
  let voxelSize = 0.068 * resScale;

  switch (recipe.kind) {
    case 'tower':
      lx = 1.5 * s;
      lz = 1.5 * s;
      height = 2.65 * s * hMult;
      voxelSize = 0.066 * resScale;
      break;
    case 'square_tower':
      lx = 1.55 * s;
      lz = 1.55 * s;
      height = 2.65 * s * hMult;
      voxelSize = 0.066 * resScale;
      break;
    case 'cone_spire':
      lx = 1.48 * s;
      lz = 1.48 * s;
      height = 2.55 * s * hMult;
      voxelSize = 0.066 * resScale;
      break;
    case 'wall':
      lx = 1.98 * s * lenScale;
      lz = 0.95 * s;
      height = 2.02 * s * hMult;
      voxelSize = clamp(0.068 * resScale * (lenScale > 1.8 ? 1.2 : 1.0), 0.066, 0.11);
      break;
    case 'castle_gate':
      lx = 2.38 * s * lenScale;
      lz = 1.05 * s;
      height = 2.7 * s * hMult;
      voxelSize = 0.074 * resScale;
      break;
    case 'castle_bridge':
      lx = 2.02 * s * lenScale;
      lz = 1.18 * s;
      height = 2.08 * s * heightScale;
      voxelSize = 0.074 * resScale;
      break;
    case 'castle_fort':
      lx = 2.65 * s;
      lz = 2.65 * s;
      height = 3.85 * s * heightScale;
      voxelSize = 0.11 * resScale;
      break;
    case 'sand_dome':
      lx = 1.62 * s;
      lz = 1.62 * s;
      height = 1.75 * s * heightScale;
      voxelSize = 0.068 * resScale;
      break;
    case 'sand_pyramid':
      lx = 1.98 * s;
      lz = 1.98 * s;
      height = 2.28 * s * heightScale;
      voxelSize = 0.072 * resScale;
      break;
    case 'sand_arch':
      lx = 1.78 * s * lenScale;
      lz = 0.95 * s;
      height = 2.42 * s * heightScale;
      voxelSize = 0.072 * resScale;
      break;
    case 'sand_stairs':
      lx = 1.38 * s;
      lz = 1.56 * s * lenScale;
      height = 1.92 * s * heightScale;
      voxelSize = 0.07 * resScale;
      break;
    case 'bucket':
      lx = 1.05 * s;
      lz = 1.05 * s;
      height = 1.35 * s * heightScale;
      voxelSize = 0.056 * resScale;
      break;
    case 'smart_wall':
      lx = 1.98 * s;
      lz = 0.95 * s;
      height = 2.02 * s * hMult;
      voxelSize = 0.08 * resScale;
      break;
  }

  // Rotate tight horizontal footprint so angled walls/gates never clip at grid boundary
  const c = Math.abs(Math.cos(recipe.rotY));
  const sn = Math.abs(Math.sin(recipe.rotY));
  const pad = voxelSize * 3;
  const halfX = lx * c + lz * sn + pad;
  const halfZ = lx * sn + lz * c + pad;
  return {
    minX: recipe.wx - halfX,
    maxX: recipe.wx + halfX,
    minY: recipe.baseY - 0.36,
    maxY: recipe.baseY + height + pad,
    minZ: recipe.wz - halfZ,
    maxZ: recipe.wz + halfZ,
    voxelSize,
  };
}

export interface ArchHoleSpec {
  wx: number;
  baseY: number;
  wz: number;
  archHalfW: number;
  archWallH: number;
  halfDepth: number;
  rotY: number;
}

/**
 * Returns the exact hollow arch void geometry for `castle_gate` or `sand_arch` recipes
 * so a post-wall-link carving pass can guarantee openings are never blocked.
 */
export function getGatehouseArchHoleSpec(recipe: FineCastleRecipe): ArchHoleSpec | null {
  const s = clamp(recipe.scale, 0.55, 1.8);
  const lenScale = clamp(recipe.lengthScale ?? 1, 0.65, 3.2);
  const heightScale = clamp(recipe.heightScale ?? 1, 0.65, 2.2);
  const hMult = (1 + (Math.max(1, recipe.stackLevel) - 1) * 0.42) * heightScale;
  if (recipe.kind === 'castle_gate') {
    const width = 3.55 * s * lenScale;
    const height = 2.08 * s * hMult;
    const depth = 1.02 * s;
    const towerHalfW = Math.max(0.46, width * 0.145);
    const towerX = width * 0.5 - towerHalfW;
    const bridgeH = height * 0.8;
    return {
      wx: recipe.wx,
      baseY: recipe.baseY,
      wz: recipe.wz,
      archHalfW: Math.max(0.55, towerX - towerHalfW - 0.1),
      archWallH: bridgeH * 0.36,
      halfDepth: depth * 1.15,
      rotY: recipe.rotY,
    };
  }
  if (recipe.kind === 'sand_arch') {
    const width = 2.5 * s * lenScale;
    const height = 1.92 * s * heightScale;
    const depth = 0.88 * s;
    return {
      wx: recipe.wx,
      baseY: recipe.baseY,
      wz: recipe.wz,
      archHalfW: width * 0.32,
      archWallH: height * 0.44,
      halfDepth: depth * 1.15,
      rotY: recipe.rotY,
    };
  }
  return null;
}

/**
 * Adaptive high-resolution local Dual Contouring voxel volume for ONE sandcastle structure.
 * Achieves ~4x finer voxel density per axis (~64x volume sharpness) than the beach terrain grid
 * while keeping total RAM tiny and allowing real shovel carving, wave erosion, and rain melting!
 */
export class FineCastleStamp {
  public readonly recipe: FineCastleRecipe;
  public readonly field: VoxelSandField;
  public readonly minX: number;
  public readonly maxX: number;
  public readonly minY: number;
  public readonly maxY: number;
  public readonly minZ: number;
  public readonly maxZ: number;
  private dirty = true;
  private lastTriCount = 0;

  constructor(recipe: FineCastleRecipe) {
    this.recipe = {
      ...recipe,
      ...(recipe.splinePoints
        ? { splinePoints: recipe.splinePoints.map((p) => ({ ...p, pos: { ...p.pos } })) }
        : {}),
    };
    const b = computeFineCastleBounds(this.recipe);
    this.minX = b.minX;
    this.maxX = b.maxX;
    this.minY = b.minY;
    this.maxY = b.maxY;
    this.minZ = b.minZ;
    this.maxZ = b.maxZ;
    const minSplineY =
      this.recipe.kind === 'smart_wall' && this.recipe.splinePoints && this.recipe.splinePoints.length > 0
        ? Math.min(...this.recipe.splinePoints.map((p) => p.pos.y))
        : recipe.baseY;

    this.field = new VoxelSandField(
      {
        minX: this.minX,
        maxX: this.maxX,
        minY: this.minY,
        maxY: this.maxY,
        minZ: this.minZ,
        maxZ: this.maxZ,
        voxelSize: b.voxelSize,
        chunkSize: 20,
        fullTerrain: false,
        sharpArchitectural: true,
        creaseAngleDeg: 34,
        floorMinY: minSplineY - 0.28,
      },
      // Sit floor baseline just below the stamp base so the flat empty patch is skipped (zero Z-fighting)
      () => minSplineY - 0.06,
    );

    this.stampShape();
  }

  private stampShape(): void {
    const r = this.recipe;
    const s = clamp(r.scale, 0.55, 1.8);
    const lenScale = clamp(r.lengthScale ?? 1, 0.65, 3.2);
    const heightScale = clamp(r.heightScale ?? 1, 0.65, 2.2);
    const hMult = (1 + (Math.max(1, r.stackLevel) - 1) * 0.42) * heightScale;
    const f = this.field;
    const baseY = r.baseY;
    const k = 0.09; // tight crisp base fillet so the castle meets the beach naturally without melting edges

    switch (r.kind) {
      case 'tower':
        f.addTower(r.wx, baseY, r.wz, 0.88 * s, 2.08 * s * hMult, k, false, VoxelMaterial.WetSand, r.rotY);
        break;
      case 'square_tower':
        f.addSquareTower(r.wx, baseY, r.wz, 0.86 * s, 2.05 * s * hMult, r.rotY, k);
        break;
      case 'cone_spire':
        f.addConeSpire(r.wx, baseY, r.wz, 0.96 * s, 2.05 * s * hMult, k);
        break;
      case 'wall':
        f.addWall(r.wx, baseY, r.wz, 2.85 * s * lenScale, 0.78 * s, 1.44 * s * hMult, r.rotY, k);
        break;
      case 'smart_wall':
        if (r.splinePoints && r.splinePoints.length >= 2) {
          f.addSmartWallSpline(
            r.splinePoints,
            r.wallThickness ?? 0.72 * s,
            (r.wallHeight ?? 1.38 * s) * heightScale,
            k,
            VoxelMaterial.WetSand,
            r.crenellated !== false,
          );
        } else {
          f.addWall(r.wx, baseY, r.wz, 2.85 * s * lenScale, 0.78 * s, 1.44 * s * hMult, r.rotY, k);
        }
        break;
      case 'castle_gate':
        f.addArchedGateway(r.wx, baseY, r.wz, 3.55 * s * lenScale, 2.08 * s * hMult, 1.02 * s, r.rotY, k);
        break;
      case 'castle_bridge':
        f.addBridge(r.wx, baseY, r.wz, 2.95 * s * lenScale, 1.38 * s * heightScale, 1.48 * s, r.rotY, k);
        break;
      case 'castle_fort':
        f.addFort(r.wx, baseY, r.wz, r.rotY, s);
        break;
      case 'sand_dome':
        f.addDome(r.wx, baseY, r.wz, 1.15 * s, k);
        break;
      case 'sand_pyramid':
        f.addPyramid(r.wx, baseY, r.wz, 1.38 * s, 1.72 * s * heightScale, k, r.rotY);
        break;
      case 'sand_arch':
        f.addSimpleArch(r.wx, baseY, r.wz, 2.5 * s * lenScale, 1.92 * s * heightScale, 0.88 * s, r.rotY, k);
        break;
      case 'sand_stairs':
        f.addStairs(r.wx, baseY, r.wz, 1.65 * s, 2.05 * s * lenScale, 1.38 * s * heightScale, r.rotY, k);
        break;
      case 'bucket':
        f.addBucketMold(r.wx, baseY, r.wz, 0.62 * s, 0.92 * s * heightScale, k * 0.8);
        break;
    }
    this.dirty = true;
  }

  public isDirty(): boolean {
    return this.dirty || this.field.hasDirtyChunks();
  }

  public hasSolidSand(): boolean {
    return this.field.hasAnyEdits() && this.lastTriCount > 0;
  }

  public intersectsSphere(wx: number, wy: number, wz: number, r: number): boolean {
    const cx = clamp(wx, this.minX, this.maxX);
    const cy = clamp(wy, this.minY, this.maxY);
    const cz = clamp(wz, this.minZ, this.maxZ);
    const dx = wx - cx;
    const dy = wy - cy;
    const dz = wz - cz;
    return dx * dx + dy * dy + dz * dz <= r * r;
  }

  public intersectsXZ(wx: number, wz: number, r = 0): boolean {
    return (
      wx >= this.minX - r &&
      wx <= this.maxX + r &&
      wz >= this.minZ - r &&
      wz <= this.maxZ + r
    );
  }

  public scoop(wx: number, wy: number, wz: number, radius: number, smoothK = 0.03): number {
    if (!this.intersectsSphere(wx, wy, wz, radius + 0.15)) return 0;
    const changed = this.field.scoop(wx, wy, wz, radius, smoothK);
    if (changed > 0) this.dirty = true;
    return changed;
  }

  public scoopSoft(wx: number, wy: number, wz: number, radius: number, strength = 0.36): number {
    if (!this.intersectsSphere(wx, wy, wz, radius + 0.15)) return 0;
    const changed = this.field.scoopSoft(wx, wy, wz, radius, strength);
    if (changed > 0) this.dirty = true;
    return changed;
  }

  public depositSoft(wx: number, wy: number, wz: number, radius: number, strength = 0.34): number {
    if (!this.intersectsSphere(wx, wy, wz, radius + 0.15)) return 0;
    const changed = this.field.depositSoft(wx, wy, wz, radius, strength, true);
    if (changed > 0) this.dirty = true;
    return changed;
  }

  public erodeRainSurface(
    rainIntensity: number,
    budget = 40,
    opts?: {
      conserveMass?: boolean;
      onOverflowDeposit?: (wx: number, wz: number, mass: number) => void;
    },
  ): number {
    const changed = this.field.erodeRainSurface(rainIntensity, budget, {
      conserveMass: opts?.conserveMass ?? true,
      centerX: this.recipe.wx,
      centerZ: this.recipe.wz,
      onOverflowDeposit: opts?.onOverflowDeposit,
    });
    if (changed > 0) this.dirty = true;
    return changed;
  }

  public erodeSubmerged(
    waterHeightAt: (x: number, z: number) => number,
    rate: number,
    budget = 48,
    opts?: {
      conserveMass?: boolean;
      driftX?: number;
      driftZ?: number;
      onOverflowDeposit?: (wx: number, wz: number, mass: number) => void;
    },
  ): number {
    const res = this.field.erodeSubmerged(waterHeightAt, rate, budget, {
      conserveMass: opts?.conserveMass ?? true,
      driftX: opts?.driftX,
      driftZ: opts?.driftZ,
      onOverflowDeposit: opts?.onOverflowDeposit,
    });
    if (res.eroded > 0) this.dirty = true;
    return res.eroded;
  }

  public carveArchHole(spec: ArchHoleSpec): number {
    const r = Math.hypot(spec.archHalfW + 0.25, spec.halfDepth + 0.25);
    if (!this.intersectsXZ(spec.wx, spec.wz, r)) return 0;
    const changed = this.field.carveArchHole(
      spec.wx,
      spec.baseY,
      spec.wz,
      spec.archHalfW,
      spec.archWallH,
      spec.halfDepth,
      spec.rotY,
    );
    if (changed > 0) this.dirty = true;
    return changed;
  }

  public sampleTopSurfaceY(wx: number, wz: number): number | null {
    if (!this.intersectsXZ(wx, wz, 0)) return null;
    return this.field.sampleTopSurfaceY(wx, wz);
  }

  /** Extract ONE merged single-draw-call BufferGeometry payload across all local chunks. */
  public buildMergedMesh(): FineCastleMergedMesh {
    this.field.consumeDirtyChunkKeys(256);
    const chunkMeshes: ChunkMeshData[] = [];
    let totalVerts = 0;
    let totalIndices = 0;

    for (let cz = 0; cz < this.field.czCount; cz++) {
      for (let cy = 0; cy < this.field.cyCount; cy++) {
        for (let cx = 0; cx < this.field.cxCount; cx++) {
          const key = this.field.chunkKey(cx, cy, cz);
          const data = this.field.buildChunkMesh(key);
          if (data.triangleCount > 0) {
            chunkMeshes.push(data);
            totalVerts += data.positions.length / 3;
            totalIndices += data.indices.length;
          }
        }
      }
    }

    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    const indices = new Uint32Array(totalIndices);
    let vOff = 0;
    let iOff = 0;
    for (const cm of chunkMeshes) {
      positions.set(cm.positions, vOff * 3);
      normals.set(cm.normals, vOff * 3);
      for (let i = 0; i < cm.indices.length; i++) {
        indices[iOff + i] = cm.indices[i] + vOff;
      }
      vOff += cm.positions.length / 3;
      iOff += cm.indices.length;
    }

    this.dirty = false;
    this.lastTriCount = totalIndices / 3;
    return {
      positions,
      normals,
      indices,
      triangleCount: this.lastTriCount,
    };
  }
}

