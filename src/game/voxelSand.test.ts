import assert from 'node:assert/strict';
import test from 'node:test';
import { VoxelMaterial, VoxelSandField, smin, smax } from './voxelSand';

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

test('sampleGradient computes smooth unit-length interpolated normals on curved sand dome', () => {
  const field = makeFlatField();
  field.addDome(0, 0.5, 0, 1.35, 0.12);
  const [nx, ny, nz] = field.sampleGradient(0.82, 1.28, 0.0);
  const len = Math.hypot(nx, ny, nz);
  assert.ok(Math.abs(len - 1.0) < 0.01, `expected unit normal length ~1, got ${len}`);
  assert.ok(nx > 0.5 && ny > 0.3, `expected outward-up gradient on +X slope, got (${nx.toFixed(2)}, ${ny.toFixed(2)}, ${nz.toFixed(2)})`);
  assert.ok(Math.abs(nz) < 0.15, `expected near-zero Z component on X axis, got ${nz.toFixed(2)}`);
});

test('buildChunkMesh suppresses flat coplanar floor double-sheets and tucks transition skirts below floor', () => {
  const field = makeFlatField();
  field.addTower(0, 0.5, 0, 0.85, 1.8, 0.28);
  const dirty = field.consumeDirtyChunkKeys(64);
  let tuckedCount = 0;
  let flatReferencedTriCount = 0;
  for (const key of dirty) {
    const m = field.buildChunkMesh(key);
    const seen = new Set<number>();
    for (let t = 0; t < m.indices.length; t += 3) {
      const a = m.indices[t];
      const b = m.indices[t + 1];
      const c = m.indices[t + 2];
      seen.add(a);
      seen.add(b);
      seen.add(c);
      const flatVerts = [a, b, c].filter(
        (vi) => Math.abs(m.positions[vi * 3 + 1] - 0.5) < 0.004 && m.normals[vi * 3 + 1] > 0.96,
      );
      if (flatVerts.length === 3) flatReferencedTriCount++;
    }
    for (const vi of seen) {
      const y = m.positions[vi * 3 + 1];
      if (y < 0.495 && y > 0.46) tuckedCount++;
    }
  }
  assert.ok(tuckedCount > 0, 'expected transition skirt vertices tucked slightly beneath floorY=0.5');
  assert.equal(flatReferencedTriCount, 0, 'expected zero emitted flat coplanar floor double-sheet triangles');
});

test('buildChunkMesh stays outward-wound and finite after scooping floor-level pit', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.8, 0.8, 1.6, 0, 0.22);
  field.scoop(0, 0.62, 0.35, 0.62, 0.06);
  const dirty = field.consumeDirtyChunkKeys(64);
  let totalTris = 0;
  for (const key of dirty) {
    const m = field.buildChunkMesh(key);
    totalTris += m.triangleCount;
    for (let i = 0; i < m.normals.length; i += 3) {
      const len = Math.hypot(m.normals[i], m.normals[i + 1], m.normals[i + 2]);
      assert.ok(Number.isFinite(len) && Math.abs(len - 1.0) < 0.02, `expected finite unit normal, got ${len}`);
    }
  }
  assert.ok(totalTris > 50, `expected carved wall+pit triangles > 50, got ${totalTris}`);
});

test('fullTerrain mode builds complete beach surface clamped to diorama bounds with Taubin smoothing', () => {
  const field = new VoxelSandField(
    {
      minX: -4.25,
      maxX: 4.25,
      minY: -2.0,
      maxY: 3.0,
      minZ: -4.25,
      maxZ: 4.25,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      clipMinX: -4.0,
      clipMaxX: 4.0,
      clipMinZ: -4.0,
      clipMaxZ: 4.0,
      floorMinY: -1.6,
    },
    (_x, z) => (z < 0 ? 0.8 : -0.6),
  );
  const dirty = field.consumeDirtyChunkKeys(256);
  assert.ok(dirty.length > 0, 'fullTerrain should queue all surface chunks on startup');
  let totalTris = 0;
  let outwardTris = 0;
  for (const key of dirty) {
    const m = field.buildChunkMesh(key);
    for (let i = 0; i < m.positions.length; i += 3) {
      assert.ok(m.positions[i] >= -4.001 && m.positions[i] <= 4.001, `X out of clip bounds: ${m.positions[i]}`);
      assert.ok(m.positions[i + 2] >= -4.001 && m.positions[i + 2] <= 4.001, `Z out of clip bounds: ${m.positions[i + 2]}`);
    }
    for (let t = 0; t < m.indices.length; t += 3) {
      const a = m.indices[t];
      const b = m.indices[t + 1];
      const c = m.indices[t + 2];
      const ax = m.positions[a * 3], ay = m.positions[a * 3 + 1], az = m.positions[a * 3 + 2];
      const bx = m.positions[b * 3], by = m.positions[b * 3 + 1], bz = m.positions[b * 3 + 2];
      const cx = m.positions[c * 3], cy = m.positions[c * 3 + 1], cz = m.positions[c * 3 + 2];
      const fx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
      const fy = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
      const fz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      const nx = (m.normals[a * 3] + m.normals[b * 3] + m.normals[c * 3]) / 3;
      const ny = (m.normals[a * 3 + 1] + m.normals[b * 3 + 1] + m.normals[c * 3 + 1]) / 3;
      const nz = (m.normals[a * 3 + 2] + m.normals[b * 3 + 2] + m.normals[c * 3 + 2]) / 3;
      totalTris++;
      if (fx * nx + fy * ny + fz * nz > 0) outwardTris++;
    }
  }
  assert.ok(totalTris > 400, `expected rich full beach terrain (>400 tris), got ${totalTris}`);
  assert.ok(outwardTris / totalTris > 0.94, `expected >94% outward normals, got ${(outwardTris / totalTris * 100).toFixed(1)}%`);
});

