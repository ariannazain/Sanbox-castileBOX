import type { BuildableKind, Season, TimeOfDay, WeatherMode } from './types';

export type NpcActivity =
  | 'stretch'
  | 'stroll'
  | 'shell_hunt'
  | 'swim'
  | 'surf'
  | 'admire_sea'
  | 'relax'
  | 'shelter'
  | 'stargaze';

export interface NpcScheduleEntry {
  activity: NpcActivity;
  label: string;
  mood: 'idle' | 'walk' | 'wave' | 'stretch' | 'crouch' | 'sit' | 'swim' | 'dive' | 'surf' | 'shelter' | 'chat';
  speedMul: number;
  zoneBias: 'dry' | 'shore' | 'sea' | 'keep';
}

const SEASON_BASE_TEMP_C: Record<Season, number> = {
  spring: 22,
  summer: 30,
  autumn: 17,
  winter: 2,
};

const TIME_TEMP_OFFSET_C: Record<TimeOfDay, number> = {
  morning: -2,
  noon: 3,
  sunset: 0,
  night: -5,
};

const WEATHER_TEMP_OFFSET_C: Record<WeatherMode, number> = {
  clear: 1,
  windy: -2,
  fog: -3,
  rain: -4,
  storm: -6,
};

export function computeAmbientTempC(
  season: Season,
  timeOfDay: TimeOfDay,
  weatherMode: WeatherMode,
): number {
  return (
    SEASON_BASE_TEMP_C[season] +
    TIME_TEMP_OFFSET_C[timeOfDay] +
    WEATHER_TEMP_OFFSET_C[weatherMode]
  );
}

export function getNpcScheduleForClock(
  clock: number,
  npcIndex: 0 | 1 | 2 | 3,
  isBadWeather = false,
): NpcScheduleEntry {
  if (isBadWeather) {
    return {
      activity: 'shelter',
      label: 'Berteduh di Kastil',
      mood: 'shelter',
      speedMul: 1.08,
      zoneBias: 'keep',
    };
  }
  const m = clock % 1;
  const hour = (m < 0 ? m + 1 : m) * 24;
  // Morning: stretching, brisk shore walk & early surf
  if (hour >= 5 && hour < 9.5) {
    if (npcIndex === 0) return { activity: 'stretch', label: 'Peregangan Pagi', mood: 'stretch', speedMul: 0.5, zoneBias: 'dry' };
    if (npcIndex === 1) return { activity: 'stroll', label: 'Jalan Pagi', mood: 'walk', speedMul: 0.9, zoneBias: 'shore' };
    if (npcIndex === 2) return { activity: 'surf', label: 'Selancar Pagi', mood: 'surf', speedMul: 1.05, zoneBias: 'sea' };
    return { activity: 'shell_hunt', label: 'Cari Kerang', mood: 'crouch', speedMul: 0.78, zoneBias: 'shore' };
  }
  // Midday: lively beachcombing, swimming & surfing
  if (hour >= 9.5 && hour < 15.5) {
    if (npcIndex === 0) return { activity: 'shell_hunt', label: 'Cari Kerang', mood: 'crouch', speedMul: 0.75, zoneBias: 'shore' };
    if (npcIndex === 1) return { activity: 'swim', label: 'Berenang', mood: 'swim', speedMul: 0.9, zoneBias: 'sea' };
    if (npcIndex === 2) return { activity: 'surf', label: 'Selancar', mood: 'surf', speedMul: 1.15, zoneBias: 'sea' };
    return { activity: 'stroll', label: 'Jelajah Pantai', mood: 'walk', speedMul: 0.98, zoneBias: 'dry' };
  }
  // Afternoon / Sunset: admiring ocean horizon, gentle swim & resting
  if (hour >= 15.5 && hour < 19.5) {
    if (npcIndex === 0) return { activity: 'admire_sea', label: 'Menikmati Senja', mood: 'idle', speedMul: 0.45, zoneBias: 'shore' };
    if (npcIndex === 1) return { activity: 'relax', label: 'Santai Sore', mood: 'sit', speedMul: 0.3, zoneBias: 'dry' };
    if (npcIndex === 2) return { activity: 'stroll', label: 'Jalan Sore', mood: 'walk', speedMul: 0.85, zoneBias: 'shore' };
    return { activity: 'swim', label: 'Berenang Sore', mood: 'swim', speedMul: 0.72, zoneBias: 'sea' };
  }
  // Night: calm stargazing near the warm keep & lighthouse
  return {
    activity: 'stargaze',
    label: 'Lihat Bintang',
    mood: npcIndex === 0 || npcIndex === 2 ? 'idle' : 'sit',
    speedMul: 0.32,
    zoneBias: 'keep',
  };
}

export function isAutoBoatKind(kind: BuildableKind): boolean {
  return kind === 'boat' || kind === 'fishing_boat';
}

