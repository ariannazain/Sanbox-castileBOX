import assert from 'node:assert/strict';
import test from 'node:test';
import { VoxelSandField, smin, smax } from './voxelSand';

function makeFlatField() {
  return new VoxelSandField(
    {
      minX: -6,
      maxX: 6,
      minY: -1,
      maxY: 4,
      minZ: -6,
      maxZ: 6,
      voxelSize: 0.25,
      chunkSize: 12,
    },
    () => 0.5,
  );
}

test('smin and smax blend smoothly beyond hard min/max', () => {
  assert.ok(smin(0.2, 0.2, 0.4) < 0.2, 'smin should create smooth negative fillet');
  assert.ok(smax(-0.2, -0.2, 0.4) > -0.2, 'smax should be dual of smin');
  assert.equal(smin(1.0, 2.0, 0), 1.0);
  assert.equal(smax(1.0, 2.0, 0), 2.0);
});

test('untouched flat beach emits zero Surface Nets triangles (no Z-fighting)', () => {
  const field = makeFlatField();
  assert.equal(field.hasAnyEdits(), false);
  const key = field.chunkKey(1, 0, 1);
  const mesh = field.buildChunkMesh(key);
  assert.equal(mesh.triangleCount, 0);
  assert.equal(mesh.positions.length, 0);
});

test('addTower creates solid tapered tower merged smoothly with floor', () => {
  const field = makeFlatField();
  const changed = field.addTower(0, 0.5, 0, 0.85, 2.0, 0.34);
  assert.ok(changed > 20, `expected edited voxels, got ${changed}`);
  assert.ok(field.sampleSDF(0, 1.2, 0) < 0, 'tower interior must be solid (<0)');
  assert.ok(field.sampleSDF(0, 3.2, 0) > 0, 'above tower must be air (>0)');
  const topY = field.sampleTopSurfaceY(0, 0);
  assert.ok(topY !== null && topY > 2.2, `expected top surface > 2.2, got ${topY}`);
});

test('addArch carves a real hollow walk-through tunnel', () => {
  const field = makeFlatField();
  field.addArch(0, 0.5, 0, 2.6, 2.0, 1.0, 0, 0.26);
  // Center opening should be EMPTY AIR (>0)
  assert.ok(field.sampleSDF(0, 1.0, 0) > 0, 'arch interior opening must be air (>0)');
  // Arch crown directly above opening should be SOLID SAND (<0)
  assert.ok(field.sampleSDF(0, 2.25, 0) < 0, 'arch crown above tunnel must be solid (<0)');
  // Left & right pillars should be SOLID SAND (<0)
  assert.ok(field.sampleSDF(-1.05, 1.2, 0) < 0, 'left arch pillar must be solid (<0)');
  assert.ok(field.sampleSDF(1.05, 1.2, 0) < 0, 'right arch pillar must be solid (<0)');
});

test('scoop carves a real hole through a solid sand wall', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 3.2, 0.9, 1.6, 0, 0.24);
  assert.ok(field.sampleSDF(0, 1.2, 0) < 0, 'wall center must start solid');
  field.scoop(0, 1.2, 0, 0.65, 0.1);
  assert.ok(field.sampleSDF(0, 1.2, 0) > 0, 'scooped hole through wall must be air (>0)');
  assert.ok(field.sampleSDF(-1.2, 1.2, 0) < 0, 'distant side of wall remains solid');
});

test('buildChunkMesh produces outward-facing Surface Nets normals', () => {
  const field = makeFlatField();
  field.addTower(0, 0.5, 0, 0.9, 2.0, 0.3);
  const dirty = field.consumeDirtyChunkKeys(64);
  assert.ok(dirty.length > 0, 'tower should mark chunks dirty');

  let totalTris = 0;
  let outwardTris = 0;
  for (const key of dirty) {
    const m = field.buildChunkMesh(key);
    for (let t = 0; t < m.indices.length; t += 3) {
      const a = m.indices[t];
      const b = m.indices[t + 1];
      const c = m.indices[t + 2];
      const ax = m.positions[a * 3], ay = m.positions[a * 3 + 1], az = m.positions[a * 3 + 2];
      const bx = m.positions[b * 3], by = m.positions[b * 3 + 1], bz = m.positions[b * 3 + 2];
      const cx = m.positions[c * 3], cy = m.positions[c * 3 + 1], cz = m.positions[c * 3 + 2];

      const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
      const fx = e1y * e2z - e1z * e2y;
      const fy = e1z * e2x - e1x * e2z;
      const fz = e1x * e2y - e1y * e2x;

      const nx = (m.normals[a * 3] + m.normals[b * 3] + m.normals[c * 3]) / 3;
      const ny = (m.normals[a * 3 + 1] + m.normals[b * 3 + 1] + m.normals[c * 3 + 1]) / 3;
      const nz = (m.normals[a * 3 + 2] + m.normals[b * 3 + 2] + m.normals[c * 3 + 2]) / 3;

      const dot = fx * nx + fy * ny + fz * nz;
      totalTris++;
      if (dot > 0) outwardTris++;
    }
  }
  assert.ok(totalTris > 80, `expected rich mesh (>80 tris), got ${totalTris}`);
  const ratio = outwardTris / totalTris;
  assert.ok(ratio > 0.9, `expected >90% outward normals, got ${(ratio * 100).toFixed(1)}%`);
});

