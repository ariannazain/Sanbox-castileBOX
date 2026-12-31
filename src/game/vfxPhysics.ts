export type FractureMaterialKind =
  | 'sand'
  | 'rock'
  | 'stone'
  | 'brick'
  | 'wood'
  | 'vessel'
  | 'fabric'
  | 'plastic'
  | 'leaf';

export interface FractureShardImpulse {
  vx: number;
  vy: number;
  vz: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  scaleMul: number;
  offsetX: number;
  offsetY: number;
  offsetZ: number;
}

export interface FireFlickerState {
  intensity: number;
  heightScale: number;
  widthScale: number;
  leanX: number;
  leanZ: number;
  visible: boolean;
}

export interface MarineSnowSpec {
  x: number;
  y: number;
  z: number;
  size: number;
  speed: number;
  phase: number;
  isBubble: boolean;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

/** Deterministic PRNG (Mulberry32) so tests and procedural particle placement stay reproducible. */
export function seededRand(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mass factor per fracture material (heavier shards scatter tighter & spin slower). */
export function fractureMassFactor(kind: FractureMaterialKind): number {
  switch (kind) {
    case 'stone':
      return 1.35;
    case 'brick':
      return 1.25;
    case 'rock':
      return 1.3;
    case 'sand':
      return 0.95;
    case 'wood':
    case 'vessel':
      return 0.78;
    case 'plastic':
      return 0.52;
    case 'fabric':
    case 'leaf':
      return 0.42;
  }
}

/**
 * Computes radial shockwave shard impulses for destructible props/structures.
 * Shards fan evenly around 360° with jitter, realistic mass/drag scaling, and varied tumble torque.
 */
export function computeFractureImpulses(
  count: number,
  kind: FractureMaterialKind,
  baseSpeed: number,
  rand: () => number = Math.random,
): FractureShardImpulse[] {
  const n = Math.max(0, Math.floor(count));
  const mass = fractureMassFactor(kind);
  const speedScale = clamp(1 / Math.sqrt(mass), 0.72, 1.48);
  const spinScale = clamp(1 / mass, 0.58, 1.85);
  const out: FractureShardImpulse[] = [];

  for (let i = 0; i < n; i++) {
    const sector = (i / Math.max(1, n)) * Math.PI * 2;
    const ang = sector + (rand() - 0.5) * (Math.PI / Math.max(2, n)) * 1.4;
    const radial = baseSpeed * speedScale * (0.58 + rand() * 0.62);
    const upBoost = (kind === 'leaf' || kind === 'fabric' ? 2.4 : 1.55) + rand() * 2.1 * speedScale;
    const ringOff = 0.08 + rand() * 0.34;
    out.push({
      vx: Math.cos(ang) * radial,
      vy: upBoost,
      vz: Math.sin(ang) * radial + 0.15,
      vRotX: (rand() - 0.5) * 9.5 * spinScale,
      vRotY: (rand() - 0.5) * 7.5 * spinScale,
      vRotZ: (rand() - 0.5) * 8.5 * spinScale,
      scaleMul: 0.72 + rand() * 0.56,
      offsetX: Math.cos(ang) * ringOff,
      offsetY: 0.08 + rand() * 0.52,
      offsetZ: Math.sin(ang) * ringOff,
    });
  }
  return out;
}

/**
 * Computes multi-harmonic flickering volumetric fire state reacting smoothly
 * to wind direction/strength and heavy rain suppression.
 */
export function computeFireFlicker(
  elapsed: number,
  seed: number,
  windVecX: number,
  windVecZ: number,
  rainAmt: number,
  isTorch = false,
): FireFlickerState {
  const rainMul = clamp(1 - rainAmt * 0.96, 0, 1);
  if (rainMul <= 0.08) {
    return {
      intensity: 0,
      heightScale: 0,
      widthScale: 0,
      leanX: 0,
      leanZ: 0,
      visible: false,
    };
  }
  const h1 = Math.sin(elapsed * 11.4 + seed * 1.7);
  const h2 = Math.cos(elapsed * 7.3 + seed * 2.9);
  const h3 = Math.sin(elapsed * 19.1 + seed * 0.6);
  const base = isTorch ? 1.72 : 1.92;
  const flicker = Math.max(0.4, base + h1 * 0.28 + h2 * 0.18 + h3 * 0.09);
  return {
    intensity: flicker * rainMul,
    heightScale: rainMul * (0.88 + h1 * 0.12 + h3 * 0.05),
    widthScale: 0.92 + h2 * 0.08,
    leanX: clamp(windVecZ * 0.36, -0.36, 0.36),
    leanZ: clamp(-windVecX * 0.36, -0.36, 0.36),
    visible: true,
  };
}

/**
 * Computes initial underwater marine snow & micro-bubble distribution strictly
 * inside the coastal water volume (below the calm surface and above seabed).
 */
export function generateMarineSnowSpecs(
  count: number,
  bounds: { halfW: number; shoreZ: number; maxZ: number; minY: number; waterLevel: number },
  seed = 505,
): MarineSnowSpec[] {
  const rand = seededRand(seed);
  const n = Math.max(0, Math.floor(count));
  const spanX = Math.max(2, bounds.halfW * 1.88);
  const zStart = bounds.shoreZ + 0.35;
  const zEnd = Math.max(zStart + 0.8, bounds.maxZ - 0.32);
  const yFloor = bounds.minY + 0.12;
  const yCeil = Math.max(yFloor + 0.25, bounds.waterLevel - 0.08);
  const specs: MarineSnowSpec[] = [];

  for (let i = 0; i < n; i++) {
    const isBubble = rand() < 0.28;
    specs.push({
      x: (rand() - 0.5) * spanX,
      y: yFloor + rand() * (yCeil - yFloor),
      z: zStart + rand() * (zEnd - zStart),
      size: isBubble ? 0.055 + rand() * 0.065 : 0.032 + rand() * 0.042,
      speed: isBubble ? 0.26 + rand() * 0.34 : 0.045 + rand() * 0.095,
      phase: rand() * Math.PI * 2,
      isBubble,
    });
  }
  return specs;
}

/** Smoothly computes shoreline sea-spray emission energy & spawn interval from sea state and wind. */
export function computeSeaSprayEmission(
  seaState: 'calm' | 'moderate' | 'high',
  wavePower: 'gentle' | 'normal' | 'strong' | 'storm',
  windStrength: number,
): { energy: number; interval: number } {
  const seaBase = seaState === 'high' ? 0.85 : seaState === 'moderate' ? 0.44 : 0.08;
  const waveBoost = wavePower === 'storm' ? 0.96 : wavePower === 'strong' ? 0.78 : wavePower === 'normal' ? 0.12 : 0.0;
  const windBoost = clamp(windStrength, 0, 1) * 0.28;
  const energy = clamp(Math.max(seaBase, waveBoost) + windBoost * 0.65, 0, 1);
  const interval = energy > 0.72 ? 0.2 : energy > 0.45 ? 0.46 : energy > 0.22 ? 0.82 : 1.6;
  return { energy, interval };
}
