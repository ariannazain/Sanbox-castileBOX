import test from 'node:test';
import assert from 'node:assert/strict';
import { FluidGrid2D } from './fluidGrid.ts';

function makeSlopedBeachGrid(): FluidGrid2D {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  // Smooth coastal beach slope: inland (-Z) rises dry above seaLevel=0, ocean (+Z) drops deep below 0
  g.beginObstacleSync((_x, z) => -z * 0.14);
  g.endObstacleSync();
  g.resetToSeaLevel(0);
  return g;
}

test('solid obstacle creates a drier wave shadow behind it and accumulates run-up/foam in front', () => {
  const g = makeSlopedBeachGrid();
  // Stamp a solid rock/breakwater right at x=0, z=2.5 (in shallow surf)
  g.beginObstacleSync((_x, z) => -z * 0.14);
  g.stampSolidCircle(0, 2.5, 1.5);
  g.endObstacleSync();

  const seaBaseline = g.sample(0, 0.2).depth;
  g.injectWave({ height: 0.95, momentum: 18, power: 1.4, isBore: false });

  for (let s = 0; s < 55; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0, chop: 0.2, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }

  const leeShadowDepth = g.sample(0, -0.2).depth;
  const openLaneDepth = g.sample(6.5, -0.2).depth;
  assert.ok(g.sample(0, 0.2).shadow > 0.2, 'leeward area behind solid rock should register sheltered shadow');
  assert.ok(
    leeShadowDepth < openLaneDepth + 0.02 && leeShadowDepth <= seaBaseline + 0.35,
    `expected leeward shadow (${leeShadowDepth.toFixed(3)}) to stay calmer than open lane (${openLaneDepth.toFixed(3)})`,
  );

  // Check seaward face shows runup/foam energy from blocking the wave
  let maxFrontFoam = 0;
  for (let s = 0; s < 20; s++) {
    const f = g.sample(0, 4.3);
    maxFrontFoam = Math.max(maxFrontFoam, f.foam, f.runup);
    g.step({ dt: 0.025, elapsed: 2 + s * 0.025, seaLevel: 0, chop: 0.2, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  assert.ok(maxFrontFoam > 0.01, `expected foam/runup energy on seaward side of rock, got ${maxFrontFoam}`);
});

test('stronger waves carry more momentum and climb farther inland than gentle waves', () => {
  const gentle = makeSlopedBeachGrid();
  const strong = makeSlopedBeachGrid();

  gentle.injectWave({ height: 0.35, momentum: 4, power: 0.4 });
  strong.injectWave({ height: 1.35, momentum: 28, power: 1.6, isBore: true });

  for (let s = 0; s < 75; s++) {
    const t = s * 0.03;
    gentle.step({ dt: 0.03, elapsed: t, seaLevel: 0, chop: 0.1, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
    strong.step({ dt: 0.03, elapsed: t, seaLevel: 0, chop: 0.1, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }

  let maxGentleInlandZ = 99;
  let maxStrongInlandZ = 99;
  for (let j = 0; j < gentle.nz; j++) {
    const z = gentle.cellZ(j);
    if (gentle.sample(0, z).depth > 0.04) maxGentleInlandZ = Math.min(maxGentleInlandZ, z);
    if (strong.sample(0, z).depth > 0.04) maxStrongInlandZ = Math.min(maxStrongInlandZ, z);
  }
  assert.ok(
    maxStrongInlandZ < maxGentleInlandZ - 0.5,
    `expected strong wave (z=${maxStrongInlandZ.toFixed(2)}) to push farther inland than gentle wave (z=${maxGentleInlandZ.toFixed(2)})`,
  );
});

test('dug trench fills naturally with neighboring seawater', () => {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  // Flat shore with a low carved trench channel leading from sea (z=1..6) inland to z=-1.5
  const terrain = (x: number, z: number) => {
    const base = -z * 0.12;
    if (Math.abs(x) < 1.2 && z > -2.0 && z < 2.0) return -0.45;
    return base;
  };
  g.beginObstacleSync(terrain);
  g.endObstacleSync();
  // Start with seaLevel = 0 only filling seaward half manually, trench initially dry
  g.resetToSeaLevel(0);
  const dryIdx = g.idx(20, 18); // inside trench around z=-1
  g.depth[dryIdx] = 0;
  g.surface[dryIdx] = g.ground[dryIdx];

  for (let s = 0; s < 35; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0, chop: 0.1, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  assert.ok(g.sample(0, -1.0).depth > 0.15, 'carved trench should flood from adjacent seawater');
});

test('fluid grid remains strictly finite and non-negative under extreme storm/tsunami impulses', () => {
  const g = makeSlopedBeachGrid();
  g.beginObstacleSync((_x, z) => -z * 0.14);
  g.stampSolidBox(-2, 1.5, 1.5, 0.8);
  g.stampPermeableCircle(3, 1.5, 1.8, 0.65);
  g.endObstacleSync();

  for (let s = 0; s < 120; s++) {
    if (s % 20 === 0) {
      g.injectWave({ height: 1.9, momentum: 38, power: 2.2, isBore: true });
    }
    g.step({ dt: 0.04, elapsed: s * 0.04, seaLevel: 0.45, chop: 2.0, windX: 0.9, windZ: -0.9, rain: 1.0, stormCrossSea: 1.0 });
  }

  for (let k = 0; k < g.depth.length; k++) {
    assert.ok(Number.isFinite(g.depth[k]), 'depth must remain finite');
    assert.ok(g.depth[k] >= 0, 'depth must never be negative');
    assert.ok(Number.isFinite(g.vx[k]) && Number.isFinite(g.vz[k]), 'velocity must remain finite');
  }
});

test('sampleInto and sampleSurfaceY match sample() across wet, dry, and obstacle cells', () => {
  const g = makeSlopedBeachGrid();
  g.injectWave({ height: 0.75, momentum: 14, power: 1.1 });
  for (let s = 0; s < 20; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0.05, chop: 0.35, windX: 0.2, windZ: -0.1, rain: 0.2, stormCrossSea: 0 });
  }
  const reusable = {
    surfaceY: -999,
    depth: -999,
    lift: -999,
    vx: -999,
    vz: -999,
    foam: -999,
    runup: -999,
    shadow: -999,
  };
  for (const [wx, wz] of [[-5, 6], [0, 0.4], [3.2, -3.5], [7.8, 8.9]]) {
    const ref = g.sample(wx, wz);
    const ret = g.sampleInto(wx, wz, reusable);
    assert.equal(ret, reusable);
    assert.deepEqual(reusable, ref);
    assert.equal(g.sampleSurfaceY(wx, wz), ref.surfaceY);
  }
});

test('perched inland pool above sea level percolates into dry sand while sea-level trench stays filled', () => {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  const terrain = (x: number, z: number) => {
    const base = -z * 0.12;
    // Perched inland hollow sitting well above seaLevel=0
    if (Math.hypot(x + 4, z + 5) < 1.8) return 0.35;
    // Deep trench connected below seaLevel=0
    if (Math.abs(x - 4) < 1.2 && z > -2.0 && z < 2.0) return -0.45;
    return base;
  };
  g.beginObstacleSync(terrain);
  g.endObstacleSync();
  g.resetToSeaLevel(0);

  // Drop a stranded water puddle inside the perched inland hollow
  g.addDisturbance(-4, -5, 1.4, 0.14, 0);
  const startPool = g.sample(-4, -5).depth;
  assert.ok(startPool > 0.08, `expected initial perched pool > 0.08, got ${startPool}`);

  for (let s = 0; s < 160; s++) {
    g.step({ dt: 0.04, elapsed: s * 0.04, seaLevel: 0, chop: 0.05, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  const endPool = g.sample(-4, -5).depth;
  const trenchDepth = g.sample(4, -1.0).depth;
  assert.ok(
    endPool < startPool * 0.25,
    `expected perched inland pool (${endPool.toFixed(3)}) to drain sharply from ${startPool.toFixed(3)}`,
  );
  assert.ok(trenchDepth > 0.25, `expected sea-level trench (${trenchDepth.toFixed(3)}) to remain flooded`);
});

test('water placed on higher ground flows naturally downhill along a diagonal carved channel', () => {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  // Smooth diagonal chute sloping from upper-left (-5, -5) down to lower-right (+4, +4)
  const terrain = (x: number, z: number) => {
    const base = 0.9 - (x + z) * 0.05;
    // Distance from diagonal line x == z
    const distDiag = Math.abs(x - z) * Math.SQRT1_2;
    const channelCarve = distDiag < 1.8 ? (1 - distDiag / 1.8) * 0.38 : 0;
    return base - channelCarve;
  };
  g.beginObstacleSync(terrain);
  g.endObstacleSync();
  g.resetToSeaLevel(-2.0); // keep terrain dry initially

  // Pour water at the high end (-4, -4)
  g.addDisturbance(-4, -4, 1.5, 0.42, 0);
  const startDownstream = g.sample(1.5, 1.5).depth;
  assert.equal(startDownstream, 0, 'downstream basin should start dry');

  let peakDownstream = 0;
  for (let s = 0; s < 140; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: -2.0, chop: 0.0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
    peakDownstream = Math.max(peakDownstream, g.sample(1.5, 1.5).depth);
  }
  assert.ok(
    peakDownstream > 0.03,
    `expected water to flow downhill along diagonal channel to downstream point (peak=${peakDownstream.toFixed(4)})`,
  );
});

test('heavy rain adds real water volume to a dry inland beach basin', () => {
  const g = new FluidGrid2D({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, nx: 25, nz: 25 });
  g.beginObstacleSync((x, z) => (Math.hypot(x, z) < 1.8 ? 0.2 : 0.8));
  g.endObstacleSync();
  g.resetToSeaLevel(-1.0); // completely dry
  assert.equal(g.sample(0, 0).depth, 0);

  for (let s = 0; s < 120; s++) {
    g.step({ dt: 0.04, elapsed: s * 0.04, seaLevel: -1.0, chop: 0.2, windX: 0, windZ: 0, rain: 1.0, stormCrossSea: 0 });
  }
  assert.ok(g.sample(0, 0).depth > 0.04, `expected storm rain to fill basin, got ${g.sample(0, 0).depth}`);
});

test('higher water viscosity damps wave velocity faster than thin low-viscosity water', () => {
  const thin = makeSlopedBeachGrid();
  const thick = makeSlopedBeachGrid();

  thin.injectWave({ height: 0.9, momentum: 18, power: 1.2 });
  thick.injectWave({ height: 0.9, momentum: 18, power: 1.2 });

  for (let s = 0; s < 40; s++) {
    const t = s * 0.03;
    thin.step({ dt: 0.03, elapsed: t, seaLevel: 0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, viscosity: 0.15 });
    thick.step({ dt: 0.03, elapsed: t, seaLevel: 0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, viscosity: 0.95 });
  }

  let thinSpeed = 0;
  let thickSpeed = 0;
  for (let k = 0; k < thin.vx.length; k++) {
    thinSpeed += Math.hypot(thin.vx[k], thin.vz[k]);
    thickSpeed += Math.hypot(thick.vx[k], thick.vz[k]);
  }
  assert.ok(
    thinSpeed > thickSpeed,
    `expected thin water total speed (${thinSpeed.toFixed(2)}) > thick viscous water (${thickSpeed.toFixed(2)})`,
  );
});

test('diagonal flow beside solid walls conserves water volume without leaking into solids', () => {
  const g = new FluidGrid2D({ minX: -5, maxX: 5, minZ: -5, maxZ: 5, nx: 21, nz: 21 });
  g.beginObstacleSync(() => 0.0);
  for (let i = 7; i <= 13; i++) {
    g.stampSolidBox(g.cellX(i), g.cellZ(7), 0.2, 0.2);
    g.stampSolidBox(g.cellX(i), g.cellZ(13), 0.2, 0.2);
  }
  for (let j = 7; j <= 13; j++) {
    g.stampSolidBox(g.cellX(7), g.cellZ(j), 0.2, 0.2);
    g.stampSolidBox(g.cellX(13), g.cellZ(j), 0.2, 0.2);
  }
  g.endObstacleSync();
  g.resetToSeaLevel(-2.0);

  for (let j = 8; j <= 12; j++) {
    for (let i = 8; i <= 12; i++) {
      const k = g.idx(i, j);
      g.depth[k] = 0.5;
      g.surface[k] = g.ground[k] + 0.5;
    }
  }
  g.ground[g.idx(10, 10)] = -0.35;
  g.surface[g.idx(10, 10)] = 0.15;

  let startVol = 0;
  for (let k = 0; k < g.depth.length; k++) startVol += g.depth[k];

  for (let s = 0; s < 60; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: -2.0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }

  let endVol = 0;
  for (let k = 0; k < g.depth.length; k++) endVol += g.depth[k];
  for (let j = 0; j < g.nz; j++) {
    for (let i = 0; i < g.nx; i++) {
      const k = g.idx(i, j);
      if (g.solid[k]) {
        assert.equal(g.depth[k], 0, 'solid cell must never accumulate depth');
      }
      if (i < 7 || i > 13 || j < 7 || j > 13) {
        assert.equal(g.depth[k], 0, 'water must not leak diagonally through sealed solid walls');
      }
    }
  }
  assert.ok(endVol > 0 && endVol <= startVol, 'sealed volume must stay positive and bounded');
});

test('high dry hilltop rock does not cast full wave shadow band inland', () => {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  g.beginObstacleSync(() => 1.2);
  g.stampSolidCircle(0, 2.0, 1.2);
  g.endObstacleSync();
  assert.equal(g.sample(0, 0.0).shadow, 0, 'dry hilltop obstacle should not cast marine wave shadow');
});

test('injectWave clamps crest depth and momentum safely', () => {
  const g = makeSlopedBeachGrid();
  g.injectWave({ height: 50, momentum: 500, power: 5, isBore: true });
  for (let k = 0; k < g.depth.length; k++) {
    assert.ok(g.depth[k] <= 6.5, `depth (${g.depth[k]}) must be clamped <= 6.5`);
  }
});

test('startSustainedSurge builds a broad rolling bore without vertical needle spikes or drained rear edge', () => {
  const g = makeSlopedBeachGrid();
  g.startSustainedSurge({ height: 1.5, duration: 1.8, bandDepthZ: 4.0, power: 1.6 });

  let maxPeak = -Infinity;
  let edgeDepthAt1s = 0;
  let midOceanLiftAt1_2s = 0;
  let midOceanLiftAt2s = 0;
  const edgeJ = g.nz - 1;
  const midI = Math.floor(g.nx / 2);

  for (let s = 1; s <= 120; s++) {
    const dt = 0.02;
    g.step({ dt, elapsed: s * dt, seaLevel: 0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
    for (let j = 0; j < g.nz; j++) {
      const k = g.idx(midI, j);
      if (g.surface[k] > maxPeak) maxPeak = g.surface[k];
    }
    if (s === 50) {
      edgeDepthAt1s = g.depth[g.idx(midI, edgeJ)];
    }
    if (s === 60) {
      midOceanLiftAt1_2s = g.sample(0, 6.0).surfaceY;
    }
    if (s === 100) {
      midOceanLiftAt2s = g.sample(0, 3.0).surfaceY;
    }
  }

  assert.ok(maxPeak > 1.0 && maxPeak < 3.6, `expected bounded rolling bore peak (${maxPeak.toFixed(2)}m)`);
  assert.ok(edgeDepthAt1s > 1.5, `expected seaward edge to remain full during surge (${edgeDepthAt1s.toFixed(2)}m)`);
  assert.ok(midOceanLiftAt1_2s > 0.65, `expected rolling wall at z=6.0 at t=1.2s (${midOceanLiftAt1_2s.toFixed(2)}m)`);
  assert.ok(midOceanLiftAt2s > 0.35, `expected bore crest advancing to z=3.0 at t=2.0s (${midOceanLiftAt2s.toFixed(2)}m)`);
});

test('applyDrawbackPull accelerates ocean water seaward (+Z)', () => {
  const g = makeSlopedBeachGrid();
  for (let s = 0; s < 20; s++) {
    g.applyDrawbackPull(0.85, 0.02);
    g.step({ dt: 0.02, elapsed: s * 0.02, seaLevel: -0.25, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  let sumVz = 0;
  let count = 0;
  for (let j = Math.floor(g.nz * 0.55); j < g.nz - 2; j++) {
    for (let i = 2; i < g.nx - 2; i++) {
      const k = g.idx(i, j);
      if (g.depth[k] > 0.1) {
        sumVz += g.vz[k];
        count++;
      }
    }
  }
  assert.ok(count > 0 && sumVz / count > 0.05, `expected positive seaward avg vz (${(sumVz / Math.max(1, count)).toFixed(3)})`);
});

test('interactWithWater pushes velocity and raises ripples along drag direction', () => {
  const g = makeSlopedBeachGrid();
  const baseDepth = g.sample(0, 5.0).depth;
  const hit = g.interactWithWater(0, 5.0, 1.0, -0.5, 1.65, 0.72);
  assert.equal(hit, true, 'expected open water interaction to succeed');
  const s = g.sample(0, 5.0);
  assert.ok(s.vx > 0.15, `expected positive vx push from rightward drag, got ${s.vx.toFixed(3)}`);
  assert.ok(s.vz < -0.05, `expected negative vz push from inland drag, got ${s.vz.toFixed(3)}`);
  assert.ok(s.depth >= baseDepth, 'expected water depth at interaction site to stay full or lift');

  // Dry inland spot should return false without disturbing dry sand
  const dryHit = g.interactWithWater(0, -8.0, 1.0, 0, 1.2, 0.6);
  assert.equal(dryHit, false, 'expected dry land interaction to return false');
});

test('sun-driven evaporation drains shallow perched water faster in sunlight than at night or in shadow', () => {
  const makeShallowPool = (inShadow: boolean) => {
    const g = new FluidGrid2D({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, nx: 25, nz: 25 });
    g.beginObstacleSync((x, z) => (Math.hypot(x, z) < 2.2 ? 0.45 : 1.0));
    g.endObstacleSync();
    g.resetToSeaLevel(0.40);
    for (let j = 0; j < g.nz; j++) {
      for (let i = 0; i < g.nx; i++) {
        const k = g.idx(i, j);
        if (Math.hypot(g.cellX(i), g.cellZ(j)) < 2.2) {
          g.depth[k] = 0.16;
          g.surface[k] = g.ground[k] + 0.16;
        }
        if (inShadow) g.shadow[k] = 1.0;
      }
    }
    return g;
  };

  const sunny = makeShallowPool(false);
  const night = makeShallowPool(false);
  const shaded = makeShallowPool(true);

  for (let s = 0; s < 35; s++) {
    const t = s * 0.03;
    sunny.step({ dt: 0.03, elapsed: t, seaLevel: 0.40, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, sunIntensity: 1.0 });
    night.step({ dt: 0.03, elapsed: t, seaLevel: 0.40, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, sunIntensity: 0.0 });
    shaded.step({ dt: 0.03, elapsed: t, seaLevel: 0.40, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, sunIntensity: 1.0 });
  }

  const sunnyD = sunny.sample(0, 0).depth;
  const nightD = night.sample(0, 0).depth;
  const shadedD = shaded.sample(0, 0).depth;
  assert.ok(sunnyD > 0.01 && nightD > 0.01 && shadedD > 0.01, `expected non-empty pools (${sunnyD.toFixed(4)}, ${nightD.toFixed(4)}, ${shadedD.toFixed(4)})`);
  assert.ok(sunnyD < nightD, `expected sunny shallow pool (${sunnyD.toFixed(4)}) to evaporate faster than night (${nightD.toFixed(4)})`);
  assert.ok(sunnyD < shadedD, `expected sunny shallow pool (${sunnyD.toFixed(4)}) to evaporate faster than shaded (${shadedD.toFixed(4)})`);
});

test('dual-phase swash and vorticity confinement remain finite and generate eddy foam beside obstacles', () => {
  const g = makeSlopedBeachGrid();
  g.beginObstacleSync((_x, z) => -z * 0.14);
  g.stampSolidCircle(0, 3.0, 1.3);
  g.endObstacleSync();

  g.injectWave({ height: 1.1, momentum: 20, power: 1.4, isBore: false });
  let maxFlankFoam = 0;
  for (let s = 0; s < 90; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0, chop: 0.35, windX: 0.25, windZ: -0.1, rain: 0, stormCrossSea: 0, sunIntensity: 0.9 });
    maxFlankFoam = Math.max(maxFlankFoam, g.sample(1.9, 3.0).foam, g.sample(-1.9, 3.0).foam);
  }

  for (let k = 0; k < g.depth.length; k++) {
    assert.ok(Number.isFinite(g.depth[k]) && g.depth[k] >= 0, 'depth must stay finite and non-negative');
    assert.ok(Number.isFinite(g.vx[k]) && Number.isFinite(g.vz[k]), 'velocities must stay finite');
    assert.ok(Math.abs(g.vx[k]) <= 9.01 && Math.abs(g.vz[k]) <= 9.01, 'velocities must remain bounded');
  }
  assert.ok(maxFlankFoam > 0.02, `expected eddy/swirl foam along obstacle flanks, got ${maxFlankFoam.toFixed(4)}`);
});

test('addDisturbance keeps cached surface[] synced with updated depth[] immediately', () => {
  const g = makeSlopedBeachGrid();
  const k = g.idx(20, 20);
  const beforeY = g.surface[k];
  g.addDisturbance(g.cellX(20), g.cellZ(20), 1.4, 0.35, 0.2);
  assert.ok(g.surface[k] > beforeY + 0.25, `expected surface (${g.surface[k]}) to rise immediately above ${beforeY}`);
  assert.equal(g.surface[k], g.ground[k] + g.depth[k], 'surface[k] must equal ground[k] + depth[k]');
});

test('overhead shade from umbrellas slows shallow evaporation above sea level', () => {
  const makeBasin = (withUmbrella: boolean) => {
    const g = new FluidGrid2D({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, nx: 25, nz: 25 });
    g.beginObstacleSync((x, z) => (Math.hypot(x, z) < 2.2 ? 0.45 : 1.0));
    if (withUmbrella) g.stampShadeCircle(0, 0, 2.0, 0.9);
    g.endObstacleSync();
    g.resetToSeaLevel(0.40);
    for (let j = 0; j < g.nz; j++) {
      for (let i = 0; i < g.nx; i++) {
        const k = g.idx(i, j);
        if (Math.hypot(g.cellX(i), g.cellZ(j)) < 2.2) {
          g.depth[k] = 0.16;
          g.surface[k] = g.ground[k] + 0.16;
        }
      }
    }
    return g;
  };

  const open = makeBasin(false);
  const underUmbrella = makeBasin(true);
  for (let s = 0; s < 35; s++) {
    const t = s * 0.03;
    open.step({ dt: 0.03, elapsed: t, seaLevel: 0.40, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, sunIntensity: 1.0 });
    underUmbrella.step({ dt: 0.03, elapsed: t, seaLevel: 0.40, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0, sunIntensity: 1.0 });
  }
  assert.ok(
    underUmbrella.sample(0, 0).depth > open.sample(0, 0).depth,
    `expected shaded umbrella pool (${underUmbrella.sample(0, 0).depth.toFixed(4)}) to retain more water than sunlit (${open.sample(0, 0).depth.toFixed(4)})`,
  );
});

test('pumpWater adds directional volume and inland flux into dry channels', () => {
  const g = new FluidGrid2D({ minX: -10, maxX: 10, minZ: -10, maxZ: 10, nx: 41, nz: 41 });
  g.beginObstacleSync((x, z) => (Math.abs(x) < 1.8 && z > -4.0 && z < 0.0 ? 0.0 : 0.6));
  g.endObstacleSync();
  g.resetToSeaLevel(-0.5);
  for (let s = 0; s < 25; s++) {
    g.pumpWater(0, -1.5, 0, -1, 1.4, 1.0, 0.03);
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: -0.5, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  const after = g.sample(0, -1.5);
  const d1 = g.sample(0, -2.5);
  const d2 = g.sample(0, -3.5);
  assert.ok(d1.depth > 0.05 && d2.depth > 0.05, `expected pumpWater to fill downstream channel (d1=${d1.depth.toFixed(4)}, d2=${d2.depth.toFixed(4)})`);
  assert.ok(after.vz < -0.5 && d1.vz < -0.5, `expected strong inland velocity (at=${after.vz.toFixed(2)}, d1=${d1.vz.toFixed(2)})`);
  assert.ok(d1.foam > 0.25, `expected churning pump stream foam, got ${d1.foam.toFixed(2)}`);
});

test('sediment transport picks up sand under strong flow, advects, deposits, and conserves total mass', () => {
  const g = makeSlopedBeachGrid();
  g.injectWave({ height: 1.25, momentum: 28, power: 1.5, isBore: true });

  let peakSuspended = 0;
  for (let s = 0; s < 45; s++) {
    g.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0, chop: 0.4, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
    const totS = g.getTotalSuspendedSand();
    const totB = g.getTotalBedDelta();
    if (totS > peakSuspended) peakSuspended = totS;
    assert.ok(
      Math.abs(totS + totB) < 1e-4,
      `mass conservation violated at step ${s}: suspended=${totS.toFixed(6)}, bedDelta=${totB.toFixed(6)}`,
    );
  }
  assert.ok(peakSuspended > 0.05, `expected strong wave to suspend sand, got peak ${peakSuspended.toFixed(4)}`);

  // Calm the fluid and verify suspended sand settles back onto the bed while remaining mass-conserved
  let maxSample = 0;
  for (let j = 0; j < g.nz; j++) {
    for (let i = 0; i < g.nx; i++) {
      maxSample = Math.max(maxSample, g.sampleSedimentAt(g.cellX(i), g.cellZ(j)));
    }
  }
  assert.ok(maxSample > 0, 'sampleSedimentAt should report non-zero turbidity after wave');

  const beforeCalm = g.getTotalSuspendedSand();
  for (let k = 0; k < g.depth.length; k++) {
    g.vx[k] = 0;
    g.vz[k] = 0;
  }
  // Zero flux & flat sea to let sediment settle gently
  const calm = new FluidGrid2D({ minX: -6, maxX: 6, minZ: -6, maxZ: 6, nx: 21, nz: 21 });
  calm.beginObstacleSync(() => -0.5);
  calm.endObstacleSync();
  calm.resetToSeaLevel(0);
  const mid = calm.idx(10, 10);
  calm.suspendedSand[mid] = 0.25;
  calm.bedDelta[mid] = -0.25;
  for (let s = 0; s < 40; s++) {
    calm.step({ dt: 0.03, elapsed: s * 0.03, seaLevel: 0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }
  const afterCalm = calm.getTotalSuspendedSand();
  assert.ok(afterCalm < 0.25, `calm water must deposit suspended sand (${afterCalm.toFixed(4)} < 0.25)`);
  assert.ok(Math.abs(afterCalm + calm.getTotalBedDelta()) < 1e-4, 'settled mass must remain conserved');
  assert.ok(beforeCalm >= 0);

  // resetToSeaLevel clears sediment and bedDelta cleanly
  g.resetToSeaLevel(0);
  assert.equal(g.getTotalSuspendedSand(), 0);
  assert.equal(g.getTotalBedDelta(), 0);
});

test('soft 5-point sediment deposition and wet thermal erosion flatten sharp spikes while conserving mass', () => {
  const g = new FluidGrid2D({ minX: -5, maxX: 5, minZ: -5, maxZ: 5, nx: 21, nz: 21 });
  g.beginObstacleSync(() => -0.6); // submerged deeper than 0.3m so wet thermal erosion uses low talus (0.05)
  g.endObstacleSync();
  g.resetToSeaLevel(0);

  const mid = g.idx(10, 10);
  // Seed a steep single-cell spike in bedDelta plus suspended sediment at center
  g.bedDelta[mid] = 0.45;
  g.suspendedSand[mid] = 0.12;
  const initialTotalMass = g.getTotalBedDelta() + g.getTotalSuspendedSand();

  for (let s = 0; s < 25; s++) {
    g.step({ dt: 0.04, elapsed: s * 0.04, seaLevel: 0, chop: 0, windX: 0, windZ: 0, rain: 0, stormCrossSea: 0 });
  }

  const finalTotalMass = g.getTotalBedDelta() + g.getTotalSuspendedSand();
  const neighborSum =
    g.bedDelta[g.idx(9, 10)] +
    g.bedDelta[g.idx(11, 10)] +
    g.bedDelta[g.idx(10, 9)] +
    g.bedDelta[g.idx(10, 11)];

  assert.ok(
    Math.abs(finalTotalMass - initialTotalMass) < 1e-4,
    `expected mass conservation: initial=${initialTotalMass.toFixed(5)}, final=${finalTotalMass.toFixed(5)}`,
  );
  assert.ok(g.bedDelta[mid] < 0.25, `expected steep center spike to slump sharply below 0.25, got ${g.bedDelta[mid].toFixed(4)}`);
  assert.ok(neighborSum > 0.15, `expected mass to spread softly into cardinal neighbors, got ${neighborSum.toFixed(4)}`);
});

