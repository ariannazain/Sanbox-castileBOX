/**
 * Realistic tropical beach macro-sediment composition & weighted debris spawner.
 * Keeps sand erosion particles subtle (15–25% of legacy giant clump size) so
 * waves and scoops reveal fine quartz dust + rare pebbles, coral rubble, shell shards,
 * frosted sea glass, and floating organic bits instead of bulky uniform rock pop-ups.
 */

import { VoxelMaterial } from './voxelSand';

export type SedimentKind = 'pebble' | 'coral' | 'shell' | 'sea_glass' | 'organic';

export interface SedimentProfile {
  kind: SedimentKind;
  /** Relative weight among macro (non-dust) components (total = 25%). */
  weight: number;
  /** Macro radius/size range in diorama units (tiny relative to 0.25 voxel). */
  minSize: number;
  maxSize: number;
  /** Non-uniform scale multipliers for distinct silhouettes. */
  aspectX: number;
  aspectY: number;
  aspectZ: number;
  /** Palette hex options for natural color variety. */
  colors: readonly number[];
  roughness: number;
  metalness: number;
  opacity: number;
  /** Gravity multiplier (heavy pebbles drop fast; organic floats). */
  gravityMul: number;
  /** How strongly wave swash/backwash drags the grain. */
  swashDrag: number;
  /** True for buoyant organic bits (seaweed/driftwood) that float along foam line. */
  floats: boolean;
  /** True for flat shell shards that align with sand contour. */
  alignsToSlope: boolean;
  /** Seconds before settling/sinking back into the sand surface. */
  minAge: number;
  maxAge: number;
}

/**
 * Derived directly from tropical beach sediment proportions:
 *   75% Quartz/Calcite sand (shader + soft dust spray)
 *   12% Fine pebbles
 *    6% Coral rubble
 *    4% Shell shards
 *  1.5% Sea glass
 *  1.5% Organic seaweed/driftwood
 */
export const SEDIMENT_PROFILES: Readonly<Record<SedimentKind, SedimentProfile>> = {
  pebble: {
    kind: 'pebble',
    weight: 12.0,
    minSize: 0.022,
    maxSize: 0.038,
    aspectX: 1.05,
    aspectY: 0.72,
    aspectZ: 0.94,
    colors: [0x5d564e, 0x6f655a, 0x807668, 0x4c4741],
    roughness: 0.92,
    metalness: 0.0,
    opacity: 1.0,
    gravityMul: 1.18,
    swashDrag: 0.22,
    floats: false,
    alignsToSlope: false,
    minAge: 4.5,
    maxAge: 8.5,
  },
  coral: {
    kind: 'coral',
    weight: 6.0,
    minSize: 0.024,
    maxSize: 0.044,
    aspectX: 1.18,
    aspectY: 0.65,
    aspectZ: 0.88,
    colors: [0xe8dfd1, 0xd8cec0, 0xdfc2b8, 0xf2ece2],
    roughness: 0.88,
    metalness: 0.0,
    opacity: 1.0,
    gravityMul: 0.94,
    swashDrag: 0.52,
    floats: false,
    alignsToSlope: false,
    minAge: 5.0,
    maxAge: 9.0,
  },
  shell: {
    kind: 'shell',
    weight: 4.0,
    minSize: 0.022,
    maxSize: 0.040,
    aspectX: 1.25,
    aspectY: 0.24,
    aspectZ: 1.05,
    colors: [0xf5efe6, 0xeadfce, 0xdccbb5, 0xf9f5ef],
    roughness: 0.38,
    metalness: 0.06,
    opacity: 1.0,
    gravityMul: 0.86,
    swashDrag: 0.62,
    floats: false,
    alignsToSlope: true,
    minAge: 5.5,
    maxAge: 9.5,
  },
  sea_glass: {
    kind: 'sea_glass',
    weight: 1.5,
    minSize: 0.016,
    maxSize: 0.028,
    aspectX: 1.12,
    aspectY: 0.36,
    aspectZ: 0.86,
    colors: [0x7eb8a2, 0x8fc5d4, 0xa8d5c2, 0x9cd2de],
    roughness: 0.28,
    metalness: 0.04,
    opacity: 0.72,
    gravityMul: 1.05,
    swashDrag: 0.45,
    floats: false,
    alignsToSlope: true,
    minAge: 6.5,
    maxAge: 11.0,
  },
  organic: {
    kind: 'organic',
    weight: 1.5,
    minSize: 0.028,
    maxSize: 0.056,
    aspectX: 1.95,
    aspectY: 0.22,
    aspectZ: 0.42,
    colors: [0x4c5432, 0x5c472f, 0x3f4a2b, 0x6b5135],
    roughness: 0.9,
    metalness: 0.0,
    opacity: 1.0,
    gravityMul: 0.55,
    swashDrag: 1.35,
    floats: true,
    alignsToSlope: true,
    minAge: 5.0,
    maxAge: 9.0,
  },
};