test('erodeAround erodes exposed solid sand face', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.8, 0.9, 1.5, 0, 0.25);
  const before = field.sampleSDF(0, 1.0, 0.4);
  const eroded = field.erodeAround(0, 1.0, 0.65, 1.1, 0.2, 0, -1);
  assert.ok(eroded > 0, 'expected surface voxels to be eroded');
  const after = field.sampleSDF(0, 1.0, 0.4);
  assert.ok(after > before, `expected SDF to increase (erode): before=${before}, after=${after}`);
});

test('stepAngleOfRepose dissolves isolated floating sand speck', () => {
  const field = makeFlatField();
  field.deposit(0, 2.5, 0, 0.16, 0.02);
  field.consumeDirtyChunkKeys(64);
  assert.ok(field.sampleSDF(0, 2.5, 0) < 0, 'floating speck should start solid');
  for (let i = 0; i < 6; i++) {
    field.stepAngleOfRepose(8, 0.25);
  }
  assert.ok(field.sampleSDF(0, 2.5, 0) >= -0.05, 'isolated speck should erode/slump away');
});

test('serializeSparse and loadSparse round-trip sculpted volume', () => {
  const fieldA = makeFlatField();
  fieldA.stampSampleCastle(0, 0);
  const snap = fieldA.serializeSparse();
  assert.ok(snap.entries.length > 0);

  const fieldB = makeFlatField();
  const ok = fieldB.loadSparse(snap);
  assert.equal(ok, true);
  assert.ok(Math.abs(fieldA.sampleSDF(0, 1.0, 0.85) - fieldB.sampleSDF(0, 1.0, 0.85)) < 0.03);
  assert.ok(Math.abs(fieldA.sampleSDF(-1.55, 1.4, 0.7) - fieldB.sampleSDF(-1.55, 1.4, 0.7)) < 0.03);
});

test('addTower with spire produces crisp conical roof peak above parapet', () => {
  const field = makeFlatField();
  field.addTower(0, 0.5, 0, 0.82, 2.0, 0.26, true);
  assert.ok(field.sampleSDF(0, 2.9, 0) < 0, 'spire tip interior should be solid');
  assert.ok(field.sampleSDF(0.65, 2.9, 0) > 0, 'outer air around conical spire should remain empty');
});

test('resolveFloatingSandFall drops disconnected tower chunks while intact arch stays standing', () => {
  const field = makeFlatField();
  // 1) Intact arch anchored by both pillars must NOT collapse
  field.addArch(-2.2, 0.5, 0, 2.4, 1.9, 1.0, 0, 0.24);
  const crownBefore = field.sampleSDF(-2.2, 2.15, 0);
  assert.ok(crownBefore < 0, 'arch crown starts solid');

  // 2) Create a completely floating sand chunk at x=+2.2, y=2.4
  field.deposit(2.2, 2.4, 0, 0.45, 0.05);
  assert.ok(field.sampleSDF(2.2, 2.4, 0) < 0, 'floating chunk starts solid');

  let totalMoved = 0;
  for (let step = 0; step < 12; step++) {
    const res = field.resolveFloatingSandFall(400);
    totalMoved += res.moved;
  }
  assert.ok(totalMoved > 0, 'disconnected floating chunk must fall downward');
  assert.ok(field.sampleSDF(2.2, 2.4, 0) > -0.02, 'original floating position should clear out');
  assert.ok(field.sampleSDF(-2.2, 2.15, 0) < 0, 'grounded arch crown must remain intact');
});

