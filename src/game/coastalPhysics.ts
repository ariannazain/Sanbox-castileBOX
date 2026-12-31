export type WaveRegime = 'constructive' | 'transitional' | 'destructive';

export interface LunarTideResult {
  /** Vertical sea-level offset in meters driven by Moon (M2) + Sun (S2) gravity. */
  offset: number;
  /** 0..1 lunar-solar spring-tide alignment factor (1 = spring tide / pasang purnama, 0 = neap). */
  springFactor: number;
  /** Normalized tidal phase 0..1 (1 = high tide peak, 0 = low tide trough). */
  levelNorm: number;
}

export interface CoastalImpactInput {
  /** Local water depth above sand in meters. */
  depth: number;
  /** Horizontal fluid velocity X (m/s). */
  vx: number;
  /** Horizontal fluid velocity Z (m/s, +Z = seaward backwash, -Z = landward swash). */
  vz: number;
  /** Ocean chop/energy (0..2.2). */
  chop: number;
  /** Fluid run-up impact intensity against solid obstacles (0..1). */
  runup: number;
  /** Sheltered wave-shadow factor behind solid breakwaters/rocks (0..1). */
  shadow: number;
  /** Rain droplet intensity (0..1). */
  rain: number;
  /** Spring-tide multiplier (0..1). */
  springFactor: number;
}

export interface CoastalImpactResult {
  regime: WaveRegime;
  /** Sand scour/erosion depth rate (m/s) when destructive backwash drags sand offshore. */
  sandScourRate: number;
  /** Sand/surface wetness rate added per second (0..1). */
  wetRate: number;
  /** Horizontal hydraulic drag & wave push vector (world XZ). */
  forceX: number;
  forceZ: number;
  /** Rock/prop hydraulic abrasion strength (0..1). */
  abrasion: number;
}

function normalizeClock(clock: number): number {
  const m = clock % 1;
  return m < 0 ? m + 1 : m;
}

/**
 * Semi-diurnal lunar tide (M2 + S2 approximation) synced to the 24-hour clock.
 *
 * - Produces two natural high-tide bulges per day: strongest around midnight (moon zenith, 00:00)
 *   and a secondary bulge around midday (anti-zenith, 12:00), with low tides near dawn (~06:00)
 *   and dusk (~18:00).
 * - Modulates tidal range gently across a synodic spring/neap cycle using `dayCount` so
 *   full/new-moon days amplify high tides while quarter-moon days stay calmer.
 */
export function computeLunarTideOffset(
  clock: number,
  dayCount: number,
  baseAmp: number,
): LunarTideResult {
  const norm = normalizeClock(clock);
  const safeAmp = Math.max(0.02, baseAmp);

  // Real lunar day is ~24h 50.47m, so high tides shift ~50.47 min later each calendar day!
  const safeDay = Math.max(1, dayCount);
  const lunarDailyShift = (safeDay - 1) * (50.47 / 1440);
  const lunarNorm = normalizeClock(norm - lunarDailyShift);

  // 14.77-day half-synodic envelope: 1.0 = spring tide (full/new moon), 0.0 = neap tide (quarter moon)
  const lunarCyclePhase = (safeDay - 1) / 14.77;
  const springFactor = 0.5 + 0.5 * Math.cos(lunarCyclePhase * Math.PI * 2);
  const rangeScale = 0.72 + springFactor * 0.58; // neap 72% -> spring 130%

  // M2 semi-diurnal lunar tide aligned to shifting lunar day (peaks at 00:00 & 12:00 on day 1, ~00:50 & 12:50 on day 2, etc.)
  const m2 = Math.cos(lunarNorm * Math.PI * 4);
  // Subtle diurnal inequality so nighttime moon-zenith bulge rises noticeably higher than anti-zenith bulge
  const moonZenithBias = 0.24 * Math.cos(lunarNorm * Math.PI * 2);
  // Semi-diurnal solar harmonic S2 (period 12h) locked to the solar clock for natural spring/neap interference
  const s2 = 0.1 * Math.cos(norm * Math.PI * 4 - 0.55);

  const combined = m2 * 0.86 + moonZenithBias + s2;
  const clampedNorm = Math.max(0, Math.min(1, (combined + 1.15) / 2.3));
  const offset = combined * safeAmp * rangeScale * 1.45;

  return {
    offset,
    springFactor,
    levelNorm: clampedNorm,
  };
}

/**
 * Natural ambient coastal wave-set envelope (groups of slightly taller rolling waves
 * followed by calmer lulls) so even calm sunny seas stay subtly alive and never look flat.
 */
export function computeAmbientWaveSetEnvelope(elapsed: number, chop: number): number {
  const safeChop = Math.max(0, chop);
  const setSlow = 0.5 + 0.5 * Math.sin(elapsed * 0.21);
  const setBeat = 0.5 + 0.5 * Math.cos(elapsed * 0.095 + 1.1);
  const calmFloor = safeChop < 0.25 ? 0.62 : 0.74;
  return calmFloor + (0.28 * setSlow + 0.22 * setBeat);
}

