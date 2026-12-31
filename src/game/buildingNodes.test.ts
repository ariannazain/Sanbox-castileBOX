import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SMART_LINK_BEND,
  NodeShapeType,
  applySnapToPositionAndRotation,
  buildDraftWallPath,
  calculateAutoAlignRotation,
  clampBuildingScale,
  clampWallDimensions,
  computeLocalAxisDelta,
  extractMaxFineCastleSeq,
  fineKindToHitObjectType,
  findProximityLinkTarget,
  generateSmartLinkPath,
  getLinkEdgeOffset,
  getNodeRadius,
  resampleSmoothCatmullRom,
  resolveSmartPlacement,
  simplifyPathRDP,
  snapAngleRad,
} from './buildingNodes';

const flatGround = () => 1.0;

describe('buildingNodes pure helpers', () => {
  it('extractMaxFineCastleSeq finds highest numeric suffix across mixed IDs', () => {
    assert.equal(extractMaxFineCastleSeq([]), 0);
    assert.equal(extractMaxFineCastleSeq(['fc-1', 'fc-12', 'fc-link-7', 'bad', 'fc-link-25']), 25);
    assert.equal(extractMaxFineCastleSeq(['custom', 'abc-0']), 0);
  });

  it('computeLocalAxisDelta aligns movement with rotated local X and Z axes', () => {
    // rotY = 0: local +X is world +X, local +Z is world +Z
    const x0 = computeLocalAxisDelta(2, 5, 'move_x', 0);
    assert.ok(Math.abs(x0.dx - 2) < 1e-6 && Math.abs(x0.dz) < 1e-6);
    const z0 = computeLocalAxisDelta(2, 5, 'move_z', 0);
    assert.ok(Math.abs(z0.dx) < 1e-6 && Math.abs(z0.dz - 5) < 1e-6);

    // rotY = +90deg (PI/2): local +X points toward world (0, -1), local +Z points toward world (1, 0)
    const x90 = computeLocalAxisDelta(0, -3, 'move_x', Math.PI / 2);
    assert.ok(Math.abs(x90.dx) < 1e-6 && Math.abs(x90.dz + 3) < 1e-6);
    const z90 = computeLocalAxisDelta(4, 2, 'move_z', Math.PI / 2);
    assert.ok(Math.abs(z90.dx - 4) < 1e-6 && Math.abs(z90.dz) < 1e-6);

    // rotY = 45deg: motion vector always lies strictly along the rotated unit axis
    const rot45 = Math.PI / 4;
    const x45 = computeLocalAxisDelta(1, 0, 'move_x', rot45);
    assert.ok(Math.abs(x45.dx - 0.5) < 1e-6 && Math.abs(x45.dz + 0.5) < 1e-6);
  });

  it('snapAngleRad snaps cleanly when enabled and passes through when disabled', () => {
    const step = Math.PI / 12; // 15°
    assert.ok(Math.abs(snapAngleRad((17 * Math.PI) / 180, step, true) - step) < 1e-6);
    assert.ok(Math.abs(snapAngleRad((17 * Math.PI) / 180, step, false) - (17 * Math.PI) / 180) < 1e-6);
  });

  it('getNodeRadius accounts for lengthScale on elongated walls and bridges', () => {
    const baseWall = getNodeRadius('wall', 1, 1);
    const longWall = getNodeRadius('wall', 1, 2.5);
    assert.ok(longWall > baseWall * 2.0);
    assert.equal(getNodeRadius('tower', 1, 1), getNodeRadius('tower', 1, 3.0));
  });

  it('generateSmartLinkPath produces smooth diagonal fillet and honors symmetric linkBend', () => {
    const aBend = generateSmartLinkPath(
      { position: { x: 0, y: 1, z: 0 }, linkType: 'curve', linkBend: DEFAULT_SMART_LINK_BEND },
      { position: { x: 6, y: 1, z: 0 }, linkType: 'curve' },
      flatGround,
      16,
    );
    const midA = aBend[Math.floor(aBend.length / 2)];
    assert.ok(midA.pos.z > 0.5, 'nodeA.linkBend should bow the curve when nodeB.linkBend is undefined');

    const diag = generateSmartLinkPath(
      { position: { x: 0, y: 1, z: 0 }, linkType: 'diagonal', linkBend: 0.25 },
      { position: { x: 6, y: 1, z: 4 }, linkType: 'diagonal' },
      flatGround,
      20,
    );
    // Check angle transitions around the elbow stay smoothly filleted
    let maxTurn = 0;
    for (let i = 1; i < diag.length; i++) {
      const diff = Math.abs(Math.atan2(Math.sin(diag[i].angle - diag[i - 1].angle), Math.cos(diag[i].angle - diag[i - 1].angle)));
      if (diff > maxTurn) maxTurn = diff;
    }
    assert.ok(maxTurn < 0.75, `expected smooth fillet turn < 0.75 rad, got ${maxTurn}`);
  });

  it('generateSmartLinkPath accumulates 3D arc length including slope height', () => {
    const slope = (x: number) => x * 0.5; // rise = 3 over run = 6
    const pts = generateSmartLinkPath(
      { position: { x: 0, y: 0, z: 0 }, linkType: 'straight' },
      { position: { x: 6, y: 3, z: 0 }, linkType: 'straight' },
      slope,
      10,
    );
    const totalLen = pts[pts.length - 1].arcLen;
    assert.ok(Math.abs(totalLen - Math.hypot(6, 3)) < 1e-4);
  });

  it('findProximityLinkTarget skips excluded already-connected IDs to pick next tower', () => {
    const nodes = [
      { id: 't1', kind: 'tower' as const, wx: 0, wz: 0 },
      { id: 't2', kind: 'tower' as const, wx: 2.0, wz: 0 },
      { id: 't3', kind: 'tower' as const, wx: 3.5, wz: 0 },
    ];
    const hit = findProximityLinkTarget(0, 0, nodes, new Set(['t1', 't2']), 5.0, 0.85);
    assert.equal(hit?.id, 't3');
  });

  it('resolveSmartPlacement detects insert_in_wall, stack_on_top, and ground accurately', () => {
    const terrain = (x: number, z: number) => 0.4 + x * 0.05 + z * 0.02;
    assert.equal(fineKindToHitObjectType('smart_wall'), 'wall');
    assert.equal(fineKindToHitObjectType('wall'), 'wall');
    assert.equal(fineKindToHitObjectType('tower'), 'tower');
    assert.equal(fineKindToHitObjectType(null), 'terrain');

    const insert = resolveSmartPlacement(
      { x: 2, y: 2.3, z: 1 },
      { type: 'wall', id: 'w-1' },
      NodeShapeType.Gatehouse,
      terrain,
    );
    assert.equal(insert.mode, 'insert_in_wall');
    assert.equal(insert.splitWallId, 'w-1');
    assert.ok(Math.abs(insert.finalPos.y - terrain(2, 1)) < 1e-6, 'inserted gatehouse must snap to groundY');

    const stack = resolveSmartPlacement(
      { x: 2, y: 2.8, z: 1 },
      { type: 'tower', id: 't-1' },
      NodeShapeType.RoundTower,
      terrain,
    );
    assert.equal(stack.mode, 'stack_on_top');
    assert.ok(Math.abs(stack.finalPos.y - 2.8) < 1e-6);

    const ground = resolveSmartPlacement(
      { x: 4, y: 1.9, z: 0 },
      { type: 'terrain' },
      NodeShapeType.RoundTower,
      terrain,
    );
    assert.equal(ground.mode, 'ground');
    assert.ok(Math.abs(ground.finalPos.y - terrain(4, 0)) < 1e-6);
  });

  it('clampBuildingScale and clampWallDimensions enforce natural sand stability limits', () => {
    // Paper-thin tall wall gets clamped down to natural aspect ratio height
    const thinTall = clampWallDimensions(0.25, 1.6);
    assert.equal(thinTall.width, 0.25);
    assert.ok(thinTall.height <= 0.25 * 3.5 + 1e-6);

    const hugeWall = clampWallDimensions(2.0, 4.0);
    assert.equal(hugeWall.width, 0.75);
    assert.equal(hugeWall.height, 1.6);

    const tower = clampBuildingScale(NodeShapeType.RoundTower, { x: 0.4, y: 5.0, z: 0.4 });
    assert.equal(tower.x, 0.4);
    assert.ok(tower.y <= 0.4 * 2.5 + 1e-6);
  });

  it('applySnapToPositionAndRotation handles fixed, grid, and free modes', () => {
    const fixed = applySnapToPositionAndRotation(1.13, 2.27, 0.52, 'fixed');
    assert.equal(fixed.x, 1.13);
    assert.equal(fixed.z, 2.27);
    assert.ok(Math.abs(fixed.rotY - Math.PI / 4) < 1e-6);

    const grid = applySnapToPositionAndRotation(1.13, 2.27, 0.52, 'grid', 0.8);
    assert.ok(Math.abs(grid.x - 0.8) < 1e-6);
    assert.ok(Math.abs(grid.z - 2.4) < 1e-6);
    assert.ok(Math.abs(grid.rotY - Math.PI / 4) < 1e-6);

    const free = applySnapToPositionAndRotation(1.13, 2.27, 0.52, 'free');
    assert.equal(free.x, 1.13);
    assert.equal(free.z, 2.27);
    assert.equal(free.rotY, 0.52);
  });

  it('simplifyPathRDP, resampleSmoothCatmullRom, and buildDraftWallPath produce clean smooth paths', () => {
    const jittery = [
      { x: 0, z: 0 },
      { x: 1, z: 0.04 },
      { x: 2, z: -0.03 },
      { x: 3, z: 0.02 },
      { x: 4, z: 0 },
    ];
    const simplified = simplifyPathRDP(jittery, 0.15);
    assert.equal(simplified.length, 2);

    const curvedRaw = [
      { x: 0, z: 0 },
      { x: 1.5, z: 0.8 },
      { x: 3, z: 1.8 },
      { x: 4.5, z: 1.2 },
      { x: 6, z: 0 },
    ];
    const resampled = resampleSmoothCatmullRom(curvedRaw, 0.45, 24);
    assert.ok(resampled.length >= 6);

    const straightDraft = buildDraftWallPath(curvedRaw, 'straight', flatGround);
    assert.ok(straightDraft.every((p) => Math.abs(p.pos.z) < 1e-6));

    const curveDraft = buildDraftWallPath(curvedRaw, 'curve', flatGround);
    assert.ok(curveDraft.some((p) => p.pos.z > 0.8));
    assert.ok(curveDraft[curveDraft.length - 1].arcLen > 6.0);
  });

  it('generateSmartLinkPath trims endpoints to outer node edge offsets and protects gatehouse arches', () => {
    const sideOff = getLinkEdgeOffset('castle_gate', 1, 0, 1, 0);
    const frontOff = getLinkEdgeOffset('castle_gate', 1, 0, 0, 1);
    assert.ok(sideOff > frontOff, 'gatehouse flanking pillar edge offset must exceed front doorway depth offset');

    const towerOff = getLinkEdgeOffset('tower', 1, 0, 1, 0);
    const trimmed = generateSmartLinkPath(
      { position: { x: 0, y: 1, z: 0 }, linkType: 'straight' },
      { position: { x: 6, y: 1, z: 0 }, linkType: 'straight' },
      flatGround,
      12,
      { startOffset: sideOff, endOffset: towerOff },
    );
    assert.ok(
      Math.abs(trimmed[0].pos.x - sideOff) < 1e-4,
      `expected trimmed start x=${sideOff.toFixed(3)}, got ${trimmed[0].pos.x.toFixed(3)}`,
    );
    assert.ok(
      Math.abs(trimmed[trimmed.length - 1].pos.x - (6 - towerOff)) < 1e-4,
      `expected trimmed end x=${(6 - towerOff).toFixed(3)}, got ${trimmed[trimmed.length - 1].pos.x.toFixed(3)}`,
    );
  });

  it('calculateAutoAlignRotation aligns gatehouse flanking towers along wall axis and doorway perpendicular', () => {
    // Wall running along X: atan2(dx=4, dz=0) + PI/2 = PI (towers along X, doorway opens along Z)
    const rotAlongX = calculateAutoAlignRotation({ x: -2, z: 0 }, { x: 2, z: 0 });
    assert.ok(Math.abs(Math.sin(rotAlongX)) < 1e-6, `expected sin(rotAlongX)=0 for X wall, got ${Math.sin(rotAlongX)}`);

    // Wall running along Z: atan2(dx=0, dz=4) + PI/2 = PI/2 (towers along Z, doorway opens along X)
    const rotAlongZ = calculateAutoAlignRotation({ x: 0, z: -2 }, { x: 0, z: 2 });
    assert.ok(Math.abs(rotAlongZ - Math.PI * 0.5) < 1e-6, `expected PI/2 for Z wall, got ${rotAlongZ}`);
  });
});