export function isLandVehicleKind(kind: BuildableKind): boolean {
  return kind === 'toy_car' || kind === 'motorbike' || kind === 'army_jeep' || kind === 'toy_truck';
}

export function isControllableVehicleKind(kind: BuildableKind): boolean {
  return isAutoBoatKind(kind) || isLandVehicleKind(kind);
}

export interface BoatOperationalState {
  inWater: boolean;
  toppled: boolean;
  tiltX: number;
  tiltZ: number;
  erosion: number;
  hp: number;
  maxHp: number;
  suspended: boolean;
  isAirborne: boolean;
  burial: number;
}

/**
 * Boats operate/cruise autonomously on water EXCEPT when grounded, flipped,
 * heavily damaged/destroyed, lifted, airborne, or buried.
 */
export function isBoatOperational(s: BoatOperationalState): boolean {
  if (!s.inWater) return false;
  if (s.toppled || s.suspended || s.isAirborne) return false;
  if (s.burial >= 0.45) return false;
  if (s.erosion >= 0.85) return false;
  if (s.maxHp > 0 && s.hp <= s.maxHp * 0.12) return false;
  if (Math.abs(s.tiltX) > 0.68 || Math.abs(s.tiltZ) > 0.68) return false;
  return true;
}

/**
 * Harmonized baseline scale multipliers relative to the ~1.05u tall chibi beach characters
 * so boats, vehicles, buildings, flora, toys, and wildlife feel naturally proportioned.
 */
export const IDEAL_ASSET_SCALE: Partial<Record<BuildableKind, number>> = {
  // Vessels — spacious enough next to characters without dominating the diorama
  boat: 0.92,
  fishing_boat: 0.88,
  // Land toy vehicles — fun readable miniature scale beside characters
  toy_car: 1.18,
  motorbike: 1.12,
  army_jeep: 1.12,
  toy_truck: 1.06,
  // Beach toys & props
  beach_ball: 1.15,
  rubber_duck: 1.12,
  lifebuoy: 1.05,
  sand_bucket: 1.08,
  shell: 1.15,
  starfish: 1.15,
  living_clam: 1.12,
  // Critters & sea life
  hermit_crab: 1.08,
  sea_turtle: 1.05,
  fish_prop: 1.1,
  dolphin: 0.94,
  manta_ray: 0.92,
  jellyfish: 1.05,
  seahorse: 1.15,
  octopus: 1.04,
  bird: 0.95,
  pelican: 0.92,
  butterfly: 1.12,
  // Large structures & landmarks trimmed slightly for comfortable breathing room
  tree: 0.96,
  coastal_pine: 0.94,
  mini_lighthouse: 0.92,
  lifeguard_tower: 0.94,
  stone_chapel: 0.94,
  brick_house: 0.95,
  wood_cabin: 0.96,
  earth_house: 0.95,
  umbrella: 1.02,
  campfire: 1.06,
  lantern: 1.06,
  beach_chair: 1.04,
  beach_towel: 1.02,
  surfboard: 1.04,
  sand_stairs: 1.02,
  stone_lantern: 1.08,
  beach_cabana: 0.95,
  tiki_torch: 1.08,
  tussock_flowers: 1.08,
  sea_anchor: 1.04,
  wind_chime: 1.06,
  sluice_gate: 1.05,
  water_pump: 1.04,
};

export function getIdealBaseScale(kind: BuildableKind): number {
  return IDEAL_ASSET_SCALE[kind] ?? 1.0;
}

/**
 * Blocks NPCs from forcing their way up jagged sand spikes/cliffs or dropping straight into deep pits.
 */
export function isNpcStepBlockedBySlope(
  curY: number,
  nextY: number,
  maxStepHeight = 0.35,
): boolean {
  return Math.abs(nextY - curY) > maxStepHeight;
}

export interface NpcStuckState {
  stuckTimer: number;
  stuckCheckX: number;
  stuckCheckZ: number;
}

/**
 * Checks every `interval` seconds (default 1.0s) whether a walking NPC moved at least `minDist` (0.05m).
 * Returns true when the NPC is stuck and should cancel/re-path to a safe destination.
 */
export function updateNpcStuckDetector(
  state: NpcStuckState,
  curX: number,
  curZ: number,
  isWalking: boolean,
  dt: number,
  interval = 1.0,
  minDist = 0.05,
): boolean {
  if (!isWalking) {
    state.stuckTimer = 0;
    state.stuckCheckX = curX;
    state.stuckCheckZ = curZ;
    return false;
  }
  state.stuckTimer += Math.max(0, dt);
  if (state.stuckTimer < interval) return false;
  const moved = Math.hypot(curX - state.stuckCheckX, curZ - state.stuckCheckZ);
  state.stuckTimer = 0;
  state.stuckCheckX = curX;
  state.stuckCheckZ = curZ;
  return moved < minDist;
}