test('flatten and smooth 3D tools reshape surface and keep heightCache accurate', () => {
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
      fullTerrain: true,
    },
    () => 0.5,
  );
  field.deposit(0, 1.4, 0, 0.95, 0.14);
  const peakBefore = field.sampleSurfaceY(0, 0);
  assert.ok(peakBefore > 1.8, `expected mound peak > 1.8, got ${peakBefore}`);

  const smoothed = field.smooth(0, peakBefore, 0, 1.6, 0.75);
  assert.ok(smoothed > 0, 'smooth should adjust curved ridge voxels');
  const peakAfterSmooth = field.sampleSurfaceY(0, 0);
  assert.ok(peakAfterSmooth <= peakBefore + 0.01, 'smooth should soften peak without blowing it up');

  for (let i = 0; i < 6; i++) {
    field.flatten(0, 0, 0.7, 1.8, 0.85);
  }
  const peakAfterFlatten = field.sampleSurfaceY(0, 0);
  assert.ok(peakAfterFlatten < peakBefore - 0.5, `flatten should lower mound significantly: before=${peakBefore}, after=${peakAfterFlatten}`);
});

test('collapseThinShards removes fragile 1-voxel crust while preserving thick arch pillars', () => {
  const field = makeFlatField();
  // 1) Thick arch on the left (must stay standing!)
  field.addArch(-2.2, 0.5, 0, 2.5, 2.0, 1.0, 0, 0.24);
  // 2) Tiny 1-voxel horizontal shard/speck floating on the right (must collapse!)
  field.deposit(2.4, 2.2, 0, 0.20, 0.01);
  assert.ok(field.sampleSDF(2.4, 2.2, 0) < 0, 'thin shard starts solid');

  let totalCollapsed = 0;
  for (let i = 0; i < 10; i++) {
    totalCollapsed += field.collapseThinShards(8, 0.32).collapsed;
  }
  assert.ok(totalCollapsed > 0, 'expected fragile thin shard to erode/collapse');
  assert.ok(field.sampleSDF(2.4, 2.2, 0) >= -0.02, 'thin shard should disappear after collapse');
  assert.ok(field.sampleSDF(-2.2, 2.25, 0) < 0, 'thick arch crown must remain solid');
});

test('fullTerrain resolveFloatingSandFall drops wall disconnected over a dug pit (no stale floorBase anchor)', () => {
  const field = new VoxelSandField(
    {
      minX: -4,
      maxX: 4,
      minY: -1.5,
      maxY: 3.5,
      minZ: -4,
      maxZ: 4,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      floorMinY: -1.2,
    },
    () => 0.8,
  );
  // Build a narrow pillar/blob right above the beach floor, then scoop a deep pit cleanly beneath it
  field.deposit(0, 1.85, 0, 0.58, 0.06);
  field.scoop(0, 0.55, 0, 0.85, 0.03);
  assert.ok(field.sampleSDF(0, 1.85, 0) < 0, 'top cap starts solid above pit');
  assert.ok(field.sampleSDF(0, 0.55, 0) > 0, 'pit underneath is hollow air');

  let movedTotal = 0;
  for (let i = 0; i < 6; i++) {
    movedTotal += field.resolveFloatingSandFall(400).moved;
  }
  assert.ok(movedTotal > 0, 'disconnected sand hovering over a dug pit in fullTerrain must fall');
});