export const SEDIMENT_KINDS: ReadonlyArray<SedimentKind> = [
  'pebble',
  'coral',
  'shell',
  'sea_glass',
  'organic',
];

/** Default probability (14%) that an eroded sand voxel event emits a fine macro speck. */
export const DEFAULT_MACRO_SPAWN_CHANCE = 0.14;

/** Decide probabilistically whether to spawn a macro sediment grain (remaining ~86% is dust only). */
export function shouldSpawnMacroSediment(
  chance = DEFAULT_MACRO_SPAWN_CHANCE,
  rand: () => number = Math.random,
): boolean {
  return rand() < chance;
}

/**
 * Weighted random macro sediment selector respecting both natural beach sediment ratios
 * and the eroded voxel's source `VoxelMaterial`.
 */
export function pickSedimentKind(
  rand: () => number = Math.random,
  sourceMaterial: VoxelMaterial = VoxelMaterial.DrySand,
): SedimentKind {
  // Bias weights gently by building material composition when crumbling
  let wPebble = SEDIMENT_PROFILES.pebble.weight;
  let wCoral = SEDIMENT_PROFILES.coral.weight;
  let wShell = SEDIMENT_PROFILES.shell.weight;
  let wGlass = SEDIMENT_PROFILES.sea_glass.weight;
  let wOrg = SEDIMENT_PROFILES.organic.weight;

  if (sourceMaterial === VoxelMaterial.WetSand) {
    // Standard molded sandcastle: sand + slightly more fine shell & coral bits
    wCoral *= 1.35;
    wShell *= 1.45;
  } else if (sourceMaterial === VoxelMaterial.Reinforced) {
    // Packed sand + coral/shells
    wPebble *= 1.35;
    wCoral *= 2.1;
    wShell *= 1.5;
  } else if (sourceMaterial === VoxelMaterial.Rock) {
    // Stone/coral rubble wall
    wPebble *= 3.2;
    wCoral *= 1.8;
    wShell *= 0.25;
    wGlass *= 0.1;
    wOrg *= 0.1;
  } else if (sourceMaterial === VoxelMaterial.Wood) {
    // Driftwood splinters float!
    return 'organic';
  }

  const total = wPebble + wCoral + wShell + wGlass + wOrg;
  let r = rand() * total;
  if ((r -= wPebble) <= 0) return 'pebble';
  if ((r -= wCoral) <= 0) return 'coral';
  if ((r -= wShell) <= 0) return 'shell';
  if ((r -= wGlass) <= 0) return 'sea_glass';
  return 'organic';
}

/** Sample concrete macro grain size, color, and lifetime from a profile. */
export function sampleSedimentSpec(
  kind: SedimentKind,
  rand: () => number = Math.random,
): {
  kind: SedimentKind;
  size: number;
  color: number;
  maxAge: number;
  profile: SedimentProfile;
} {
  const profile = SEDIMENT_PROFILES[kind];
  const size = profile.minSize + rand() * (profile.maxSize - profile.minSize);
  const color = profile.colors[Math.floor(rand() * profile.colors.length) % profile.colors.length];
  const maxAge = profile.minAge + rand() * (profile.maxAge - profile.minAge);
  return { kind, size, color, maxAge, profile };
}
