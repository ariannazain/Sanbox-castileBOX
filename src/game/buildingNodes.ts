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
  linkBend?: number; // -0.6..0.6 curvature factor when linkType === 'curve' or 'diagonal'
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

export const DEFAULT_SMART_LINK_BEND = 0.28;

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

/**
 * Half-radius used to pull wall endpoints cleanly into anchor surfaces & size Gizmo handles.
 * Accounts for `lengthScale` on elongated structures (walls, bridges, smart walls).
 */
export function getNodeRadius(kind: FineCastleKindLike, scale = 1, lengthScale = 1): number {
  const s = Math.max(0.55, Math.min(1.8, scale));
  const ls = Math.max(0.65, Math.min(3.2, lengthScale));
  switch (kind) {
    case 'castle_fort':
      return 2.15 * s;
    case 'castle_gate':
      return 1.8 * s;
    case 'castle_bridge':
      return 1.55 * s * (0.5 + 0.5 * ls);
    case 'wall':
      return 1.48 * s * ls;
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
      return 1.15 * s * (0.6 + 0.4 * ls);
  }
}

/**
 * Computes the largest numeric suffix used in FineCastle IDs (`fc-12`, `fc-link-17`, etc.)
 * so loaded saves and undo snapshots never collide with newly generated IDs.
 */
export function extractMaxFineCastleSeq(ids: ReadonlyArray<string>): number {
  let maxSeq = 0;
  for (const id of ids) {
    if (typeof id !== 'string') continue;
    const m = /(?:^|-)(\d+)$/.exec(id);
    if (!m) continue;
    const n = Number.parseInt(m[1], 10);
    if (Number.isFinite(n) && n > maxSeq) maxSeq = n;
  }
  return maxSeq;
}

/**
 * Projects a horizontal world-space pointer delta onto the gizmo's rotated local X or Z axis
 * so dragging a red/blue gizmo arrow always moves strictly along the arrow shown on screen.
 * Matches Three.js right-handed rotation.y:
 *   local +X -> world (cos(rotY), 0, -sin(rotY))
 *   local +Z -> world (sin(rotY), 0,  cos(rotY))
 */
export function computeLocalAxisDelta(
  worldDx: number,
  worldDz: number,
  axis: 'move_x' | 'move_z',
  rotY: number,
): { dx: number; dz: number } {
  const cosR = Math.cos(rotY);
  const sinR = Math.sin(rotY);
  const dirX = axis === 'move_x' ? cosR : sinR;
  const dirZ = axis === 'move_x' ? -sinR : cosR;
  const proj = worldDx * dirX + worldDz * dirZ;
  return { dx: dirX * proj, dz: dirZ * proj };
}

/** Snaps an angle in radians to the nearest multiple of `stepRad` when enabled. */
export function snapAngleRad(angle: number, stepRad = Math.PI / 12, enabled = true): number {
  if (!enabled || stepRad <= 1e-6) return angle;
  return Math.round(angle / stepRad) * stepRad;
}

/**
 * Computes the outer-edge anchor offset along unit direction (dirX, dirZ) so connecting
 * smart walls attach cleanly to tower/gatehouse outer rims instead of penetrating into
 * node centers or blocking hollow arch openings.
 */
export function getLinkEdgeOffset(
  kind: FineCastleKindLike,
  scale: number,
  rotY: number,
  dirX: number,
  dirZ: number,
  lengthScale = 1,
): number {
  const s = Math.max(0.55, Math.min(1.8, scale));
  const ls = Math.max(0.65, Math.min(3.2, lengthScale));
  const r = getNodeRadius(kind, s, ls);
  if (kind === 'castle_gate' || kind === 'sand_arch') {
    const dirLen = Math.hypot(dirX, dirZ);
    if (dirLen < 1e-5) return r * 0.78;
    const ux = dirX / dirLen;
    const uz = dirZ / dirLen;
    // Local +X (flanking side walls) in world XZ for Three.js rotation.y
    const localXx = Math.cos(rotY);
    const localXz = -Math.sin(rotY);
    const sideDot = Math.abs(ux * localXx + uz * localXz);
    // Approaching from flanking sides stops at outer pillar face; approaching doorway stops outside tunnel
    const sideOffset = kind === 'castle_gate' ? 1.38 * s * (0.55 + 0.45 * ls) : 0.98 * s * (0.55 + 0.45 * ls);
    const frontOffset = kind === 'castle_gate' ? 1.05 * s : 0.92 * s;
    return frontOffset + (sideOffset - frontOffset) * sideDot;
  }
  if (kind === 'castle_fort') return r * 0.68;
  if (kind === 'tower' || kind === 'square_tower' || kind === 'cone_spire') return r * 0.72;
  if (kind === 'sand_dome' || kind === 'sand_pyramid') return r * 0.74;
  return r * 0.55;
}

