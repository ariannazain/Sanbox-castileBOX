/**
 * Live Parametric Building Node & Smart Wall Linking architecture.
 * Separates live editable architectural intent (nodes + graph links + spline paths)
 * from the high-resolution Dual Contouring voxel rasterization in FineCastleStamp.
 */

export enum NodeShapeType {
  RoundTower = 'round_tower',
  SquareKeep = 'square_keep',
  Wall = 'wall',
  Gatehouse = 'gatehouse',
  Ziggurat = 'ziggurat',
  ConeSpire = 'cone_spire',
  Bridge = 'bridge',
  Dome = 'dome',
  Stairs = 'stairs',
  Fort = 'fort',
  Bucket = 'bucket',
  SmartWall = 'smart_wall',
}

export type SmartLinkType = 'straight' | 'curve' | 'diagonal';

export interface SplinePathPoint {
  pos: { x: number; y: number; z: number };
  angle: number;
  arcLen: number;
}

export interface BuildingNode {
  id: string;
  type: NodeShapeType;
  position: { x: number; y: number; z: number };
  rotationY: number; // Radians (Q/E or Gizmo Rotation Ring)
  scale: { x: number; y: number; z: number }; // Stretch X (length), Y (height), Z (thickness)
  isExpanding: boolean; // True while user drags the [+] Expand / Link handle
  connectedToId?: string; // Target neighbor node ID for smart links
  linkFromId?: string; // Source node ID (for smart_wall nodes connecting two towers)
  linkType?: SmartLinkType;
  linkBend?: number; // -0.6..0.6 curvature factor when linkType === 'curve'
}

export type FineCastleKindLike =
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

export function fineKindToNodeShapeType(kind: FineCastleKindLike): NodeShapeType {
  switch (kind) {
    case 'tower':
      return NodeShapeType.RoundTower;
    case 'square_tower':
      return NodeShapeType.SquareKeep;
    case 'wall':
      return NodeShapeType.Wall;
    case 'castle_gate':
    case 'sand_arch':
      return NodeShapeType.Gatehouse;
    case 'sand_pyramid':
      return NodeShapeType.Ziggurat;
    case 'cone_spire':
      return NodeShapeType.ConeSpire;
    case 'castle_bridge':
      return NodeShapeType.Bridge;
    case 'sand_dome':
      return NodeShapeType.Dome;
    case 'sand_stairs':
      return NodeShapeType.Stairs;
    case 'castle_fort':
      return NodeShapeType.Fort;
    case 'bucket':
      return NodeShapeType.Bucket;
    case 'smart_wall':
      return NodeShapeType.SmartWall;
  }
}

export function nodeShapeDisplayName(kind: FineCastleKindLike): string {
  switch (kind) {
    case 'tower':
      return 'Menara Bulat';
    case 'square_tower':
      return 'Menara Kotak';
    case 'wall':
      return 'Tembok Pasir';
    case 'castle_gate':
      return 'Gerbang Kastil';
    case 'castle_bridge':
      return 'Jembatan Lengkung';
    case 'castle_fort':
      return 'Kastil Besar';
    case 'sand_dome':
      return 'Kubah Pasir';
    case 'sand_pyramid':
      return 'Piramida Tangga';
    case 'sand_arch':
      return 'Gerbang Lengkung';
    case 'sand_stairs':
      return 'Tangga Pasir';
    case 'cone_spire':
      return 'Menara Kerucut';
    case 'bucket':
      return 'Cetakan Ember';
    case 'smart_wall':
      return 'Tembok Sambung';
  }
}

/** True for architectural anchor nodes that smart walls can link between. */
export function isLinkableAnchorNode(kind: FineCastleKindLike): boolean {
  return (
    kind === 'tower' ||
    kind === 'square_tower' ||
    kind === 'castle_gate' ||
    kind === 'castle_fort' ||
    kind === 'sand_arch' ||
    kind === 'cone_spire' ||
    kind === 'sand_pyramid' ||
    kind === 'sand_dome'
  );
}

/** Half-radius used to pull wall endpoints cleanly into anchor surfaces & size Gizmo handles. */
export function getNodeRadius(kind: FineCastleKindLike, scale = 1): number {
  const s = Math.max(0.55, Math.min(1.8, scale));
  switch (kind) {
    case 'castle_fort':
      return 2.15 * s;
    case 'castle_gate':
      return 1.8 * s;
    case 'castle_bridge':
      return 1.55 * s;
    case 'wall':
      return 1.48 * s;
    case 'sand_pyramid':
      return 1.42 * s;
    case 'sand_arch':
      return 1.28 * s;
    case 'sand_stairs':
      return 1.15 * s;
    case 'sand_dome':
      return 1.12 * s;
    case 'tower':
    case 'square_tower':
      return 0.96 * s;
    case 'cone_spire':
      return 0.92 * s;
    case 'bucket':
      return 0.68 * s;
    case 'smart_wall':
      return 1.15 * s;
  }
}

/**
 * Generates a terrain-following Quadratic Bezier path connecting nodeA to nodeB.
 * Supports:
 *  - 'straight': direct line following sand height contour
 *  - 'curve': soft quadratic Bezier arc bowing perpendicular to the chord
 *  - 'diagonal': crisp cornered dog-leg / chamfered diagonal rampart path
 */
