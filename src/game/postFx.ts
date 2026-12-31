import type { AtmosphereTimeOfDay } from './atmosphere';

export interface PostFxLookInput {
  timeOfDay: AtmosphereTimeOfDay;
  weatherDarken: number;
  rainIntensity: number;
  /** Optional preset scale: 'low' disables bloom to protect low-end GPUs. */
  preset: 'low' | 'balanced' | 'medium' | 'high';
}

export interface PostFxLookOutput {
  bloomEnabled: boolean;
  /** Selective bloom intensity (subtle daytime, warm cinematic at sunset/night). */
  bloomStrength: number;
  /** High threshold keeps sunlit sand crisp while letting emissives & glints glow. */
  bloomThreshold: number;
  bloomRadius: number;
  /** Multiplicative saturation nudge enforcing calm 60-30-10 color harmony. */
  saturationMul: number;
  /** Gentle additive contrast tweak around 0.18 middle-grey pivot. */
  contrastOffset: number;
  /** Cool/warm shadow tint (split-toning) as RGB multipliers near 1.0. */
  shadowTint: [number, number, number];
  /** Warm/cool highlight tint (split-toning) as RGB multipliers near 1.0. */
  highlightTint: [number, number, number];
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/**
 * Pure post-processing solver unifying selective emissive bloom with
 * 60-30-10 Color Harmony and subtle split-toning color grading per time of day.
 */
export function computePostFxLook(input: PostFxLookInput): PostFxLookOutput {
  const dark = clamp(input.weatherDarken, 0, 1);
  const rain = clamp(input.rainIntensity, 0, 1);
  const overcast = clamp(dark * 0.78 + rain * 0.34, 0, 1);

  let baseStrength = 0.08;
  let baseThreshold = 1.04;
  let baseRadius = 0.38;
  let satMul = 0.98;
  let contrastOffset = 0.0;
  let shadowTint: [number, number, number] = [0.99, 1.0, 1.01];
  let highlightTint: [number, number, number] = [1.01, 1.0, 0.99];

  switch (input.timeOfDay) {
    case 'morning':
      baseStrength = 0.12;
      baseThreshold = 1.04;
      baseRadius = 0.42;
      satMul = 0.99;
      contrastOffset = -0.005;
      shadowTint = [0.955, 0.985, 1.035];
      highlightTint = [1.035, 1.0, 0.955];
      break;
    case 'noon':
      baseStrength = 0.065;
      baseThreshold = 1.22;
      baseRadius = 0.34;
      satMul = 0.96; // Restrain harsh neon bounce so 60% sand/ocean stays cohesive
      contrastOffset = 0.01;
      shadowTint = [0.985, 0.998, 1.012];
      highlightTint = [1.012, 1.004, 0.988];
      break;
    case 'sunset':
      baseStrength = 0.21;
      baseThreshold = 0.78;
      baseRadius = 0.50;
      satMul = 1.02;
      contrastOffset = 0.015;
      shadowTint = [0.945, 0.94, 1.035];
      highlightTint = [1.065, 0.99, 0.91];
      break;
    case 'night':
      baseStrength = 0.34;
      baseThreshold = 0.64;
      baseRadius = 0.58;
      satMul = 0.97;
      contrastOffset = 0.025;
      shadowTint = [0.90, 0.94, 1.075];
      highlightTint = [0.975, 1.01, 1.055];
      break;
  }

  // Overcast/rain pulls saturation softly toward calm coastal slate & trims bright glare bloom
  const bloomStrength =
    input.preset === 'low'
      ? 0
      : clamp(baseStrength * (1 - overcast * 0.38), 0.02, 0.42);
  const bloomThreshold = clamp(baseThreshold + overcast * 0.10, 0.58, 1.35);
  const saturationMul = clamp(satMul * (1 - overcast * 0.14), 0.74, 1.12);

  // Blend split-tone mildly toward neutral cool slate when storm/rain clouds arrive
  const slateShadow: [number, number, number] = [0.95, 0.975, 1.025];
  const slateHi: [number, number, number] = [0.97, 0.99, 1.01];
  const blend = (a: number, b: number, t: number) => a + (b - a) * t;
  const sTint: [number, number, number] = [
    blend(shadowTint[0], slateShadow[0], overcast * 0.55),
    blend(shadowTint[1], slateShadow[1], overcast * 0.55),
    blend(shadowTint[2], slateShadow[2], overcast * 0.55),
  ];
  const hTint: [number, number, number] = [
    blend(highlightTint[0], slateHi[0], overcast * 0.55),
    blend(highlightTint[1], slateHi[1], overcast * 0.55),
    blend(highlightTint[2], slateHi[2], overcast * 0.55),
  ];

  return {
    bloomEnabled: input.preset !== 'low' && bloomStrength > 0.01,
    bloomStrength,
    bloomThreshold,
    bloomRadius: baseRadius,
    saturationMul,
    contrastOffset: clamp(contrastOffset + overcast * 0.012, -0.04, 0.06),
    shadowTint: sTint,
    highlightTint: hTint,
  };
}