export interface SmartLinkPathOptions {
  /** Pull start point forward along the spline by this distance (meters). */
  startOffset?: number;
  /** Pull end point back along the spline by this distance (meters). */
  endOffset?: number;
}

/**
 * Generates a terrain-following spline path connecting nodeA to nodeB.
 * Supports:
 *  - 'straight': direct line following sand height contour
 *  - 'curve': soft quadratic Bezier arc bowing perpendicular to the chord
 *  - 'diagonal': chamfered diagonal rampart with a smooth quadratic fillet around the elbow
 * Optional `options.startOffset` / `options.endOffset` trim endpoints cleanly to outer node edges.
 */
export function generateSmartLinkPath(
  nodeA: Pick<BuildingNode, 'position' | 'linkType' | 'linkBend'>,
  nodeB: Pick<BuildingNode, 'position' | 'linkType' | 'linkBend'>,
  terrainHeightSampler: (x: number, z: number) => number,
  segmentCount = 14,
  options?: SmartLinkPathOptions,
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
  const resolvedBend = nodeB.linkBend !== undefined ? nodeB.linkBend : nodeA.linkBend;
  const rawPts: Array<{ x: number; z: number }> = [];

  if (linkType === 'diagonal') {
    // Chamfered diagonal rampart with a smooth quadratic Bezier fillet at the elbow
    const cornerX = Math.abs(dx) >= Math.abs(dz) ? pA.x + dx * 0.72 : pA.x + dx * 0.28;
    const cornerZ = Math.abs(dx) >= Math.abs(dz) ? pA.z + dz * 0.28 : pA.z + dz * 0.72;
    const bend = resolvedBend ?? 0;
    const perpX = (-dz / chordLen) * bend * chordLen * 0.35;
    const perpZ = (dx / chordLen) * bend * chordLen * 0.35;
    const cx = cornerX + perpX;
    const cz = cornerZ + perpZ;

    // Pull fillet tangent points back along both legs so the corner rounds smoothly
    const fillet = 0.26;
    const fStartX = cx + (pA.x - cx) * fillet;
    const fStartZ = cz + (pA.z - cz) * fillet;
    const fEndX = cx + (pB.x - cx) * fillet;
    const fEndZ = cz + (pB.z - cz) * fillet;

    const legEndT = 0.37;
    const curveEndT = 0.63;
    for (let s = 0; s <= samples; s++) {
      const t = s / samples;
      if (t <= legEndT) {
        const u = t / legEndT;
        rawPts.push({ x: pA.x + (fStartX - pA.x) * u, z: pA.z + (fStartZ - pA.z) * u });
      } else if (t <= curveEndT) {
        const u = (t - legEndT) / (curveEndT - legEndT);
        const omt = 1 - u;
        rawPts.push({
          x: omt * omt * fStartX + 2 * omt * u * cx + u * u * fEndX,
          z: omt * omt * fStartZ + 2 * omt * u * cz + u * u * fEndZ,
        });
      } else {
        const u = (t - curveEndT) / (1 - curveEndT);
        rawPts.push({ x: fEndX + (pB.x - fEndX) * u, z: fEndZ + (pB.z - fEndZ) * u });
      }
    }
  } else {
    const midX = (pA.x + pB.x) * 0.5;
    const midZ = (pA.z + pB.z) * 0.5;
    const isCurve = linkType === 'curve';
    const rawBend = resolvedBend !== undefined ? resolvedBend : isCurve ? DEFAULT_SMART_LINK_BEND : 0.0;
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

  // Optional edge trim along horizontal arc length so walls stop at outer tower/gatehouse rims
  let trimmedPts = rawPts;
  const reqStartOff = Math.max(0, options?.startOffset ?? 0);
  const reqEndOff = Math.max(0, options?.endOffset ?? 0);
  if (rawPts.length >= 2 && (reqStartOff > 1e-4 || reqEndOff > 1e-4)) {
    const cumArc: number[] = [0];
    for (let i = 1; i < rawPts.length; i++) {
      cumArc.push(cumArc[i - 1] + Math.hypot(rawPts[i].x - rawPts[i - 1].x, rawPts[i].z - rawPts[i - 1].z));
    }
    const total2D = cumArc[cumArc.length - 1];
    // Guarantee at least a short 0.3m bridge segment remains even when two nodes are placed tightly
    const minSpan = Math.min(0.3, total2D * 0.35);
    const maxTrim = Math.max(0, total2D - minSpan);
    const trimSum = reqStartOff + reqEndOff;
    const trimScale = trimSum > maxTrim && trimSum > 1e-5 ? maxTrim / trimSum : 1;
    const sStart = reqStartOff * trimScale;
    const sEnd = Math.max(sStart + minSpan * 0.5, total2D - reqEndOff * trimScale);

    const sampleAt2D = (targetS: number): { x: number; z: number } => {
      if (targetS <= 0) return rawPts[0];
      if (targetS >= total2D) return rawPts[rawPts.length - 1];
      for (let i = 0; i < cumArc.length - 1; i++) {
        if (targetS >= cumArc[i] && targetS <= cumArc[i + 1]) {
          const span = Math.max(1e-6, cumArc[i + 1] - cumArc[i]);
          const u = (targetS - cumArc[i]) / span;
          return {
            x: rawPts[i].x + (rawPts[i + 1].x - rawPts[i].x) * u,
            z: rawPts[i].z + (rawPts[i + 1].z - rawPts[i].z) * u,
          };
        }
      }
      return rawPts[rawPts.length - 1];
    };

    const resampled: Array<{ x: number; z: number }> = [];
    for (let i = 0; i <= samples; i++) {
      const targetS = sStart + ((sEnd - sStart) * i) / samples;
      resampled.push(sampleAt2D(targetS));
    }
    trimmedPts = resampled;
  }

  const sampledY = trimmedPts.map((pt) => terrainHeightSampler(pt.x, pt.z));
  const out: SplinePathPoint[] = [];
  let accumArc = 0;
  for (let i = 0; i < trimmedPts.length; i++) {
    const cur = trimmedPts[i];
    const curY = sampledY[i];
    if (i > 0) {
      const prevPt = trimmedPts[i - 1];
      accumArc += Math.hypot(cur.x - prevPt.x, curY - sampledY[i - 1], cur.z - prevPt.z);
    }
    const prev = trimmedPts[Math.max(0, i - 1)];
    const next = trimmedPts[Math.min(trimmedPts.length - 1, i + 1)];
    const angle = Math.atan2(next.z - prev.z, next.x - prev.x);
    out.push({
      pos: { x: cur.x, y: curY, z: cur.z },
      angle,
      arcLen: accumArc,
    });
  }
  return out;
}

/** Find the nearest linkable neighbor BuildingNode within `maxDist` (excluding self and optional connected IDs). */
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

// --- 1. Smart Placement Detection: ground | insert_in_wall | stack_on_top ---

export type SmartPlacementMode = 'ground' | 'insert_in_wall' | 'stack_on_top';

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export interface SmartHitObject {
  type: 'terrain' | 'wall' | 'tower' | 'other';
  id?: string;
}

export function fineKindToHitObjectType(kind: FineCastleKindLike | null | undefined): SmartHitObject['type'] {
  if (!kind) return 'terrain';
  if (kind === 'wall' || kind === 'smart_wall') return 'wall';
  if (kind === 'tower' || kind === 'square_tower' || kind === 'cone_spire') return 'tower';
  return 'other';
}

export function resolveSmartPlacement(
  hitPos: Vec3Like,
  hitObject: SmartHitObject,
  incomingType: NodeShapeType,
  terrainHeightAt: (x: number, z: number) => number,
): { mode: SmartPlacementMode; finalPos: Vec3Like; splitWallId?: string } {
  const groundY = terrainHeightAt(hitPos.x, hitPos.z);

  // Case 1: Gatehouse or Tower placed on a Wall -> split/insert cleanly at groundY!
  if (
    hitObject.type === 'wall' &&
    (incomingType === NodeShapeType.Gatehouse ||
      incomingType === NodeShapeType.RoundTower ||
      incomingType === NodeShapeType.SquareKeep ||
      incomingType === NodeShapeType.ConeSpire)
  ) {
    return {
      mode: 'insert_in_wall',
      finalPos: { x: hitPos.x, y: groundY, z: hitPos.z },
      splitWallId: hitObject.id,
    };
  }

  // Case 2: Tower stacked intentionally on top of an existing Tower
  if (
    hitObject.type === 'tower' &&
    (incomingType === NodeShapeType.RoundTower ||
      incomingType === NodeShapeType.SquareKeep ||
      incomingType === NodeShapeType.ConeSpire)
  ) {
    return {
      mode: 'stack_on_top',
      finalPos: { x: hitPos.x, y: hitPos.y, z: hitPos.z },
    };
  }

  // Case 3: Default on the sand terrain surface
  return {
    mode: 'ground',
    finalPos: { x: hitPos.x, y: groundY, z: hitPos.z },
  };
}

// --- 2. Smart Scaling with Natural Sand Limits ---

export interface DimensionLimits {
  minWidth: number;
  maxWidth: number;
  minLength: number;
  maxLength: number;
  minHeight: number;
  maxHeight: number;
  maxAspectRatio: number; // Prevents unnatural paper-thin towering sand walls
}

export const BUILDING_LIMITS: Record<NodeShapeType, DimensionLimits> = {
  [NodeShapeType.RoundTower]: {
    minWidth: 0.4,
    maxWidth: 1.8,
    minLength: 0.4,
    maxLength: 1.8,
    minHeight: 0.6,
    maxHeight: 3.2,
    maxAspectRatio: 2.5,
  },
  [NodeShapeType.SquareKeep]: {
    minWidth: 0.5,
    maxWidth: 2.2,
    minLength: 0.5,
    maxLength: 2.2,
    minHeight: 0.7,
    maxHeight: 3.0,
    maxAspectRatio: 2.2,
  },
  [NodeShapeType.ConeSpire]: {
    minWidth: 0.4,
    maxWidth: 1.8,
    minLength: 0.4,
    maxLength: 1.8,
    minHeight: 0.6,
    maxHeight: 3.2,
    maxAspectRatio: 2.6,
  },
  [NodeShapeType.Wall]: {
    minWidth: 0.25,
    maxWidth: 0.75,
    minLength: 0.8,
    maxLength: 8.0,
    minHeight: 0.35,
    maxHeight: 1.6,
    maxAspectRatio: 3.5,
  },
  [NodeShapeType.SmartWall]: {
    minWidth: 0.25,
    maxWidth: 0.75,
    minLength: 0.8,
    maxLength: 12.0,
    minHeight: 0.35,
    maxHeight: 1.6,
    maxAspectRatio: 3.5,
  },
  [NodeShapeType.Gatehouse]: {
    minWidth: 0.8,
    maxWidth: 2.4,
    minLength: 0.5,
    maxLength: 1.5,
    minHeight: 0.9,
    maxHeight: 2.4,
    maxAspectRatio: 2.0,
  },
  [NodeShapeType.Ziggurat]: {
    minWidth: 1.0,
    maxWidth: 3.5,
    minLength: 1.0,
    maxLength: 3.5,
    minHeight: 0.8,
    maxHeight: 2.8,
    maxAspectRatio: 1.5,
  },
  [NodeShapeType.Bridge]: {
    minWidth: 0.6,
    maxWidth: 2.0,
    minLength: 1.0,
    maxLength: 6.0,
    minHeight: 0.6,
    maxHeight: 2.2,
    maxAspectRatio: 2.2,
  },
  [NodeShapeType.Dome]: {
    minWidth: 0.6,
    maxWidth: 2.2,
    minLength: 0.6,
    maxLength: 2.2,
    minHeight: 0.6,
    maxHeight: 2.0,
    maxAspectRatio: 1.8,
  },
  [NodeShapeType.Stairs]: {
    minWidth: 0.6,
    maxWidth: 2.4,
    minLength: 0.8,
    maxLength: 4.5,
    minHeight: 0.5,
    maxHeight: 2.2,
    maxAspectRatio: 2.2,
  },
  [NodeShapeType.Fort]: {
    minWidth: 0.6,
    maxWidth: 1.8,
    minLength: 0.6,
    maxLength: 1.8,
    minHeight: 0.7,
    maxHeight: 2.4,
    maxAspectRatio: 2.0,
  },
  [NodeShapeType.Bucket]: {
    minWidth: 0.45,
    maxWidth: 1.6,
    minLength: 0.45,
    maxLength: 1.6,
    minHeight: 0.45,
    maxHeight: 1.8,
    maxAspectRatio: 2.2,
  },
};

export function clampBuildingScale(
  type: NodeShapeType,
  desiredScale: { x: number; y: number; z: number },
): { x: number; y: number; z: number } {
  const lim = BUILDING_LIMITS[type] ?? BUILDING_LIMITS[NodeShapeType.RoundTower];
  const x = Math.max(lim.minWidth, Math.min(lim.maxWidth, desiredScale.x));
  const z = Math.max(lim.minLength, Math.min(lim.maxLength, desiredScale.z));
  // Keep height proportional to the narrower base footprint (sand gravity stability)
  const baseSpan = Math.min(x, z);
  const naturalMaxHeight = Math.min(lim.maxHeight, Math.max(lim.minHeight, baseSpan * lim.maxAspectRatio));
  const y = Math.max(lim.minHeight, Math.min(naturalMaxHeight, desiredScale.y));
  return { x, y, z };
}

/** Clamps wall dimensions (thickness width + height) using natural sand wall stability limits. */
export function clampWallDimensions(width: number, height: number): { width: number; height: number } {
  const lim = BUILDING_LIMITS[NodeShapeType.Wall];
  const w = Math.max(lim.minWidth, Math.min(lim.maxWidth, width));
  const naturalMaxH = Math.min(lim.maxHeight, Math.max(lim.minHeight, w * lim.maxAspectRatio));
  const h = Math.max(lim.minHeight, Math.min(naturalMaxH, height));
  return { width: w, height: h };
}

// --- 3. Placement Snap Modes: Fixed (Default) | Grid Snap | Free ---

export type NodeEditSnapMode = 'fixed' | 'grid' | 'free';

export function applySnapToPositionAndRotation(
  x: number,
  z: number,
  rotY: number,
  mode: NodeEditSnapMode,
  gridSize = 0.8,
  rotStepRad = Math.PI / 4,
): { x: number; z: number; rotY: number } {
  if (mode === 'grid') {
    return {
      x: Math.round(x / gridSize) * gridSize,
      z: Math.round(z / gridSize) * gridSize,
      rotY: Math.round(rotY / rotStepRad) * rotStepRad,
    };
  }
  if (mode === 'fixed') {
    return {
      x,
      z,
      rotY: Math.round(rotY / rotStepRad) * rotStepRad,
    };
  }
  return { x, z, rotY };
}

// --- 4. Draw Line -> Simplify -> Smooth Catmull-Rom Preview -> Commit Workflow ---

export type DraftWallStyle = 'straight' | 'curve' | 'crenellation';

export interface XZPoint {
  x: number;
  z: number;
}

function perpDistToSegmentXZ(p: XZPoint, a: XZPoint, b: XZPoint): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const lenSq = dx * dx + dz * dz;
  if (lenSq < 1e-8) return Math.hypot(p.x - a.x, p.z - a.z);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / lenSq));
  return Math.hypot(p.x - (a.x + dx * t), p.z - (a.z + dz * t));
}