test('erodeSubmerged erodes only lower wet face beneath water height', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.8, 0.8, 2.0, 0, 0.24);
  const botBefore = field.sampleSDF(0, 0.85, 0.35);
  const topBefore = field.sampleSDF(0, 2.1, 0.35);
  const res = field.erodeSubmerged(() => 1.25, 0.14, 500);
  assert.ok(res.eroded > 0, 'submerged base voxels should erode');
  const botAfter = field.sampleSDF(0, 0.85, 0.35);
  const topAfter = field.sampleSDF(0, 2.1, 0.35);
  assert.ok(botAfter > botBefore, `base under waterline should erode: before=${botBefore}, after=${botAfter}`);
  assert.equal(topAfter, topBefore, 'dry upper wall above water should remain untouched');
});

test('erodeRainSurface melts exposed top surface voxels while keeping interior solid', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.6, 0.9, 1.5, 0, 0.24);
  const interiorBefore = field.sampleSDF(0, 1.1, 0);
  let melted = 0;
  for (let i = 0; i < 10; i++) {
    melted += field.erodeRainSurface(1.0, 220);
  }
  assert.ok(melted > 0, 'heavy rain should erode exposed top surface voxels');
  assert.ok(field.sampleSDF(0, 1.1, 0) < 0 && Math.abs(field.sampleSDF(0, 1.1, 0) - interiorBefore) < 0.05, 'deep interior remains solid');
});

test('refreshFloorBaseLocal updates local floor without polluting empty chunks', () => {
  let pitY = 0.5;
  const field = new VoxelSandField(
    {
      minX: -6,
      maxX: 6,
      minY: -1,
      maxY: 4,
      minZ: -6,
      maxZ: 6,
      voxelSize: 0.25,
      chunkSize: 12,
    },
    (x, z) => (x > 2.5 && z > 2.5 ? pitY : 0.5),
  );
  field.addTower(-2.5, 0.5, -2.5, 0.75, 1.5, 0.2);
  const chunksBefore = field.getStats().activeChunks;

  pitY = -0.3;
  field.refreshFloorBaseLocal(4.0, 4.0, 1.2, true);
  assert.equal(field.getStats().activeChunks, chunksBefore, 'empty corner dig must not add empty active chunks');
  assert.ok(field.sampleSDF(4.0, 0.1, 4.0) > 0, 'local floor lowered to -0.3 so y=0.1 becomes air');
  assert.ok(field.sampleSDF(-2.5, 0.2, -2.5) < 0, 'distant solid floor remains untouched');
});

test('fully scooped chunk is pruned from activeChunks when rebuilt', () => {
  const field = makeFlatField();
  field.deposit(0, 2.2, 0, 0.35, 0.04);
  const activeBefore = field.getStats().activeChunks;
  assert.ok(activeBefore > 0, 'deposit creates active chunk(s)');

  // Completely carve away the floating puff
  field.scoop(0, 2.2, 0, 1.1, 0.08);
  const dirty = field.consumeDirtyChunkKeys(64);
  for (const k of dirty) {
    field.buildChunkMesh(k);
  }
  assert.ok(
    field.getStats().activeChunks < activeBefore,
    `expected empty eroded chunks pruned: before=${activeBefore}, after=${field.getStats().activeChunks}`,
  );
});

test('addWall rotates cleanly in radians', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 3.0, 0.6, 1.4, Math.PI / 2, 0.16);
  // Rotated 90deg -> wall extends along Z, narrow along X
  assert.ok(field.sampleSDF(0, 1.1, 1.2) < 0, 'rotated wall should be solid along +Z');
  assert.ok(field.sampleSDF(1.2, 1.1, 0) > 0, 'rotated wall should be empty along +X');
});

test('audit quick-test: slicing straight through middle of tower drops upper section without touching floor', () => {
  const field = makeFlatField();
  field.addTower(0, 0.5, 0, 0.62, 2.5, 0.22, true);
  assert.ok(field.sampleSDF(0, 0.85, 0) < 0, 'base of tower starts solid');
  assert.ok(field.sampleSDF(0, 2.9, 0) < 0, 'upper crown starts solid');

  // Slice cleanly across the mid-section (y=1.75, radius=0.72 => cuts y=1.03..2.47, preserving y=0.85 base & y=2.9 crown)
  field.scoop(0, 1.75, 0, 0.72, 0.03);
  assert.ok(field.sampleSDF(0, 1.75, 0) > 0, 'mid-section cut must be air');
  assert.ok(field.sampleSDF(0, 0.85, 0) < 0, 'base resting on floor must remain intact');
  assert.ok(field.sampleSDF(0, 2.9, 0) < 0, 'upper crown starts solid right after cut');

  let moved = 0;
  for (let s = 0; s < 16; s++) {
    moved += field.resolveFloatingSandFall(400).moved;
  }
  assert.ok(moved > 0, 'severed upper tower must collapse downward');
  assert.ok(field.sampleSDF(0, 2.9, 0) > -0.02, 'original floating crown position must clear out');
});

