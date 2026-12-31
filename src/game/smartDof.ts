/**
 * Pure, unit-testable Smart Tilt-Shift / Depth-of-Field diorama lens controller.
 * Keeps close-up inspection and active object editing razor sharp while preserving
 * strong miniature diorama bokeh at elevated overview angles and mid-far distances.
 */

export interface SmartTiltShiftInput {
  /** World-space distance from camera to orbit target. */
  distance: number;
  /** Camera elevation/pitch angle above horizon in radians (0 = level, PI/2 = top-down). */
  pitchRad: number;
  /** True when user is actively inspecting/editing/selecting or placing an object. */
  isEditingObject: boolean;
  /** True when explorer first/third person camera is active (not diorama orbit). */
  isExplorerPov: boolean;
  /** User slider strength multiplier (0..2). */
  userStrength: number;
  /** User slider sharp focus half-band (0.04..0.32). */
  userBand: number;
  /** Base focus center Y on screen (0..1). */
  baseFocusY: number;
  /** Optional projected screen-space Y (0..1) of the locked/selected object. */
  lockedFocusY?: number | null;
  /** Quality preset multiplier ('low' | 'medium' | 'high'). */
  presetScale?: number;
}

export interface SmartTiltShiftOutput {
  enabled: boolean;
  focusDistance: number;
  focusY: number;
  aperture: number;
  maxBlur: number;
  halfBand: number;
  feather: number;
  saturation: number;
  vignette: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Computes distance- and pitch-aware Tilt-Shift / DoF parameters.
 * - Close-up (`dist < 3.0`) strongly reduces blur so voxel textures & details stay crisp.
 * - Active object editing widens the sharp focus band and minimizes blur.
 * - Elevated overview (`pitch > 0.35 rad`, `dist 4.0..14.0`) delivers rich diorama bokeh.
 */
export function updateSmartTiltShift(input: SmartTiltShiftInput): SmartTiltShiftOutput {
  const dist = Math.max(0.1, input.distance);
  const pitch = clamp(input.pitchRad, 0, Math.PI * 0.5);
  const preset = input.presetScale ?? 1.0;
  const strength = Math.max(0, input.userStrength);

  const hasLock = typeof input.lockedFocusY === 'number' && Number.isFinite(input.lockedFocusY);
  const pitchOffset = (0.5 - clamp(pitch / (Math.PI * 0.5), 0, 1)) * 0.06;
  const focusY = clamp(
    hasLock ? input.lockedFocusY! : input.baseFocusY + pitchOffset,
    0.18,
    0.82,
  );

  // Explorer first/third-person camera: natural crisp lens
  if (input.isExplorerPov) {
    return {
      enabled: strength > 0.02,
      focusDistance: dist,
      focusY: 0.5,
      aperture: 0.0001,
      maxBlur: 0.28 * strength * preset,
      halfBand: 0.44,
      feather: 0.22,
      saturation: 1.05,
      vignette: 0.14,
    };
  }

  // Distance factor: 0 when very close (< 2.2), gently ramps up across 2.2..4.4,
  // peaks in diorama sweet-spot 4.0..14.0, softens slightly when zoomed way out > 16.
  const closeFade = smoothstep(2.0, 4.4, dist);
  const closeSuppress = dist < 3.0 ? 0.18 + 0.82 * smoothstep(1.5, 3.0, dist) : 1.0;
  const farSoften = 1.0 - 0.32 * smoothstep(14.0, 26.0, dist);
  const distWeight = closeFade * closeSuppress * farSoften;

  // Pitch factor: strongest when looking down at diorama angle (pitch > 0.35 rad)
  const pitchWeight = 0.22 + 0.78 * smoothstep(0.18, 0.58, pitch);

  // Edit/inspect lock: keep the selected/edited object sharply readable
  const editMul = input.isEditingObject ? 0.22 : 1.0;

  const dioramaFactor = clamp(distWeight * pitchWeight * editMul, 0, 1);

  const maxBlur = (0.15 + 3.25 * dioramaFactor) * strength * preset;
  const halfBand = input.isEditingObject
    ? Math.max(0.28, input.userBand + 0.16)
    : 0.42 + (Math.max(0.05, input.userBand) - 0.42) * dioramaFactor;
  const feather = 0.24 + (0.145 - 0.24) * dioramaFactor;
  const aperture = 0.0001 + 0.0018 * dioramaFactor;
  const saturation = 1.03 + 0.11 * dioramaFactor * Math.min(1.2, strength);
  const vignette = 0.10 + 0.18 * dioramaFactor;

  return {
    enabled: strength > 0.02 && maxBlur > 0.08,
    focusDistance: dist,
    focusY,
    aperture,
    maxBlur,
    halfBand,
    feather,
    saturation,
    vignette,
  };
}

/**
 * Scales scroll-wheel zoom delta proportionally to current camera distance so
 * close-up inspection feels silky-precise while far overviews stay brisk.
 */
export function computeProportionalZoomDistance(
  currentDistance: number,
  wheelDeltaY: number,
  minDistance: number,
  maxDistance: number,
  sensitivity = 0.0012,
): number {
  const clampedMin = Math.max(0.5, minDistance);
  const clampedMax = Math.max(clampedMin + 0.5, maxDistance);
  // Clamp single wheel tick so trackpad inertia or fast spin never slams into the floor
  const normDelta = clamp(wheelDeltaY, -240, 240);
  const step = normDelta * currentDistance * sensitivity;
  return clamp(currentDistance + step, clampedMin, clampedMax);
}