test('applyFloorDeltaCircle conserves mass with a rim berm and respects breakwater shielding', () => {
  const field = new VoxelSandField(
    {
      minX: -5,
      maxX: 5,
      minY: -1.5,
      maxY: 3.5,
      minZ: -5,
      maxZ: 5,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      floorMinY: -1.2,
    },
    () => 0.6,
  );
  const rimBefore = field.sampleSurfaceY(1.25, 0);
  field.applyFloorDeltaCircle(0, 0, 1.1, -0.45, { depositBerm: true });
  const centerAfter = field.sampleSurfaceY(0, 0);
  const rimAfter = field.sampleSurfaceY(1.25, 0);
  assert.ok(centerAfter < 0.45, `digging should lower pit center (${centerAfter.toFixed(3)})`);
  assert.ok(rimAfter > rimBefore + 0.005, `berm lip should rise (${rimBefore.toFixed(3)} -> ${rimAfter.toFixed(3)})`);

  // Breakwater shield = 0.15 should dramatically reduce erosion depth compared to unshielded
  const shieldedBefore = field.sampleSurfaceY(3.0, 0);
  field.applyFloorDeltaCircle(3.0, 0, 0.8, -0.4, { shieldAt: () => 0.15 });
  const shieldedDrop = shieldedBefore - field.sampleSurfaceY(3.0, 0);
  const unshieldedDrop = 0.6 - centerAfter;
  assert.ok(shieldedDrop < unshieldedDrop * 0.45, 'breakwater shield must strongly reduce erosion');
});

test('erodeSubmerged protects flat seabed under calm waves and damp cohesion slows shard collapse', () => {
  const field = new VoxelSandField(
    {
      minX: -4,
      maxX: 4,
      minY: -1.5,
      maxY: 3.5,
      minZ: -4,
      maxZ: 4,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      floorMinY: -1.2,
    },
    () => 0.2,
  );
  // Touch seabed slightly so it is marked edited, then run calm submerged erosion (rate < 0.032)
  field.applyFloorDeltaCircle(0, 0, 0.8, -0.02);
  const floorBefore = field.sampleSurfaceY(0, 0);
  for (let i = 0; i < 6; i++) {
    field.erodeSubmerged(() => 0.9, 0.012, 200);
  }
  const floorAfter = field.sampleSurfaceY(0, 0);
  assert.ok(
    Math.abs(floorAfter - floorBefore) < 0.05,
    `calm waves should not endlessly hollow seabed (${floorBefore.toFixed(3)} -> ${floorAfter.toFixed(3)})`,
  );

  // Damp cohesive sand crumbles slower than dry sand in collapseThinShards
  const dry = makeFlatField();
  const damp = makeFlatField();
  dry.deposit(0, 2.2, 0, 0.20, 0.01);
  damp.deposit(0, 2.2, 0, 0.20, 0.01);
  dry.collapseThinShards(8, 0.18, () => 0.0);
  damp.collapseThinShards(8, 0.18, () => 0.5);
  assert.ok(
    dry.sampleSDF(0, 2.2, 0) > damp.sampleSDF(0, 2.2, 0),
    'dry fragile shard should erode faster than cohesive damp shard',
  );
});

test('isArchHollowAt detects hollow tunnel space beneath voxel sand arch', () => {
  const field = makeFlatField();
  field.addArch(0, 0.5, 0, 2.8, 2.2, 1.0, 0, 0.24);
  assert.equal(field.isArchHollowAt(0, 0, 0.65), true, 'center of arch above floor should register hollow tunnel');
});

test('open-air ceiling margin prevents flat open hollow bowls when stacking near maxY', () => {
  const field = new VoxelSandField(
    {
      minX: -4,
      maxX: 4,
      minY: -1.5,
      maxY: 3.0,
      minZ: -4,
      maxZ: 4,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      floorMinY: -1.2,
    },
    () => 0.4,
  );
  // Repeatedly deposit right up to the ceiling boundary
  for (let i = 0; i < 6; i++) {
    field.deposit(0, 2.95, 0, 1.1, 0.12);
    field.depositSoft(1.2, 2.95, 0, 1.0, 0.85, false);
  }
  assert.ok(field.sampleSDF(0, 2.99, 0) > 0.15, 'top boundary at maxY must remain open air (no flat open bowl)');
  assert.ok(field.sampleSDF(1.2, 2.99, 0) > 0.15, 'depositSoft must also keep top boundary open air');
});