export function generateSmartLinkPath(
  nodeA: Pick<BuildingNode, 'position' | 'linkType' | 'linkBend'>,
  nodeB: Pick<BuildingNode, 'position' | 'linkType' | 'linkBend'>,
  terrainHeightSampler: (x: number, z: number) => number,
  segmentCount = 14,
): SplinePathPoint[] {
  const pA = nodeA.position;
  const pB = nodeB.position;
  const dx = pB.x - pA.x;
  const dz = pB.z - pA.z;
  const chordLen = Math.hypot(dx, dz);
  const linkType: SmartLinkType = nodeB.linkType ?? nodeA.linkType ?? 'straight';

  if (chordLen < 0.05) {
    const ty = terrainHeightSampler(pA.x, pA.z);
    return [
      { pos: { x: pA.x, y: ty, z: pA.z }, angle: 0, arcLen: 0 },
      { pos: { x: pB.x, y: terrainHeightSampler(pB.x, pB.z), z: pB.z }, angle: 0, arcLen: chordLen },
    ];
  }

  const samples = Math.max(4, Math.min(32, Math.round(segmentCount)));
  const rawPts: Array<{ x: number; z: number }> = [];

  if (linkType === 'diagonal') {
    // Crisp chamfered L/diagonal corner turning smoothly along the dominant axis
    const elbowT = 0.5;
    const cornerX = Math.abs(dx) >= Math.abs(dz) ? pA.x + dx * 0.72 : pA.x + dx * 0.28;
    const cornerZ = Math.abs(dx) >= Math.abs(dz) ? pA.z + dz * 0.28 : pA.z + dz * 0.72;
    const bend = nodeB.linkBend ?? 0;
    const perpX = (-dz / chordLen) * bend * chordLen * 0.35;
    const perpZ = (dx / chordLen) * bend * chordLen * 0.35;
    const cx = cornerX + perpX;
    const cz = cornerZ + perpZ;
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      if (t <= elbowT) {
        const u = t / elbowT;
        rawPts.push({ x: pA.x + (cx - pA.x) * u, z: pA.z + (cz - pA.z) * u });
      } else {
        const u = (t - elbowT) / (1 - elbowT);
        rawPts.push({ x: cx + (pB.x - cx) * u, z: cz + (pB.z - cz) * u });
      }
    }
  } else {
    const midX = (pA.x + pB.x) * 0.5;
    const midZ = (pA.z + pB.z) * 0.5;
    const isCurve = linkType === 'curve';
    const rawBend = nodeB.linkBend !== undefined ? nodeB.linkBend : isCurve ? 0.28 : 0.0;
    const bendAmount = isCurve ? rawBend : 0.0;
    const controlPt = {
      x: midX - dz * bendAmount,
      z: midZ + dx * bendAmount,
    };

    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      const omt = 1 - t;
      const x = omt * omt * pA.x + 2 * omt * t * controlPt.x + t * t * pB.x;
      const z = omt * omt * pA.z + 2 * omt * t * controlPt.z + t * t * pB.z;
      rawPts.push({ x, z });
    }
  }

  const out: SplinePathPoint[] = [];
  let accumArc = 0;
  for (let i = 0; i < rawPts.length; i++) {
    const cur = rawPts[i];
    if (i > 0) {
      accumArc += Math.hypot(cur.x - rawPts[i - 1].x, cur.z - rawPts[i - 1].z);
    }
    const prev = rawPts[Math.max(0, i - 1)];
    const next = rawPts[Math.min(rawPts.length - 1, i + 1)];
    const angle = Math.atan2(next.z - prev.z, next.x - prev.x);
    out.push({
      pos: { x: cur.x, y: terrainHeightSampler(cur.x, cur.z), z: cur.z },
      angle,
      arcLen: accumArc,
    });
  }
  return out;
}

/** Find the nearest linkable neighbor BuildingNode within `maxDist` (excluding self). */
export function findProximityLinkTarget(
  originX: number,
  originZ: number,
  allNodes: ReadonlyArray<{ id: string; kind: FineCastleKindLike; wx: number; wz: number }>,
  excludeIds: ReadonlySet<string>,
  maxDist = 4.6,
  minDist = 0.85,
): { id: string; kind: FineCastleKindLike; wx: number; wz: number; dist: number } | null {
  let best: { id: string; kind: FineCastleKindLike; wx: number; wz: number; dist: number } | null = null;
  for (const cand of allNodes) {
    if (excludeIds.has(cand.id) || !isLinkableAnchorNode(cand.kind)) continue;
    const dist = Math.hypot(cand.wx - originX, cand.wz - originZ);
    if (dist >= minDist && dist <= maxDist && (!best || dist < best.dist)) {
      best = { id: cand.id, kind: cand.kind, wx: cand.wx, wz: cand.wz, dist };
    }
  }
  return best;
}

export function samplePathWorldBounds(
  points: ReadonlyArray<SplinePathPoint>,
  wallWidth: number,
  wallHeight: number,
): { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  const padXZ = wallWidth * 0.9 + 0.35;
  for (const pt of points) {
    if (pt.pos.x < minX) minX = pt.pos.x;
    if (pt.pos.x > maxX) maxX = pt.pos.x;
    if (pt.pos.y < minY) minY = pt.pos.y;
    if (pt.pos.y > maxY) maxY = pt.pos.y;
    if (pt.pos.z < minZ) minZ = pt.pos.z;
    if (pt.pos.z > maxZ) maxZ = pt.pos.z;
  }
  if (!Number.isFinite(minX)) {
    return { minX: -1, maxX: 1, minY: 0, maxY: 2, minZ: -1, maxZ: 1 };
  }
  return {
    minX: minX - padXZ,
    maxX: maxX + padXZ,
    minY: minY - 0.38,
    maxY: maxY + wallHeight + 0.55,
    minZ: minZ - padXZ,
    maxZ: maxZ + padXZ,
  };
}
