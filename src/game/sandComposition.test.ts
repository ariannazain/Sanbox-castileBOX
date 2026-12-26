import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_MACRO_SPAWN_CHANCE,
  SEDIMENT_KINDS,
  SEDIMENT_PROFILES,
  pickSedimentKind,
  sampleSedimentSpec,
  shouldSpawnMacroSediment,
} from './sandComposition';
import { VoxelMaterial } from './voxelSand';

function makeRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('all macro sediment sizes stay drastically smaller than legacy 0.17 clumps', () => {
  for (const kind of SEDIMENT_KINDS) {
    const prof = SEDIMENT_PROFILES[kind];
    assert.ok(prof.minSize > 0 && prof.maxSize <= 0.06, `${kind} max size must stay <= 0.06, got ${prof.maxSize}`);
    assert.ok(prof.maxAge <= 12, `${kind} should sink/merge back quickly, got maxAge=${prof.maxAge}`);
  }
  assert.ok(DEFAULT_MACRO_SPAWN_CHANCE >= 0.1 && DEFAULT_MACRO_SPAWN_CHANCE <= 0.18);
});

test('pickSedimentKind follows beach sediment weights (pebble > coral > shell > rare glass/organic)', () => {
  const rng = makeRng(1337);
  const counts: Record<string, number> = { pebble: 0, coral: 0, shell: 0, sea_glass: 0, organic: 0 };
  const n = 5000;
  for (let i = 0; i < n; i++) {
    counts[pickSedimentKind(rng, VoxelMaterial.DrySand)]++;
  }
  assert.ok(counts.pebble > counts.coral, 'pebbles should outnumber coral rubble');
  assert.ok(counts.coral > counts.shell, 'coral rubble should outnumber shell shards');
  assert.ok(counts.shell > counts.sea_glass, 'shell shards should outnumber rare sea glass');
  assert.ok(counts.sea_glass > 0 && counts.organic > 0, 'rare components should still appear');
});

test('source VoxelMaterial steers debris composition (Wood floats as organic, Rock yields stone/coral rubble)', () => {
  const rng = makeRng(99);
  for (let i = 0; i < 40; i++) {
    assert.equal(pickSedimentKind(rng, VoxelMaterial.Wood), 'organic', 'wood splinters must float as organic');
  }
  let rockHard = 0;
  for (let i = 0; i < 400; i++) {
    const k = pickSedimentKind(rng, VoxelMaterial.Rock);
    if (k === 'pebble' || k === 'coral') rockHard++;
  }
  assert.ok(rockHard > 350, `Rock debris should be overwhelmingly pebble/coral rubble, got ${rockHard}/400`);
});

test('shouldSpawnMacroSediment emits only ~10-15% of erosion events and sampleSedimentSpec stays within bounds', () => {
  const rng = makeRng(7);
  let spawned = 0;
  for (let i = 0; i < 2000; i++) {
    if (shouldSpawnMacroSediment(DEFAULT_MACRO_SPAWN_CHANCE, rng)) spawned++;
  }
  const ratio = spawned / 2000;
  assert.ok(ratio > 0.1 && ratio < 0.19, `expected ~14% spawn rate, got ${(ratio * 100).toFixed(1)}%`);

  const spec = sampleSedimentSpec('sea_glass', rng);
  assert.equal(spec.profile.opacity < 1, true, 'sea glass should be translucent/frosted');
  assert.ok(spec.size >= spec.profile.minSize && spec.size <= spec.profile.maxSize);
});