test('scoopSoft carves progressively with smooth falloff instead of instant 1-frame removal', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.8, 1.2, 1.8, 0, 0.2);
  const before = field.sampleSDF(0, 1.1, 0.0);
  assert.ok(before < -0.25, 'wall center starts deeply solid');
  field.scoopSoft(0, 1.1, 0.0, 0.75, 0.22);
  const afterOne = field.sampleSDF(0, 1.1, 0.0);
  assert.ok(afterOne > before, 'scoopSoft must reduce density incrementally');
  assert.ok(afterOne < 0.0, 'single soft pass should not blast away deep wall core instantaneously');
  for (let i = 0; i < 4; i++) {
    field.scoopSoft(0, 1.1, 0.0, 0.75, 0.28);
  }
  assert.ok(field.sampleSDF(0, 1.1, 0.0) > 0.0, 'repeated soft passes smoothly hollow the core');
});

test('isOverhangAt detects hollowed beach caves and collapseThinShards crumbles thin floor shelves', () => {
  const field = new VoxelSandField(
    {
      minX: -4,
      maxX: 4,
      minY: -1.5,
      maxY: 3.5,
      minZ: -4,
      maxZ: 4,
      voxelSize: 0.25,
      chunkSize: 12,
      fullTerrain: true,
      floorMinY: -1.2,
    },
    () => 0.6,
  );
  // Carve sideways under the flat beach floor, leaving a ~2-voxel thin horizontal shelf above air
  field.scoop(0, -0.35, 0, 0.68, 0.03);
  assert.equal(field.isOverhangAt(0, 0), true, 'column with cave beneath must report overhang');
  const before = field.sampleSDF(0, 0.25, 0);
  let totalCollapsed = 0;
  for (let i = 0; i < 8; i++) {
    totalCollapsed += field.collapseThinShards(12, 0.22).collapsed;
  }
  const after = field.sampleSDF(0, 0.25, 0);
  assert.ok(totalCollapsed > 0 && after > before, 'thin undermined beach floor shelf must crumble downward');
});

test('erodeSubmerged strictly skips dry sentinel (-999) cells', () => {
  const field = makeFlatField();
  field.addTower(0, 0.5, 0, 0.85, 2.0, 0.25);
  const before = field.sampleSDF(0, 0.9, 0.75);
  const res = field.erodeSubmerged(() => -999, 0.12, 400);
  assert.equal(res.eroded, 0, 'dry inland tower must receive zero submerged wave erosion');
  assert.equal(field.sampleSDF(0, 0.9, 0.75), before, 'dry inland SDF must stay untouched');
});

test('VoxelMaterial matrix protects Rock from rain & calm waves and orders Dry < Wet < Reinforced resistance', () => {
  const dryField = makeFlatField();
  const wetField = makeFlatField();
  const reinfField = makeFlatField();
  const rockField = makeFlatField();

  dryField.addWall(0, 0.5, 0, 2.4, 0.9, 1.6, 0, 0.2, VoxelMaterial.DrySand);
  wetField.addWall(0, 0.5, 0, 2.4, 0.9, 1.6, 0, 0.2, VoxelMaterial.WetSand);
  reinfField.addWall(0, 0.5, 0, 2.4, 0.9, 1.6, 0, 0.2, VoxelMaterial.Reinforced);
  rockField.addWall(0, 0.5, 0, 2.4, 0.9, 1.6, 0, 0.2, VoxelMaterial.Rock);

  const rockBefore = rockField.sampleSDF(0, 0.9, 0.35);
  const rockCalm = rockField.erodeSubmerged(() => 1.5, 0.015, 200);
  const rockRain = rockField.erodeRainSurface(1.0, 200);
  assert.equal(rockCalm.eroded, 0, 'rock wall must be immune to calm waves');
  assert.equal(rockRain, 0, 'rock wall must be immune to rain erosion');
  assert.equal(rockField.sampleSDF(0, 0.9, 0.35), rockBefore, 'rock SDF untouched by rain & calm waves');

  const d0 = dryField.sampleSDF(0, 0.9, 0.35);
  const w0 = wetField.sampleSDF(0, 0.9, 0.35);
  const r0 = reinfField.sampleSDF(0, 0.9, 0.35);
  dryField.erodeSubmerged(() => 1.5, 0.08, 300);
  wetField.erodeSubmerged(() => 1.5, 0.08, 300);
  reinfField.erodeSubmerged(() => 1.5, 0.08, 300);
  const dLoss = dryField.sampleSDF(0, 0.9, 0.35) - d0;
  const wLoss = wetField.sampleSDF(0, 0.9, 0.35) - w0;
  const rLoss = reinfField.sampleSDF(0, 0.9, 0.35) - r0;
  assert.ok(dLoss > wLoss && wLoss > rLoss, `expected Dry(${dLoss.toFixed(3)}) > Wet(${wLoss.toFixed(3)}) > Reinforced(${rLoss.toFixed(3)})`);

  // Sparse save/load round-trips materialType cleanly
  const snap = rockField.serializeSparse();
  const restored = makeFlatField();
  assert.equal(restored.loadSparse(snap), true);
  assert.equal(restored.getMaterialAt(0, 1.0, 0), VoxelMaterial.Rock, 'restored wall must preserve Rock material');
});

