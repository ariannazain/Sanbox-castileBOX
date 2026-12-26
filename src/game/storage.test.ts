import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSnapshot, saveAutoSnapshotResult, loadAutoSnapshot } from './storage.ts';
import { VoxelMaterial } from './voxelSand.ts';

function withMockLocalStorage(fn: () => void): void {
  const store = new Map<string, string>();
  const mock = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };
  const prev = (globalThis as { localStorage?: unknown }).localStorage;
  (globalThis as { localStorage?: unknown }).localStorage = mock;
  try {
    fn();
  } finally {
    if (prev === undefined) delete (globalThis as { localStorage?: unknown }).localStorage;
    else (globalThis as { localStorage?: unknown }).localStorage = prev;
  }
}

test('storage round-trips voxelSand.materials plus erosionEnabled, waterViscosity, and bottlesFound', () => {
  withMockLocalStorage(() => {
    const snap = buildSnapshot({
      label: 'Test Save',
      mode: 'sandbox',
      dioramaSize: 'medium',
      lushness: 'lush',
      sandPalette: 'tropical',
      coins: 200,
      wave: 1,
      bestWave: 1,
      keepHp: 260,
      maxKeepHp: 260,
      season: 'summer',
      timeOfDay: 'noon',
      tools: { shovel: 1, bucket: 1, mallet: 1, bell: 1 },
      grid: [],
      erosionEnabled: false,
      waterViscosity: 0.8,
      bottlesFound: 5,
      voxelSand: {
        minX: -4,
        minY: -1,
        minZ: -4,
        voxelSize: 0.25,
        nx: 16,
        ny: 12,
        nz: 16,
        entries: [10, -25, 25, -40, 40, -10],
        materials: [VoxelMaterial.WetSand, VoxelMaterial.Rock, VoxelMaterial.Reinforced],
      },
    });
    assert.equal(saveAutoSnapshotResult(snap), 'ok');
    const loaded = loadAutoSnapshot();
    assert.ok(loaded, 'expected snapshot to reload cleanly');
    assert.equal(loaded.erosionEnabled, false);
    assert.equal(loaded.waterViscosity, 0.8);
    assert.equal(loaded.bottlesFound, 5);
    assert.deepEqual(loaded.voxelSand?.materials, [
      VoxelMaterial.WetSand,
      VoxelMaterial.Rock,
      VoxelMaterial.Reinforced,
    ]);
  });
});
