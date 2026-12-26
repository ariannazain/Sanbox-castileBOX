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