test('dampAndReinforceSphere upgrades DrySand to WetSand and applyRakeGrooves carves deeper along-shore', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.0, 0.9, 1.6, 0, 0.2, VoxelMaterial.DrySand);
  assert.equal(field.getMaterialAt(0, 1.0, 0), VoxelMaterial.DrySand);

  const upgraded = field.dampAndReinforceSphere(0, 1.0, 0, 0.9);
  assert.ok(upgraded > 0, 'sprayer should upgrade DrySand voxels to WetSand');
  assert.equal(field.getMaterialAt(0, 1.0, 0), VoxelMaterial.WetSand, 'sprayed wall core should become WetSand');

  // Sprayed unedited beach sand must also be marked edited & survive sparse save/load
  const beach = new VoxelSandField(
    { minX: -3, maxX: 3, minY: -1, maxY: 2.5, minZ: -3, maxZ: 3, voxelSize: 0.25, chunkSize: 12, fullTerrain: true, floorMinY: -0.9 },
    () => 0.4,
  );
  assert.equal(beach.getMaterialAt(0, 0.25, 0), VoxelMaterial.DrySand);
  assert.ok(beach.dampAndReinforceSphere(0, 0.25, 0, 0.75) > 0);
  assert.ok(beach.hasAnyEdits(), 'sprayed unedited beach voxels must be flagged edited for save/undo');
  const savedBeach = beach.serializeSparse();
  const restoredBeach = new VoxelSandField(
    { minX: -3, maxX: 3, minY: -1, maxY: 2.5, minZ: -3, maxZ: 3, voxelSize: 0.25, chunkSize: 12, fullTerrain: true, floorMinY: -0.9 },
    () => 0.4,
  );
  assert.equal(restoredBeach.loadSparse(savedBeach), true);
  assert.equal(restoredBeach.getMaterialAt(0, 0.25, 0), VoxelMaterial.WetSand, 'sprayed beach must stay WetSand after sparse reload');

  // Rake along-shore (dirX=1, dirZ=0) vs cross-shore (dirX=0, dirZ=1) on separate fullTerrain fields
  const makeFull = () =>
    new VoxelSandField(
      {
        minX: -4,
        maxX: 4,
        minY: -1.5,
        maxY: 3.0,
        minZ: -4,
        maxZ: 4,
        voxelSize: 0.2,
        chunkSize: 12,
        fullTerrain: true,
        floorMinY: -1.2,
      },
      () => 0.6,
    );
  const along = makeFull();
  const cross = makeFull();
  const alongChanged = along.applyRakeGrooves(0, 0, 1, 0, 1.0, 0.08);
  const crossChanged = cross.applyRakeGrooves(0, 0, 0, 1, 1.0, 0.08);
  assert.ok(alongChanged > 0 && crossChanged > 0, 'both rake passes should carve sand voxels');

  let alongMaxDelta = 0;
  let crossMaxDelta = 0;
  for (let d = -0.8; d <= 0.8; d += 0.05) {
    alongMaxDelta = Math.max(alongMaxDelta, Math.abs(along.sampleSDF(0, 0.6, d) - (0.6 - 0.6)));
    crossMaxDelta = Math.max(crossMaxDelta, Math.abs(cross.sampleSDF(d, 0.6, 0) - (0.6 - 0.6)));
  }
  assert.ok(
    alongMaxDelta > crossMaxDelta,
    `expected along-shore rake delta (${alongMaxDelta.toFixed(4)}) > cross-shore (${crossMaxDelta.toFixed(4)})`,
  );

  // Wind resistance lookup must inspect the solid surface voxel (not empty air above topY)
  const windField = makeFlatField();
  windField.addWall(0, 0.5, 0, 2.0, 0.9, 1.4, 0, 0.2, VoxelMaterial.Rock);
  assert.equal(
    windField.getSurfaceWindFactor(0, 0),
    0.0,
    'rock wall top must report wind resistance 0.0 rather than reading DrySand air voxel above',
  );
  windField.addWall(2.5, 0.5, 0, 1.6, 0.9, 1.4, 0, 0.2, VoxelMaterial.Reinforced);
  assert.ok(
    windField.getSurfaceWindFactor(2.5, 0) < 0.1,
    'reinforced wall top must report strong wind resistance',
  );
});