test('damp cohesive sand resists slumping longer than bone-dry sand', () => {
  const dryField = makeFlatField();
  dryField.deposit(0, 2.4, 0, 0.28, 0.02);
  const wetField = makeFlatField();
  wetField.deposit(0, 2.4, 0, 0.28, 0.02);

  dryField.stepAngleOfRepose(8, 0.22, () => 0.0); // bone-dry
  wetField.stepAngleOfRepose(8, 0.22, () => 0.5); // damp cohesive glue

  const dryAfter = dryField.sampleSDF(0, 2.4, 0);
  const wetAfter = wetField.sampleSDF(0, 2.4, 0);
  assert.ok(dryAfter > wetAfter, `dry sand should slump/erode faster than damp sand: dry=${dryAfter}, wet=${wetAfter}`);
});

test('hasEditedNear ignores distant empty beach corners', () => {
  const field = makeFlatField();
  field.addTower(-3.0, 0.5, -3.0, 0.8, 1.8, 0.25);
  assert.equal(field.hasEditedNear(-3.0, -3.0, 0.8), true, 'overlapping tower chunk must return true');
  assert.equal(field.hasEditedNear(4.5, 4.5, 0.8), false, 'distant empty beach must return false');
});

test('pushOutCircleXZ blocks solid tower walls while letting actors walk through hollow arch', () => {
  const field = makeFlatField();
  field.addTower(-3.0, 0.5, 0, 0.85, 2.0, 0.25);
  field.addArch(2.0, 0.5, 0, 2.6, 2.0, 1.0, 0, 0.22);

  // Inside solid tower -> pushed outward
  const hitTower = field.pushOutCircleXZ(-3.0, 0.35, 0.35, 0.5);
  assert.equal(hitTower.hit, true, 'solid tower must block character');
  assert.ok(Math.hypot(hitTower.x + 3.0, hitTower.z) > 0.35, 'actor pushed outward from tower');

  // Right through center of hollow arch tunnel -> pass-through!
  const hitArch = field.pushOutCircleXZ(2.0, 0, 0.32, 0.5);
  assert.equal(hitArch.hit, false, 'hollow arch tunnel must stay walk-through');
});

test('rebuilding a completely eroded chunk reclaims dead edited voxels so hasAnyEdits resets cleanly', () => {
  const field = makeFlatField();
  field.deposit(0, 2.2, 0, 0.32, 0.04);
  assert.equal(field.hasAnyEdits(), true);
  field.scoop(0, 2.2, 0, 1.2, 0.08);
  const dirty = field.consumeDirtyChunkKeys(64);
  for (const k of dirty) {
    field.buildChunkMesh(k);
  }
  assert.equal(field.hasAnyEdits(), false, 'completely eroded volume must reset editedVoxelCount to 0');
});

test('erodeSubmerged distributes erosion fairly across multiple distant chunks via round-robin', () => {
  const field = makeFlatField();
  field.addWall(-3.0, 0.5, 0, 2.0, 0.8, 1.6, 0, 0.22);
  field.addWall(3.0, 0.5, 0, 2.0, 0.8, 1.6, 0, 0.22);
  const w1Before = field.sampleSDF(-3.0, 0.9, 0.35);
  const w2Before = field.sampleSDF(3.0, 0.9, 0.35);
  // Small budget forces round-robin across chunks across multiple ticks
  for (let t = 0; t < 8; t++) {
    field.erodeSubmerged(() => 1.3, 0.08, 60);
  }
  const w1After = field.sampleSDF(-3.0, 0.9, 0.35);
  const w2After = field.sampleSDF(3.0, 0.9, 0.35);
  assert.ok(w1After > w1Before, 'first wall should erode');
  assert.ok(w2After > w2Before, 'second distant wall should also receive fair wave erosion');
});



