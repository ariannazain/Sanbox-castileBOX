import * as THREE from 'three';

export type SurfaceDetailKind =
  | 'chitin'
  | 'fabric'
  | 'feather'
  | 'leaf'
  | 'paint'
  | 'metal'
  | 'wood'
  | 'stone'
  | 'skin'
  | 'rope'
  | 'plastic'
  | 'matte';

export interface SurfaceShadingProfile {
  grainAmp: number;
  algaeStrength: number;
  rimStrength: number;
  rainSensitivity: number;
  wetDarken: number;
  wetRoughnessTarget: number;
  sssStrength: number;
  wearStrength: number;
  mossStrength: number;
  cavityStrength: number;
}

export const SURFACE_SHADING_PROFILES: Readonly<Record<SurfaceDetailKind, SurfaceShadingProfile>> = {
  stone: {
    grainAmp: 0.062,
    algaeStrength: 0.36,
    rimStrength: 0.08,
    rainSensitivity: 1.0,
    wetDarken: 0.34,
    wetRoughnessTarget: 0.26,
    sssStrength: 0.0,
    wearStrength: 0.14,
    mossStrength: 0.24,
    cavityStrength: 0.22,
  },
  wood: {
    grainAmp: 0.056,
    algaeStrength: 0.32,
    rimStrength: 0.075,
    rainSensitivity: 0.95,
    wetDarken: 0.32,
    wetRoughnessTarget: 0.30,
    sssStrength: 0.0,
    wearStrength: 0.16,
    mossStrength: 0.12,
    cavityStrength: 0.18,
  },
  paint: {
    grainAmp: 0.026,
    algaeStrength: 0.16,
    rimStrength: 0.09,
    rainSensitivity: 0.92,
    wetDarken: 0.16,
    wetRoughnessTarget: 0.18,
    sssStrength: 0.0,
    wearStrength: 0.18,
    mossStrength: 0.04,
    cavityStrength: 0.14,
  },
  metal: {
    grainAmp: 0.022,
    algaeStrength: 0.12,
    rimStrength: 0.10,
    rainSensitivity: 0.85,
    wetDarken: 0.10,
    wetRoughnessTarget: 0.16,
    sssStrength: 0.0,
    wearStrength: 0.20,
    mossStrength: 0.0,
    cavityStrength: 0.16,
  },
  fabric: {
    grainAmp: 0.032,
    algaeStrength: 0.12,
    rimStrength: 0.09,
    rainSensitivity: 0.88,
    wetDarken: 0.28,
    wetRoughnessTarget: 0.56,
    sssStrength: 0.28,
    wearStrength: 0.10,
    mossStrength: 0.0,
    cavityStrength: 0.12,
  },
  leaf: {
    grainAmp: 0.036,
    algaeStrength: 0.10,
    rimStrength: 0.08,
    rainSensitivity: 0.95,
    wetDarken: 0.18,
    wetRoughnessTarget: 0.24,
    sssStrength: 0.42,
    wearStrength: 0.05,
    mossStrength: 0.0,
    cavityStrength: 0.16,
  },
  chitin: {
    grainAmp: 0.046,
    algaeStrength: 0.14,
    rimStrength: 0.13,
    rainSensitivity: 0.9,
    wetDarken: 0.16,
    wetRoughnessTarget: 0.18,
    sssStrength: 0.16,
    wearStrength: 0.10,
    mossStrength: 0.0,
    cavityStrength: 0.14,
  },
  skin: {
    grainAmp: 0.022,
    algaeStrength: 0.08,
    rimStrength: 0.10,
    rainSensitivity: 0.65,
    wetDarken: 0.10,
    wetRoughnessTarget: 0.34,
    sssStrength: 0.20,
    wearStrength: 0.04,
    mossStrength: 0.0,
    cavityStrength: 0.10,
  },
  feather: {
    grainAmp: 0.024,
    algaeStrength: 0.06,
    rimStrength: 0.11,
    rainSensitivity: 0.55,
    wetDarken: 0.14,
    wetRoughnessTarget: 0.48,
    sssStrength: 0.18,
    wearStrength: 0.03,
    mossStrength: 0.0,
    cavityStrength: 0.10,
  },
  rope: {
    grainAmp: 0.045,
    algaeStrength: 0.22,
    rimStrength: 0.07,
    rainSensitivity: 0.92,
    wetDarken: 0.30,
    wetRoughnessTarget: 0.62,
    sssStrength: 0.0,
    wearStrength: 0.12,
    mossStrength: 0.05,
    cavityStrength: 0.18,
  },
  plastic: {
    grainAmp: 0.018,
    algaeStrength: 0.08,
    rimStrength: 0.12,
    rainSensitivity: 0.92,
    wetDarken: 0.08,
    wetRoughnessTarget: 0.14,
    sssStrength: 0.08,
    wearStrength: 0.08,
    mossStrength: 0.0,
    cavityStrength: 0.08,
  },
  matte: {
    grainAmp: 0.052,
    algaeStrength: 0.30,
    rimStrength: 0.08,
    rainSensitivity: 0.90,
    wetDarken: 0.26,
    wetRoughnessTarget: 0.34,
    sssStrength: 0.0,
    wearStrength: 0.12,
    mossStrength: 0.14,
    cavityStrength: 0.16,
  },
};

export interface CozyShadingUniforms {
  uRainAmt: { value: number };
  uWaterBaseY: { value: number };
  uSunDir: { value: THREE.Vector3 };
  uSunColor: { value: THREE.Color };
  uSunStrength: { value: number };
  uWeatherDarken: { value: number };
  uTime: { value: number };
}