test('reference sandcastle & Kastil voxel builders emit solid volumes, hollow tunnels, and finite meshes', () => {
  const field = makeFlatField();
  // 02. Square Tower
  assert.ok(field.addSquareTower(-3.2, 0.5, -2.6, 0.78, 1.9, 0) > 20);
  assert.ok(field.sampleSDF(-3.2, 1.2, -2.6) < 0, 'square tower core must be solid');
  assert.ok(field.sampleSDF(-3.2, 2.9, -2.6) > 0, 'air above square tower must be empty');

  // 06. Cone Spire
  assert.ok(field.addConeSpire(0, 0.5, -2.8, 0.88, 2.0) > 20);
  assert.ok(field.sampleSDF(0, 1.1, -2.8) < 0, 'cone spire lower core must be solid');
  assert.ok(field.sampleSDF(0.85, 2.1, -2.8) > 0, 'cone spire must taper sharply upward');

  // 05. Arched Gateway (hollow pass-through)
  assert.ok(field.addArchedGateway(3.1, 0.5, -2.6, 3.2, 1.9, 0.95, 0) > 20);
  assert.ok(field.sampleSDF(3.1, 0.95, -2.6) > 0, 'arched gateway opening must be hollow air');
  assert.ok(field.sampleSDF(3.1, 1.95, -2.6) < 0, 'arched gateway bridge crown must be solid');

  // Bridge (hollow arch beneath deck)
  assert.ok(field.addBridge(-2.8, 0.5, 2.2, 2.6, 1.25, 1.4, 0) > 20);
  assert.ok(field.sampleSDF(-2.8, 0.82, 2.2) > 0, 'bridge underside opening must be hollow air');
  assert.ok(field.sampleSDF(-2.8, 1.42, 2.2) < 0, 'bridge deck must be solid');

  // Stairs (rising from +Z to -Z)
  assert.ok(field.addStairs(0.6, 0.5, 2.2, 1.5, 1.8, 1.25, 0) > 20);
  assert.ok(field.sampleSDF(0.6, 0.8, 1.55) < 0, 'upper back step of stairs must be solid');
  assert.ok(field.sampleSDF(0.6, 1.55, 2.85) > 0, 'front lower stair approach must stay open air');

  // Fort (multi-tower fortress on a fresh field)
  const fortField = makeFlatField();
  assert.ok(fortField.addFort(0, 0.5, 0, 0, 0.95) > 100);
  assert.ok(fortField.sampleSDF(0, 1.5, 0) < 0, 'fort central spire keep must be solid');

  // Verify Surface Nets mesh extraction produces finite non-empty geometry for all shapes
  for (const f of [field, fortField]) {
    const dirty = f.consumeDirtyChunkKeys(128);
    let totalTris = 0;
    for (const key of dirty) {
      const mesh = f.buildChunkMesh(key);
      totalTris += mesh.triangleCount;
      for (let i = 0; i < mesh.normals.length; i += 3) {
        const len = Math.hypot(mesh.normals[i], mesh.normals[i + 1], mesh.normals[i + 2]);
        assert.ok(Number.isFinite(len) && len > 0.9, `expected finite unit normal, got ${len}`);
      }
    }
    assert.ok(totalTris > 120, `expected rich voxel castle mesh (>120 tris), got ${totalTris}`);
  }
});

