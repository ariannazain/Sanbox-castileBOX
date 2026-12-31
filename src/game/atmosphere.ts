export type AtmosphereTimeOfDay = 'morning' | 'noon' | 'sunset' | 'night';

export interface AtmosphericInput {
  timeOfDay: AtmosphereTimeOfDay;
  weatherDarken: number;
  rainIntensity: number;
  sunDirY: number;
  windStrength: number;
  oceanChop: number;
  /** Optional relative humidity [0..1] for fog/mist realism */
  humidity?: number;
  /** Optional active weather fog density boost [0..0.04] */
  fogBoost?: number;
}

export interface AtmosphericState {
  /** Mie forward-scattering solar halo intensity around the sun direction [0..1.4] */
  mieIntensity: number;
  /** Sun/moon disc crisp glow strength [0..1] */
  sunDiscStrength: number;
  /** Procedural sky volumetric cloud coverage threshold offset [0.22..0.68] (lower = more clouds) */
  cloudCoverage: number;
  /** Cloud opacity [0.18..0.94] */
  cloudOpacity: number;
  /** How heavily cloud bellies darken into storm/rain clouds [0..1] */
  cloudStormDarkness: number;
  /** Coastal sea-mist opacity hugging just above waves & shoreline [0..0.52] */
  seaMistOpacity: number;
  /** Atmospheric god-rays (volumetric sunbeam) intensity [0..0.22] */
  godRayIntensity: number;
  /** Spectral Beer-Lambert water absorption RGB exponents scaled by depthContrast [R > G > B] */
  beerRed: number;
  beerGreen: number;
  beerBlue: number;
  /** Dual-layer water caustics shimmer opacity [0.04..0.38] */
  causticsOpacity: number;
  /** How strongly golden-hour sunlight warms coastal sea-mist [0..1] */
  mistSunWarmth: number;
  /** Planar water reflection strength modulation [0.25..1.0] */
  reflectionStrength: number;
  /** Effective cloud drift multiplier driven by wind speed [0.5..3.2] */
  cloudDriftMul: number;
}

const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/**
 * Pure physically-inspired atmosphere state solver for sky Rayleigh/Mie scattering,
 * volumetric clouds, coastal sea-mist, atmospheric god-rays, planar reflection weighting,
 * and spectral Beer-Lambert water absorption.
 */
export function computeAtmosphericState(input: AtmosphericInput, depthContrast = 0.5): AtmosphericState {
  const dark = clamp(input.weatherDarken, 0, 1);
  const rain = clamp(input.rainIntensity, 0, 1);
  const sunElev = clamp(input.sunDirY, -0.5, 1.0);
  const chop = clamp(input.oceanChop, 0, 2.0);
  const wind = clamp(input.windStrength, 0, 1.6);
  const dc = clamp(depthContrast, 0, 1);
  const humidity = clamp(input.humidity ?? 0.42, 0, 1);
  const fogBoost = clamp(input.fogBoost ?? 0, 0, 0.05);

  const isNight = input.timeOfDay === 'night';
  const isGolden = input.timeOfDay === 'morning' || input.timeOfDay === 'sunset';

  // Horizon-low sun creates stronger Mie forward-scattering golden halo
  const lowSunFactor = isNight ? 0 : clamp(1.0 - Math.max(0, sunElev) * 1.15, 0.2, 1.0);
  const clearFactor = Math.max(0.14, 1.0 - dark * 0.85 - rain * 0.35);

  const mieIntensity = isNight
    ? 0.24 * Math.max(0.25, 1.0 - dark * 0.7)
    : clamp((0.36 + lowSunFactor * (isGolden ? 0.92 : 0.44)) * clearFactor, 0.08, 1.38);

  const sunDiscStrength = isNight
    ? 0.52 * Math.max(0.2, 1.0 - dark * 0.85)
    : clamp((0.72 + lowSunFactor * 0.28) * Math.max(0.08, 1.0 - dark * 1.05 - rain * 0.45), 0.05, 1.0);

  // Volumetric sky clouds: sculpted puffy cumulus on clear days, full overcast deck during rain/storm
  const cloudCoverage = clamp(0.56 - dark * 0.30 - rain * 0.14 - (isGolden ? 0.05 : 0) - fogBoost * 2.2, 0.22, 0.64);
  const cloudOpacity = clamp(
    (isNight ? 0.50 : isGolden ? 0.84 : 0.74) + dark * 0.22 + rain * 0.10,
    0.22,
    0.94,
  );
  const cloudStormDarkness = clamp(dark * 0.90 + rain * 0.32, 0, 1);

  // Coastal sea-mist: ultra-crisp at noon, gentle ethereal veil at morning/sunset, clearly rich in fog/rain/storm
  const baseMist =
    input.timeOfDay === 'morning'
      ? 0.11
      : input.timeOfDay === 'sunset'
        ? 0.09
        : isNight
          ? 0.08
          : 0.035;
  const fogMistBoost = fogBoost * 8.5 + Math.max(0, humidity - 0.62) * 0.18;
  const seaMistOpacity = clamp(
    baseMist + dark * 0.16 + rain * 0.10 + fogMistBoost + Math.max(0, chop - 0.45) * 0.05,
    0.025,
    0.48,
  );

  // Volumetric god-rays: velvety warm sunbeams peaking gently at golden hour, zero stripes, off at night
  const baseGodRay =
    input.timeOfDay === 'morning'
      ? 0.105
      : input.timeOfDay === 'sunset'
        ? 0.125
        : isNight
          ? 0.0
          : 0.05;
  const godRayIntensity = isNight
    ? 0
    : clamp(baseGodRay * Math.max(0.05, 1.0 - dark * 0.9 - rain * 0.5), 0, 0.16);

  // Spectral Beer-Lambert absorption coefficients: red absorbs fastest, green medium, blue slowest
  const contrastMul = 0.72 + dc * 0.95;
  const beerRed = 1.95 * contrastMul;
  const beerGreen = 0.78 * contrastMul;
  const beerBlue = 0.42 * contrastMul;

  const baseCaustic = isNight ? 0.06 : input.timeOfDay === 'sunset' ? 0.23 : input.timeOfDay === 'morning' ? 0.27 : 0.33;
  const causticsOpacity = clamp(baseCaustic * Math.max(0.22, 1.0 - dark * 0.78 - rain * 0.25), 0.04, 0.36);

  const mistSunWarmth = isNight ? 0.0 : isGolden ? clamp(0.62 * clearFactor, 0.1, 0.7) : clamp(0.18 * clearFactor, 0, 0.25);

  // Planar reflection looks sharpest on calm glossy water, softening slightly in strong chop/rain
  const reflectionStrength = clamp((isNight ? 0.78 : isGolden ? 0.92 : 0.85) - Math.max(0, chop - 0.5) * 0.16 - rain * 0.18, 0.35, 0.96);

  const cloudDriftMul = clamp(0.65 + wind * 1.65, 0.55, 3.2);

  return {
    mieIntensity,
    sunDiscStrength,
    cloudCoverage,
    cloudOpacity,
    cloudStormDarkness,
    seaMistOpacity,
    godRayIntensity,
    beerRed,
    beerGreen,
    beerBlue,
    causticsOpacity,
    mistSunWarmth,
    reflectionStrength,
    cloudDriftMul,
  };
}