/**
 * Computes physical coastal impact on sand, rocks, and nearby props from local
 * shallow-water fluid state:
 * - Calm long-period waves -> `constructive` (gentle swash wets sand with near-zero erosion)
 * - Energetic steep/stormy waves & strong seaward backwash -> `destructive` (scours sand
 *   offshore, exerts hydraulic push & rock abrasion)
 * - Sheltered areas behind solid breakwaters/rocks (`shadow` near 1) stay strongly protected.
 */
/**
 * Zero-allocation variant of `computeCoastalImpact` that writes directly into `out`.
 */
export function computeCoastalImpactInto(
  input: CoastalImpactInput,
  out: CoastalImpactResult,
): CoastalImpactResult {
  const depth = Math.max(0, input.depth);
  const shadowMask = Math.max(0.12, 1 - Math.max(0, Math.min(1, input.shadow)) * 0.86);
  const speed = Math.hypot(input.vx, input.vz);
  const isBackwash = input.vz > 0.14;

  // Destructive energy climbs steeply with ocean chop, speed, backwash & spring-tide amplification
  const energy =
    (speed * 0.55 + input.runup * 0.95 + Math.max(0, input.chop - 0.35) * 0.52) *
    (0.85 + input.springFactor * 0.28) *
    shadowMask;

  const regime: WaveRegime =
    energy >= 1.18 || (isBackwash && input.vz >= 0.75 && energy >= 0.72)
      ? 'destructive'
      : energy >= 0.58
        ? 'transitional'
        : 'constructive';

  // Shallow swash/backwash zone where waves actively touch sand & stone (0.01m..0.85m depth)
  const shallowContact = depth > 0.01 ? Math.max(0, 1 - Math.max(0, depth - 0.18) / 0.95) : 0;

  let sandScourRate = 0;
  if (regime === 'destructive' && depth > 0.015) {
    // Backwash pulls sediment seaward faster than incoming swash pushes it inland
    const backwashMult = isBackwash ? 1.55 : 0.72;
    sandScourRate = Math.min(0.055, (energy - 0.72) * 0.028 * backwashMult * shallowContact);
  } else if (regime === 'transitional' && isBackwash && depth > 0.02) {
    sandScourRate = Math.min(0.012, (energy - 0.55) * 0.008 * shallowContact);
  }

  // Smooth wetting from water contact, splashing run-up & rain spray
  const sprayWet = (input.runup * 0.65 + (input.chop > 0.7 ? (input.chop - 0.7) * 0.18 : 0)) * shadowMask;
  const wetRate = Math.min(
    1.0,
    (depth > 0.008 ? 0.55 + shallowContact * 0.35 : 0) + sprayWet + Math.max(0, input.rain) * 0.22,
  );

  // Hydraulic drag/push proportional to depth contact & velocity (scaled by shadow protection)
  const dragScale = (depth > 0.015 ? Math.min(1.4, 0.32 + depth * 0.9) : 0) * shadowMask;
  const forceX = input.vx * speed * dragScale * 0.65;
  const forceZ = input.vz * speed * dragScale * 0.65;

  // Hydraulic action & abrasion intensity against rocks/masonry
  const abrasion = Math.max(
    0,
    Math.min(1, (input.runup * 0.8 + (regime === 'destructive' ? speed * 0.28 : speed * 0.08)) * shadowMask),
  );

  out.regime = regime;
  out.sandScourRate = sandScourRate;
  out.wetRate = wetRate;
  out.forceX = forceX;
  out.forceZ = forceZ;
  out.abrasion = abrasion;
  return out;
}

export function computeCoastalImpact(input: CoastalImpactInput): CoastalImpactResult {
  return computeCoastalImpactInto(input, {
    regime: 'constructive',
    sandScourRate: 0,
    wetRate: 0,
    forceX: 0,
    forceZ: 0,
    abrasion: 0,
  });
}

/**
 * Physical wave energy scalar (`waveEnergy = waterDepth * speed^2`) for scaling
 * sandcastle & beach erosion during normal waves vs. high-energy floods/tsunamis.
 * Returns a clamped multiplier in [1.0, 6.5].
 */
export function computeWaveEnergyDamageFactor(
  depth: number,
  speed: number,
  isExtremeScenario = false,
): number {
  const safeDepth = Math.max(0, depth);
  const safeSpeed = Math.max(0, speed);
  const waveEnergy = safeDepth * safeSpeed * safeSpeed;
  const scenarioFloor = isExtremeScenario && safeDepth > 0.08 ? 2.4 : 1.0;
  if (waveEnergy <= 0.06) return scenarioFloor;
  const scaled = 1.0 + Math.min(5.5, (waveEnergy - 0.06) * 2.15);
  return Math.max(scenarioFloor, Math.min(6.5, scaled));
}