test('Dual Contouring with split hard normals produces crisp crease edges on FineCastleStamp molds', async () => {
  const { FineCastleStamp } = await import('./voxelSand');

  // Verify ALL 6 reference objects build fast, high-res, sharp-normal meshes
  const kinds = ['tower', 'square_tower', 'wall', 'sand_pyramid', 'castle_gate', 'cone_spire'] as const;
  for (const kind of kinds) {
    const stamp = new FineCastleStamp({
      id: `test-${kind}`,
      kind,
      wx: 0,
      baseY: 0.5,
      wz: 0,
      rotY: 0,
      scale: 1,
      stackLevel: 1,
    });
    const mesh = stamp.buildMergedMesh();
    assert.ok(mesh.triangleCount > 600, `expected high-res fine mesh for ${kind} (>600 tris), got ${mesh.triangleCount}`);
    for (let i = 0; i < mesh.normals.length; i += 3) {
      const len = Math.hypot(mesh.normals[i], mesh.normals[i + 1], mesh.normals[i + 2]);
      assert.ok(Number.isFinite(len) && Math.abs(len - 1.0) < 0.02, `expected unit normal on ${kind}, got ${len}`);
    }

    // For architectural boxed molds (wall, square_tower, sand_pyramid, castle_gate), verify Split Hard Normals
    // created multiple crisp normals sharing the same crease vertex position!
    if (kind === 'square_tower' || kind === 'wall' || kind === 'sand_pyramid') {
      const posNormals = new Map<string, Array<[number, number, number]>>();
      let splitCreaseFound = false;
      for (let v = 0; v < mesh.positions.length / 3; v++) {
        const key = `${mesh.positions[v * 3].toFixed(4)},${mesh.positions[v * 3 + 1].toFixed(4)},${mesh.positions[v * 3 + 2].toFixed(4)}`;
        const nx = mesh.normals[v * 3];
        const ny = mesh.normals[v * 3 + 1];
        const nz = mesh.normals[v * 3 + 2];
        const prev = posNormals.get(key);
        if (prev) {
          for (const [px, py, pz] of prev) {
            if (px * nx + py * ny + pz * nz < 0.72) {
              splitCreaseFound = true;
              break;
            }
          }
          prev.push([nx, ny, nz]);
        } else {
          posNormals.set(key, [[nx, ny, nz]]);
        }
        if (splitCreaseFound) break;
      }
      assert.equal(splitCreaseFound, true, `expected split hard crease normals on ${kind}`);
    }

    // Verify arched gateway preserves a real hollow pass-through opening at fine resolution
    if (kind === 'castle_gate') {
      assert.ok(stamp.field.sampleSDF(0, 1.0, 0) > 0, 'fine castle_gate opening must be hollow air');
      assert.ok(stamp.field.sampleSDF(0, 2.0, 0) < 0, 'fine castle_gate crown must be solid sand');
    }
  }

  // Verify live shovel carving works directly on FineCastleStamp
  const wallStamp = new FineCastleStamp({
    id: 'test-carve-wall',
    kind: 'wall',
    wx: 0,
    baseY: 0.5,
    wz: 0,
    rotY: 0,
    scale: 1,
    stackLevel: 1,
  });
  wallStamp.buildMergedMesh();
  assert.ok(wallStamp.field.sampleSDF(0, 1.1, 0) < 0, 'fine wall core starts solid');
  const carved = wallStamp.scoop(0, 1.1, 0, 0.55, 0.02);
  assert.ok(carved > 20, 'scoop should carve high-res wall voxels');
  assert.ok(wallStamp.field.sampleSDF(0, 1.1, 0) > 0, 'scooped fine wall center must become hollow air');
});

test('stepAngleOfRepose spreads slumped sand into diagonal-down neighbors for conical piles', () => {
  const field = makeFlatField();
  // Create a steep unsupported sand speck directly above solid beach floor level so it slumps sideways
  const cx = 0;
  const cy = 2.0;
  const cz = 0;
  field.deposit(cx, cy, cz, 0.22, 0.01);
  // Seed a solid base right beneath so straight-below is blocked/lowered and diagonal-down cells must receive sand
  field.deposit(cx, cy - 0.25, cz, 0.16, 0.01);
  const diagBefore = field.sampleSDF(cx + 0.25, cy - 0.25, cz);
  const diagNegBefore = field.sampleSDF(cx - 0.25, cy - 0.25, cz);

  let adjusted = 0;
  for (let i = 0; i < 6; i++) {
    adjusted += field.stepAngleOfRepose(8, 0.28, () => 0.0);
  }
  assert.ok(adjusted > 0, 'expected unsupported steep sand to relax during stepAngleOfRepose');
  const diagAfter = field.sampleSDF(cx + 0.25, cy - 0.25, cz);
  const diagNegAfter = field.sampleSDF(cx - 0.25, cy - 0.25, cz);
  assert.ok(
    diagAfter < diagBefore || diagNegAfter < diagNegBefore,
    `expected sand mass to spill laterally into diagonal-down neighbors (${diagBefore.toFixed(3)}->${diagAfter.toFixed(3)}, ${diagNegBefore.toFixed(3)}->${diagNegAfter.toFixed(3)})`,
  );
});