export function createCozyShadingUniforms(): CozyShadingUniforms {
  return {
    uRainAmt: { value: 0 },
    uWaterBaseY: { value: 0.14 },
    uSunDir: { value: new THREE.Vector3(0.45, 0.72, 0.52).normalize() },
    uSunColor: { value: new THREE.Color(0xfff1d6) },
    uSunStrength: { value: 1.0 },
    uWeatherDarken: { value: 0 },
    uTime: { value: 0 },
  };
}

export function syncCozyShadingUniforms(
  uniforms: CozyShadingUniforms,
  params: {
    rainAmt: number;
    waterBaseY: number;
    sunDir: THREE.Vector3;
    sunColor: THREE.Color;
    sunStrength: number;
    weatherDarken: number;
    time: number;
  },
): void {
  uniforms.uRainAmt.value = THREE.MathUtils.clamp(params.rainAmt, 0, 1);
  uniforms.uWaterBaseY.value = params.waterBaseY;
  uniforms.uSunDir.value.copy(params.sunDir);
  if (uniforms.uSunDir.value.lengthSq() > 1e-6) {
    uniforms.uSunDir.value.normalize();
  }
  uniforms.uSunColor.value.copy(params.sunColor);
  uniforms.uSunStrength.value = THREE.MathUtils.clamp(params.sunStrength, 0, 1.4);
  uniforms.uWeatherDarken.value = THREE.MathUtils.clamp(params.weatherDarken, 0, 1);
  uniforms.uTime.value = params.time;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

/**
 * Physically grounded brushed-metal roughness (0.22..0.76) so iron, brass,
 * and lighthouse railings catch sharp specular glints instead of looking matte.
 */
export function computeMetalRoughness(
  brushedNoise: number,
  fbmNoise: number,
  scratchMask = 0,
): number {
  const base = 0.24 + clamp01(brushedNoise) * 0.18 + clamp01(fbmNoise) * 0.12;
  const weathered = base + clamp01(scratchMask) * 0.22;
  return clamp01(Math.max(0.22, Math.min(0.76, weathered)));
}

export interface WetSurfaceResponse {
  waterlineWet: number;
  rainWet: number;
  wetness: number;
  albedoDarken: number;
  targetRoughness: number;
}

/** Computes dynamic tidal + rain wetness response matching the GPU shader math. */
export function computeWetSurfaceResponse(
  worldY: number,
  waterBaseY: number,
  rainAmt: number,
  normalY: number,
  kind: SurfaceDetailKind,
  baseRoughness = 0.85,
): WetSurfaceResponse {
  const p = SURFACE_SHADING_PROFILES[kind];
  const waterlineWet = 1.0 - smoothstep(waterBaseY - 0.12, waterBaseY + 0.30, worldY);
  const rainExposure = 0.36 + 0.64 * smoothstep(-0.25, 0.72, normalY);
  const rainWet = clamp01(rainAmt) * p.rainSensitivity * rainExposure * 0.86;
  const wetness = Math.max(waterlineWet, rainWet);
  const albedoDarken = 1.0 - wetness * p.wetDarken;
  const targetRoughness =
    baseRoughness + (Math.min(baseRoughness, p.wetRoughnessTarget) - baseRoughness) * wetness;
  return { waterlineWet, rainWet, wetness, albedoDarken, targetRoughness };
}

/** Computes backlit subsurface scattering strictly gated by sun intensity (zero glow at night). */
export function computeSubsurfaceTransmission(
  viewDotNegSun: number,
  sunStrength: number,
  normalY: number,
  sssStrength: number,
): number {
  const sunGate = clamp01(sunStrength);
  if (sunGate <= 0.001 || sssStrength <= 0.001) return 0;
  const backLight = Math.pow(Math.max(0, viewDotNegSun), 2.8);
  const wrap = 0.22 + 0.78 * backLight;
  const skyFill = 0.65 + 0.35 * smoothstep(-0.2, 0.85, normalY);
  return clamp01(wrap * skyFill * sunGate * sssStrength);
}

export interface WeatheringMasks {
  cavityAO: number;
  mossMask: number;
  saltGrimeMask: number;
  edgeWearMask: number;
}

/** Computes cavity AO, upward moss/salt-dust patina, base grime, and grazing edge wear. */
export function computeWeatheringMasks(
  normalY: number,
  localY: number,
  edgeGrazing: number,
  noiseVal: number,
  profile: SurfaceShadingProfile,
): WeatheringMasks {
  const underhang = smoothstep(0.15, -0.82, normalY);
  const baseAO = 1.0 - smoothstep(-0.18, 0.55, localY);
  const cavityAO = clamp01(1.0 - (underhang * 0.75 + baseAO * 0.35) * profile.cavityStrength);
  const n = clamp01(noiseVal);
  const mossMask = clamp01(
    smoothstep(0.42, 0.86, normalY) * smoothstep(0.38, 0.82, n) * profile.mossStrength,
  );
  const saltGrimeMask = clamp01(
    (1.0 - smoothstep(-0.08, 0.52, localY)) * (0.45 + 0.55 * n) * profile.algaeStrength * 0.65,
  );
  const edgeWearMask = clamp01(
    Math.pow(clamp01(edgeGrazing), 2.2) * smoothstep(0.35, 0.88, n) * profile.wearStrength,
  );
  return { cavityAO, mossMask, saltGrimeMask, edgeWearMask };
}