/** Ramer-Douglas-Peucker polyline simplification to eliminate jittery short pointer segments. */
export function simplifyPathRDP(points: ReadonlyArray<XZPoint>, epsilon = 0.22): XZPoint[] {
  if (points.length <= 2) return points.map((p) => ({ x: p.x, z: p.z }));
  let maxDist = -1;
  let index = 0;
  const first = points[0];
  const last = points[points.length - 1];
  for (let i = 1; i < points.length - 1; i++) {
    const d = perpDistToSegmentXZ(points[i], first, last);
    if (d > maxDist) {
      maxDist = d;
      index = i;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyPathRDP(points.slice(0, index + 1), epsilon);
    const right = simplifyPathRDP(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [{ x: first.x, z: first.z }, { x: last.x, z: last.z }];
}

/** Uniformly resamples a control polyline using a smooth centripetal-like Catmull-Rom spline. */
export function resampleSmoothCatmullRom(
  controlPts: ReadonlyArray<XZPoint>,
  minSpacing = 0.42,
  maxSamples = 28,
): XZPoint[] {
  if (controlPts.length <= 1) return controlPts.map((p) => ({ x: p.x, z: p.z }));
  if (controlPts.length === 2) {
    const a = controlPts[0];
    const b = controlPts[1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const steps = Math.max(2, Math.min(maxSamples, Math.round(len / Math.max(0.25, minSpacing))));
    const out: XZPoint[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      out.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
    }
    return out;
  }

  // Build dense Catmull-Rom curve, then resample evenly by arc length
  const dense: XZPoint[] = [];
  const subDiv = 8;
  for (let i = 0; i < controlPts.length - 1; i++) {
    const p0 = controlPts[Math.max(0, i - 1)];
    const p1 = controlPts[i];
    const p2 = controlPts[i + 1];
    const p3 = controlPts[Math.min(controlPts.length - 1, i + 2)];
    for (let s = 0; s < subDiv; s++) {
      const t = s / subDiv;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const z =
        0.5 *
        (2 * p1.z +
          (-p0.z + p2.z) * t +
          (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * t2 +
          (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * t3);
      dense.push({ x, z });
    }
  }
  const last = controlPts[controlPts.length - 1];
  dense.push({ x: last.x, z: last.z });

  const cum: number[] = [0];
  for (let i = 1; i < dense.length; i++) {
    cum.push(cum[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].z - dense[i - 1].z));
  }
  const totalLen = cum[cum.length - 1];
  if (totalLen < 0.05) return [{ x: controlPts[0].x, z: controlPts[0].z }, { x: last.x, z: last.z }];

  const count = Math.max(2, Math.min(maxSamples, Math.round(totalLen / Math.max(0.25, minSpacing))));
  const out: XZPoint[] = [];
  let cursor = 0;
  for (let k = 0; k <= count; k++) {
    const targetDist = (k / count) * totalLen;
    while (cursor < cum.length - 2 && cum[cursor + 1] < targetDist) cursor++;
    const segLen = Math.max(1e-6, cum[cursor + 1] - cum[cursor]);
    const u = Math.max(0, Math.min(1, (targetDist - cum[cursor]) / segLen));
    out.push({
      x: dense[cursor].x + (dense[cursor + 1].x - dense[cursor].x) * u,
      z: dense[cursor].z + (dense[cursor + 1].z - dense[cursor].z) * u,
    });
  }
  return out;
}

/** Converts raw pointer drag samples into a clean terrain-following spline ready for preview or commit. */
export function buildDraftWallPath(
  rawPoints: ReadonlyArray<XZPoint>,
  style: DraftWallStyle,
  terrainHeightSampler: (x: number, z: number) => number,
): SplinePathPoint[] {
  if (rawPoints.length < 2) return [];
  let pts2D: XZPoint[];
  if (style === 'straight') {
    const first = rawPoints[0];
    const last = rawPoints[rawPoints.length - 1];
    pts2D = resampleSmoothCatmullRom([first, last], 0.45, 24);
  } else {
    const simplified = simplifyPathRDP(rawPoints, 0.24);
    pts2D = resampleSmoothCatmullRom(simplified, 0.42, 28);
  }
  if (pts2D.length < 2) return [];
  const ys = pts2D.map((p) => terrainHeightSampler(p.x, p.z));
  const out: SplinePathPoint[] = [];
  let accumArc = 0;
  for (let i = 0; i < pts2D.length; i++) {
    if (i > 0) {
      accumArc += Math.hypot(pts2D[i].x - pts2D[i - 1].x, ys[i] - ys[i - 1], pts2D[i].z - pts2D[i - 1].z);
    }
    const prev = pts2D[Math.max(0, i - 1)];
    const next = pts2D[Math.min(pts2D.length - 1, i + 1)];
    out.push({
      pos: { x: pts2D[i].x, y: ys[i], z: pts2D[i].z },
      angle: Math.atan2(next.z - prev.z, next.x - prev.x),
      arcLen: accumArc,
    });
  }
  return out;
}

/**
 * Locks rotationY so an inserted Gatehouse/Tower/Keep aligns cleanly with a WallLink.
 * Since arched gateways span local X and open along local Z, `atan2(dx, dz) + PI/2`
 * keeps the flanking towers along the wall axis and the doorway perpendicular to it.
 */
export function calculateAutoAlignRotation(
  wallStart: XZPoint,
  wallEnd: XZPoint,
): number {
  const dx = wallEnd.x - wallStart.x;
  const dz = wallEnd.z - wallStart.z;
  if (Math.hypot(dx, dz) < 1e-5) return 0;
  return Math.atan2(dx, dz) + Math.PI * 0.5;
}