test('final carveArchHole pass clears overlapping wall straight out of a gatehouse opening', async () => {
  const { getGatehouseArchHoleSpec } = await import('./voxelSand');
  const field = makeFlatField();
  field.addArchedGateway(0, 0.5, 0, 3.55, 2.08, 1.02, 0, 0.1);
  // Deliberately print a solid wall RIGHT THROUGH the gatehouse opening
  field.addWall(0, 0.5, 0, 4.4, 0.85, 1.45, 0, 0.1);
  assert.ok(field.sampleSDF(0, 1.0, 0) < 0, 'wall link temporarily fills gatehouse doorway');

  const spec = getGatehouseArchHoleSpec({
    id: 'gate-1',
    kind: 'castle_gate',
    wx: 0,
    baseY: 0.5,
    wz: 0,
    rotY: 0,
    scale: 1,
    stackLevel: 1,
  });
  assert.ok(spec, 'castle_gate must provide an arch hole spec');
  const carved = field.carveArchHole(
    spec.wx,
    spec.baseY,
    spec.wz,
    spec.archHalfW,
    spec.archWallH,
    spec.halfDepth,
    spec.rotY,
  );
  assert.ok(carved > 0, 'carveArchHole must remove blocking wall voxels');
  assert.ok(field.sampleSDF(0, 1.0, 0) > 0, 'gatehouse doorway center must be 100% hollow air after final carve pass');
  assert.ok(field.sampleSDF(0, 2.0, 0) < 0, 'gatehouse arch crown above opening must stay solid');
});

test('mass-conserving erodeRainSurface lowers crest while flaring base skirt outward', () => {
  const field = makeFlatField();
  field.addBucketMold(0, 0.5, 0, 0.72, 1.25, 0.08);
  const sampleUpperRimSum = () => {
    let s = 0;
    for (const [rx, rz] of [
      [0, 0],
      [0.5, 0],
      [-0.5, 0],
      [0, 0.5],
      [0, -0.5],
      [0.35, 0.35],
      [-0.35, -0.35],
    ]) {
      s += field.sampleSDF(rx, 1.65, rz);
      s += field.sampleSDF(rx, 1.4, rz);
    }
    return s;
  };
  const sampleBaseApronSum = () => {
    let s = 0;
    for (const r of [0.75, 1.0, 1.25]) {
      for (const [ux, uz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [0.707, 0.707],
        [-0.707, 0.707],
        [0.707, -0.707],
        [-0.707, -0.707],
      ]) {
        s += field.sampleSDF(ux * r, 0.75, uz * r);
      }
    }
    return s;
  };
  const topBefore = sampleUpperRimSum();
  const skirtBefore = sampleBaseApronSum();
  let overflow = 0;
  let totalEroded = 0;
  for (let i = 0; i < 40; i++) {
    totalEroded += field.erodeRainSurface(1.0, 320, {
      conserveMass: true,
      centerX: 0,
      centerZ: 0,
      onOverflowDeposit: (_wx, _wz, m) => {
        overflow += m;
      },
    });
  }
  const topAfter = sampleUpperRimSum();
  const skirtAfter = sampleBaseApronSum();
  assert.ok(totalEroded > 0, `expected rain to erode bucket mold (eroded=${totalEroded})`);
  assert.ok(
    topAfter > topBefore,
    `crest should melt downward (${topBefore.toFixed(3)} -> ${topAfter.toFixed(3)}, eroded=${totalEroded})`,
  );
  assert.ok(
    skirtAfter < skirtBefore || overflow > 0,
    `expected rain slumping to flare base skirt outward or emit overflow mound (skirt=${skirtBefore.toFixed(3)}->${skirtAfter.toFixed(3)}, overflow=${overflow.toFixed(3)})`,
  );
});

test('mass-conserving erodeSubmerged sweeps washed sand down-current and reports overflow', () => {
  const field = makeFlatField();
  field.addWall(0, 0.5, 0, 2.8, 0.9, 1.8, 0, 0.12);
  let overflowTotal = 0;
  let sumDepositZ = 0;
  let depositCount = 0;
  const res = field.erodeSubmerged(() => 1.35, 0.12, 420, {
    conserveMass: true,
    driftX: 0.4,
    driftZ: 1.0,
    onOverflowDeposit: (_wx, wz, m) => {
      overflowTotal += m;
      sumDepositZ += wz;
      depositCount++;
    },
  });
  assert.ok(res.eroded > 0, 'expected submerged voxels to erode');
  assert.ok(
    res.deposited > 0 || res.overflowMass > 0,
    `expected washed sand to be redeposited locally or via overflow (dep=${res.deposited}, ovf=${res.overflowMass.toFixed(3)})`,
  );
  if (depositCount > 0) {
    assert.ok(sumDepositZ / depositCount > 0.25, 'overflow sand deposits should drift down-current (+Z)');
    assert.ok(overflowTotal > 0, 'overflow mass must be positive');
  }
});

