import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFireFlicker,
  computeFractureImpulses,
  computeSeaSprayEmission,
  fractureMassFactor,
  generateMarineSnowSpecs,
  seededRand,
} from './vfxPhysics';

test('computeFractureImpulses fans shards radially and respects mass scaling', () => {
  const stoneShards = computeFractureImpulses(6, 'stone', 3.0, seededRand(11));
  const leafShards = computeFractureImpulses(6, 'leaf', 3.0, seededRand(11));
  assert.equal(stoneShards.length, 6);
  assert.ok(fractureMassFactor('stone') > fractureMassFactor('wood'));
  assert.ok(fractureMassFactor('wood') > fractureMassFactor('leaf'));

  const avgSpeed = (list: typeof stoneShards) =>
    list.reduce((sum, s) => sum + Math.hypot(s.vx, s.vz), 0) / list.length;
  assert.ok(
    avgSpeed(leafShards) > avgSpeed(stoneShards),
    'light leaf shards should fan outward faster than heavy stone shards',
  );
  // Ensure shards span multiple quadrants (not all clumped in one corner)
  const hasPosX = stoneShards.some((s) => s.vx > 0.2);
  const hasNegX = stoneShards.some((s) => s.vx < -0.2);
  const hasPosZ = stoneShards.some((s) => s.vz > 0.2);
  const hasNegZ = stoneShards.some((s) => s.vz < -0.2);
  assert.ok(hasPosX && hasNegX && hasPosZ && hasNegZ, 'fracture shards should scatter across all 4 quadrants');
});

test('computeFireFlicker stays lively in calm dry weather and extinguishes under heavy rain', () => {
  const dry = computeFireFlicker(1.2, 3, 0.2, -0.1, 0.0, false);
  const dry2 = computeFireFlicker(1.55, 3, 0.2, -0.1, 0.0, false);
  const torrential = computeFireFlicker(1.2, 3, 0.2, -0.1, 1.0, false);
  assert.equal(dry.visible, true);
  assert.ok(dry.intensity > 1.0);
  assert.notEqual(dry.intensity, dry2.intensity, 'flame flicker should vary smoothly over time');
  assert.equal(torrential.visible, false);
  assert.equal(torrential.intensity, 0);
});

test('generateMarineSnowSpecs keeps every particle strictly inside underwater bounds', () => {
  const bounds = { halfW: 11, shoreZ: 1.5, maxZ: 11, minY: -2.0, waterLevel: 0.14 };
  const specs = generateMarineSnowSpecs(120, bounds, 77);
  assert.equal(specs.length, 120);
  let bubbleCount = 0;
  for (const s of specs) {
    assert.ok(Math.abs(s.x) <= bounds.halfW, `x=${s.x} outside diorama`);
    assert.ok(s.z >= bounds.shoreZ && s.z <= bounds.maxZ, `z=${s.z} outside ocean zone`);
    assert.ok(s.y >= bounds.minY && s.y < bounds.waterLevel, `y=${s.y} above water surface`);
    if (s.isBubble) bubbleCount++;
  }
  assert.ok(bubbleCount > 15 && bubbleCount < 60, `expected balanced bubble ratio, got ${bubbleCount}/120`);
});

test('computeSeaSprayEmission scales smoothly with sea state, wave power, and wind', () => {
  const calm = computeSeaSprayEmission('calm', 'gentle', 0.1);
  const mod = computeSeaSprayEmission('moderate', 'normal', 0.35);
  const storm = computeSeaSprayEmission('high', 'storm', 0.9);
  assert.ok(calm.energy < mod.energy && mod.energy < storm.energy);
  assert.ok(calm.interval > mod.interval && mod.interval > storm.interval);
});
