import {
  BUILD_CATALOG,
  DEFAULT_GRAPHICS_SETTINGS,
  EROSION_GRID_COUNT,
  type BuildableKind,
  type DioramaSize,
  type EnvironmentScenario,
  type GameMode,
  type GraphicsPreset,
  type GraphicsSettings,
  type GridCellState,
  type LandscapePreset,
  type Lushness,
  type ParticleDensity,
  type SandPaletteId,
  type SaveSnapshot,
  type SeaStateMode,
  type Season,
  type ShadowQuality,
  type TimeOfDay,
  type ToolLevels,
  type WavePowerMode,
  type WeatherMode,
} from './types';

const AUTO_SAVE_KEY = 'benteng_pasir_autosave_v2';
const SLOT_KEY_PREFIX = 'benteng_pasir_slot_v2_';
const GRAPHICS_KEY = 'benteng_pasir_graphics_v1';

const VALID_GRAPHICS_PRESETS: GraphicsPreset[] = ['high', 'balanced', 'low'];
const VALID_SHADOW_QUALITIES: ShadowQuality[] = ['high', 'medium', 'off'];
const VALID_PARTICLE_DENSITIES: ParticleDensity[] = ['high', 'medium', 'low'];

const VALID_SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const VALID_TIMES: TimeOfDay[] = ['morning', 'noon', 'sunset', 'night'];
const VALID_MODES: GameMode[] = ['sandbox', 'defense'];
const VALID_SIZES: DioramaSize[] = ['mini', 'medium', 'large', 'custom'];
const VALID_LUSHNESS: Lushness[] = ['tidy', 'lush'];
const VALID_SAND_PALETTES: SandPaletteId[] = ['tropical', 'coral', 'pebble', 'golden', 'volcanic'];
const VALID_SEA_STATES: SeaStateMode[] = ['auto', 'calm', 'moderate', 'high'];
const VALID_WAVE_POWERS: WavePowerMode[] = ['auto', 'gentle', 'normal', 'strong', 'storm'];
const VALID_LANDSCAPES: LandscapePreset[] = ['beach', 'cape', 'pier', 'trench', 'bay', 'blank'];
const VALID_SCENARIOS: EnvironmentScenario[] = [
  'normal',
  'low_tide',
  'high_tide',
  'flood',
  'tsunami',
  'earthquake',
];
const VALID_WEATHERS: WeatherMode[] = ['clear', 'windy', 'fog', 'rain', 'storm'];
const VALID_KINDS = Object.keys(BUILD_CATALOG) as BuildableKind[];

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || Number.isNaN(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function sanitizeSnapshot(raw: unknown): SaveSnapshot | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SaveSnapshot>;

  const season: Season = VALID_SEASONS.includes(obj.season as Season)
    ? (obj.season as Season)
    : 'summer';
  const timeOfDay: TimeOfDay = VALID_TIMES.includes(obj.timeOfDay as TimeOfDay)
    ? (obj.timeOfDay as TimeOfDay)
    : 'noon';
  const mode: GameMode = VALID_MODES.includes(obj.mode as GameMode)
    ? (obj.mode as GameMode)
    : 'sandbox';
  const dioramaSize: DioramaSize = VALID_SIZES.includes(obj.dioramaSize as DioramaSize)
    ? (obj.dioramaSize as DioramaSize)
    : 'medium';
  const customCols = Math.round(clampNum(obj.customCols, 4, 18, 12));
  const customRows = Math.round(clampNum(obj.customRows, 3, 14, 8));
  const oceanScale = clampNum(obj.oceanScale, 1.0, 3.2, 1.75);
  const autoTimeCycle = obj.autoTimeCycle !== undefined ? Boolean(obj.autoTimeCycle) : true;
  const lushness: Lushness = VALID_LUSHNESS.includes(obj.lushness as Lushness)
    ? (obj.lushness as Lushness)
    : 'lush';
  const sandPalette: SandPaletteId = VALID_SAND_PALETTES.includes(obj.sandPalette as SandPaletteId)
    ? (obj.sandPalette as SandPaletteId)
    : 'tropical';
  const seaStateMode: SeaStateMode = VALID_SEA_STATES.includes(obj.seaStateMode as SeaStateMode)
    ? (obj.seaStateMode as SeaStateMode)
    : 'auto';
  const wavePowerMode: WavePowerMode = VALID_WAVE_POWERS.includes(obj.wavePowerMode as WavePowerMode)
    ? (obj.wavePowerMode as WavePowerMode)
    : 'auto';
  const landscape: LandscapePreset = VALID_LANDSCAPES.includes(obj.landscape as LandscapePreset)
    ? (obj.landscape as LandscapePreset)
    : 'beach';
  const scenario: EnvironmentScenario = VALID_SCENARIOS.includes(obj.scenario as EnvironmentScenario)
    ? (obj.scenario as EnvironmentScenario)
    : 'normal';
  const weatherMode: WeatherMode = VALID_WEATHERS.includes(obj.weatherMode as WeatherMode)
    ? (obj.weatherMode as WeatherMode)
    : 'clear';
  const autoWeather = obj.autoWeather !== undefined ? Boolean(obj.autoWeather) : false;
  const sunCustom = Boolean(obj.sunCustom);
  const sunAzimuth = clampNum(obj.sunAzimuth, -180, 180, 42);
  const sunElevation = clampNum(obj.sunElevation, 8, 82, 46);

  const toolsRaw = (obj.tools || {}) as Partial<ToolLevels>;
  const tools: ToolLevels = {
    shovel: Math.round(clampNum(toolsRaw.shovel, 1, 6, 1)),
    bucket: Math.round(clampNum(toolsRaw.bucket, 1, 6, 1)),
    mallet: Math.round(clampNum(toolsRaw.mallet, 1, 6, 1)),
    bell: Math.round(clampNum(toolsRaw.bell, 1, 6, 1)),
  };

  const cells: SaveSnapshot['cells'] = [];
  if (Array.isArray(obj.cells)) {
    for (const c of obj.cells) {
      if (!c || typeof c !== 'object') continue;
      if (typeof c.id !== 'string') continue;
      if (!VALID_KINDS.includes(c.kind as BuildableKind)) continue;
      const maxHp = clampNum(c.maxHp, 10, 4000, BUILD_CATALOG[c.kind].baseHp);
      const collapsed = Boolean(c.collapsed);
      const erosion = clampNum(c.erosion, 0, 1, collapsed ? 1 : 0);
      const hp = collapsed ? 0 : clampNum(c.hp, 1, maxHp, maxHp);
      const rawStack = (c as { stackLevel?: unknown; level?: unknown }).stackLevel ??
        (c as { level?: unknown }).level ?? 1;
      cells.push({
        id: c.id,
        kind: c.kind,
        hp,
        maxHp,
        stackLevel: Math.round(clampNum(rawStack, 1, 3, 1)),
        collapsed,
        erosion,
        ...(typeof c.permPushX === 'number' ? { permPushX: clampNum(c.permPushX, -30, 30, 0) } : {}),
        ...(typeof c.permPushZ === 'number' ? { permPushZ: clampNum(c.permPushZ, -30, 30, 0) } : {}),
        ...(typeof c.permTiltX === 'number' ? { permTiltX: clampNum(c.permTiltX, -Math.PI, Math.PI, 0) } : {}),
        ...(typeof c.permTiltZ === 'number' ? { permTiltZ: clampNum(c.permTiltZ, -Math.PI, Math.PI, 0) } : {}),
        ...(typeof c.permRotY === 'number' ? { permRotY: clampNum(c.permRotY, -Math.PI * 2, Math.PI * 2, 0) } : {}),
        ...(typeof c.offsetY === 'number' ? { offsetY: clampNum(c.offsetY, -2, 10, 0) } : {}),
        ...(typeof c.burial === 'number' ? { burial: clampNum(c.burial, 0, 1, 0) } : {}),
        ...(typeof c.scale === 'number' ? { scale: clampNum(c.scale, 0.4, 2.4, 1) } : {}),
        ...(typeof c.lifeAge === 'number' ? { lifeAge: clampNum(c.lifeAge, 0, 1000, 0) } : {}),
        ...(typeof c.lifeDuration === 'number' ? { lifeDuration: clampNum(c.lifeDuration, 30, 1000, 220) } : {}),
        ...(c.lifeStage === 'growing' || c.lifeStage === 'thriving' || c.lifeStage === 'wilting' || c.lifeStage === 'dead'
          ? { lifeStage: c.lifeStage }
          : {}),
      });
    }
  }

  const freeProps: NonNullable<SaveSnapshot['freeProps']> = [];
  if (Array.isArray(obj.freeProps)) {
    for (const p of obj.freeProps) {
      if (!p || typeof p !== 'object') continue;
      if (typeof p.id !== 'string') continue;
      if (!VALID_KINDS.includes(p.kind as BuildableKind)) continue;
      freeProps.push({
        id: p.id,
        kind: p.kind,
        x: clampNum(p.x, -40, 40, 0),
        z: clampNum(p.z, -40, 40, 0),
        ...(typeof p.y === 'number' ? { y: clampNum(p.y, -4, 14, 0) } : {}),
        rotY: clampNum(p.rotY, -Math.PI * 2, Math.PI * 2, 0),
        scale: clampNum(p.scale, 0.5, 2.0, 1),
        ...(typeof p.tiltX === 'number' ? { tiltX: clampNum(p.tiltX, -Math.PI, Math.PI, 0) } : {}),
        ...(typeof p.tiltZ === 'number' ? { tiltZ: clampNum(p.tiltZ, -Math.PI, Math.PI, 0) } : {}),
        ...(typeof p.burial === 'number' ? { burial: clampNum(p.burial, 0, 1, 0) } : {}),
        ...(typeof p.hp === 'number' ? { hp: clampNum(p.hp, 1, 4000, BUILD_CATALOG[p.kind].baseHp) } : {}),
        ...(typeof p.maxHp === 'number' ? { maxHp: clampNum(p.maxHp, 10, 4000, BUILD_CATALOG[p.kind].baseHp) } : {}),
        ...(typeof p.erosion === 'number' ? { erosion: clampNum(p.erosion, 0, 1.5, 0) } : {}),
        ...(typeof p.lifeAge === 'number' ? { lifeAge: clampNum(p.lifeAge, 0, 1000, 0) } : {}),
        ...(typeof p.lifeDuration === 'number' ? { lifeDuration: clampNum(p.lifeDuration, 30, 1000, 220) } : {}),
        ...(p.lifeStage === 'growing' || p.lifeStage === 'thriving' || p.lifeStage === 'wilting' || p.lifeStage === 'dead'
          ? { lifeStage: p.lifeStage }
          : {}),
      });
    }
  }

  let terrainOffset: number[] | undefined;
  const rawSparse = (obj as { terrainSparse?: unknown }).terrainSparse;
  if (Array.isArray(rawSparse) && rawSparse.length >= 2 && rawSparse.length % 2 === 0) {
    const cleaned = new Array<number>(EROSION_GRID_COUNT).fill(0);
    let hasNonZero = false;
    for (let i = 0; i < rawSparse.length; i += 2) {
      const idx = rawSparse[i];
      const val = rawSparse[i + 1];
      if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < EROSION_GRID_COUNT) {
        const v = clampNum(val, -2.55, 2.35, 0);
        const r = Math.abs(v) < 0.005 ? 0 : Math.round(v * 100) / 100;
        if (r !== 0) {
          cleaned[idx] = r;
          hasNonZero = true;
        }
      }
    }
    if (hasNonZero) terrainOffset = cleaned;
  } else if (Array.isArray(obj.terrainOffset) && obj.terrainOffset.length === EROSION_GRID_COUNT) {
    let hasNonZero = false;
    const cleaned = new Array<number>(EROSION_GRID_COUNT);
    for (let i = 0; i < EROSION_GRID_COUNT; i++) {
      const v = clampNum(obj.terrainOffset[i], -2.55, 2.35, 0);
      cleaned[i] = Math.abs(v) < 0.005 ? 0 : Math.round(v * 100) / 100;
      if (cleaned[i] !== 0) hasNonZero = true;
    }
    if (hasNonZero) terrainOffset = cleaned;
  }

  return {
    version: 3,
    savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
    label: typeof obj.label === 'string' ? obj.label : 'Kreasi Diorama',
    mode,
    dioramaSize,
    customCols,
    customRows,
    oceanScale,
    lushness,
    sandPalette,
    coins: Math.round(clampNum(obj.coins, 0, 999999, 180)),
    wave: Math.round(clampNum(obj.wave, 1, 999, 1)),
    bestWave: Math.round(clampNum(obj.bestWave, 1, 999, 1)),
    keepHp: clampNum(obj.keepHp, 1, 1000, 260),
    maxKeepHp: clampNum(obj.maxKeepHp, 100, 1000, 260),
    season,
    timeOfDay,
    autoTimeCycle,
    seaStateMode,
    wavePowerMode,
    landscape,
    scenario,
    weatherMode,
    autoWeather,
    sunCustom,
    sunAzimuth,
    sunElevation,
    tools,
    cells,
    freeProps,
    ...(terrainOffset ? { terrainOffset } : {}),
  };
}

export function buildSnapshot(params: {
  label: string;
  mode: GameMode;
  dioramaSize: DioramaSize;
  customCols?: number;
  customRows?: number;
  oceanScale?: number;
  lushness: Lushness;
  sandPalette: SandPaletteId;
  coins: number;
  wave: number;
  bestWave: number;
  keepHp: number;
  maxKeepHp: number;
  season: Season;
  timeOfDay: TimeOfDay;
  autoTimeCycle?: boolean;
  seaStateMode?: SeaStateMode;
  wavePowerMode?: WavePowerMode;
  landscape?: LandscapePreset;
  scenario?: EnvironmentScenario;
  weatherMode?: WeatherMode;
  autoWeather?: boolean;
  sunCustom?: boolean;
  sunAzimuth?: number;
  sunElevation?: number;
  tools: ToolLevels;
  grid: GridCellState[];
  freeProps?: SaveSnapshot['freeProps'];
  terrainOffset?: Float32Array;
}): SaveSnapshot {
  let encodedTerrain: number[] | undefined;
  if (params.terrainOffset && params.terrainOffset.length === EROSION_GRID_COUNT) {
    let hasNonZero = false;
    const arr = new Array<number>(EROSION_GRID_COUNT);
    for (let i = 0; i < EROSION_GRID_COUNT; i++) {
      const v = Math.max(-2.55, Math.min(2.35, params.terrainOffset[i]));
      const r = Math.abs(v) < 0.005 ? 0 : Math.round(v * 100) / 100;
      arr[i] = r;
      if (r !== 0) hasNonZero = true;
    }
    if (hasNonZero) encodedTerrain = arr;
  }

  return {
    version: 3,
    savedAt: new Date().toISOString(),
    label: params.label,
    mode: params.mode,
    dioramaSize: params.dioramaSize,
    customCols: params.customCols,
    customRows: params.customRows,
    oceanScale: params.oceanScale ?? 1.75,
    lushness: params.lushness,
    sandPalette: params.sandPalette,
    coins: params.coins,
    wave: params.wave,
    bestWave: params.bestWave,
    keepHp: params.keepHp,
    maxKeepHp: params.maxKeepHp,
    season: params.season,
    timeOfDay: params.timeOfDay,
    autoTimeCycle: params.autoTimeCycle ?? true,
    seaStateMode: params.seaStateMode ?? 'auto',
    wavePowerMode: params.wavePowerMode ?? 'auto',
    landscape: params.landscape ?? 'beach',
    scenario: params.scenario ?? 'normal',
    weatherMode: params.weatherMode ?? 'clear',
    autoWeather: params.autoWeather ?? false,
    sunCustom: params.sunCustom ?? false,
    sunAzimuth: params.sunAzimuth ?? 42,
    sunElevation: params.sunElevation ?? 46,
    tools: { ...params.tools },
    cells: params.grid
      .filter((c) => c.kind !== 'empty')
      .map((c) => ({
        id: c.id,
        kind: c.kind as BuildableKind,
        hp: c.collapsed ? 0 : Math.round(c.hp),
        maxHp: Math.round(c.maxHp),
        stackLevel: c.stackLevel,
        collapsed: c.collapsed,
        erosion: Number(c.erosion.toFixed(3)),
        ...(Math.abs(c.permPushX) > 0.01 ? { permPushX: Number(c.permPushX.toFixed(3)) } : {}),
        ...(Math.abs(c.permPushZ) > 0.01 ? { permPushZ: Number(c.permPushZ.toFixed(3)) } : {}),
        ...(Math.abs(c.permTiltX) > 0.01 ? { permTiltX: Number(c.permTiltX.toFixed(3)) } : {}),
        ...(Math.abs(c.permTiltZ) > 0.01 ? { permTiltZ: Number(c.permTiltZ.toFixed(3)) } : {}),
        ...(Math.abs(c.permRotY) > 0.01 ? { permRotY: Number(c.permRotY.toFixed(3)) } : {}),
        ...(c.offsetY && Math.abs(c.offsetY) > 0.01 ? { offsetY: Number(c.offsetY.toFixed(3)) } : {}),
        ...(c.burial && c.burial > 0.01 ? { burial: Number(c.burial.toFixed(3)) } : {}),
        ...(c.scale && Math.abs(c.scale - 1) > 0.01 ? { scale: Number(c.scale.toFixed(3)) } : {}),
        ...(c.lifeAge !== undefined && c.lifeAge > 0 ? { lifeAge: Number(c.lifeAge.toFixed(2)) } : {}),
        ...(c.lifeDuration !== undefined ? { lifeDuration: Number(c.lifeDuration.toFixed(1)) } : {}),
        ...(c.lifeStage ? { lifeStage: c.lifeStage } : {}),
      })),
    freeProps: params.freeProps ? params.freeProps.map((p) => ({ ...p })) : [],
    ...(encodedTerrain ? { terrainOffset: encodedTerrain } : {}),
  };
}

function serializeSnapshot(snap: SaveSnapshot): string {
  // Compact sparse encoding cuts localStorage size by ~65-90% when terrain is mostly un-sculpted
  if (snap.terrainOffset && snap.terrainOffset.length === EROSION_GRID_COUNT) {
    const sparse: number[] = [];
    for (let i = 0; i < EROSION_GRID_COUNT; i++) {
      const v = snap.terrainOffset[i];
      if (v !== 0) {
        sparse.push(i, v);
      }
    }
    if (sparse.length < EROSION_GRID_COUNT * 0.72) {
      const { terrainOffset: _drop, ...rest } = snap;
      void _drop;
      return JSON.stringify(sparse.length > 0 ? { ...rest, terrainSparse: sparse } : rest);
    }
  }
  return JSON.stringify(snap);
}

export function saveAutoSnapshot(snap: SaveSnapshot): boolean {
  try {
    localStorage.setItem(AUTO_SAVE_KEY, serializeSnapshot(snap));
    return true;
  } catch {
    return false;
  }
}

export function loadAutoSnapshot(): SaveSnapshot | null {
  try {
    const raw = localStorage.getItem(AUTO_SAVE_KEY);
    if (!raw) return null;
    return sanitizeSnapshot(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function clearAutoSnapshot(): void {
  try {
    localStorage.removeItem(AUTO_SAVE_KEY);
  } catch {
    // ignore
  }
}

export function saveSlotSnapshot(slotIndex: number, snap: SaveSnapshot): boolean {
  try {
    localStorage.setItem(`${SLOT_KEY_PREFIX}${slotIndex}`, serializeSnapshot(snap));
    return true;
  } catch {
    return false;
  }
}

export function loadGraphicsSettings(): GraphicsSettings {
  try {
    const raw = localStorage.getItem(GRAPHICS_KEY);
    if (!raw) return { ...DEFAULT_GRAPHICS_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GraphicsSettings>;
    return {
      preset: VALID_GRAPHICS_PRESETS.includes(parsed.preset as GraphicsPreset)
        ? (parsed.preset as GraphicsPreset)
        : DEFAULT_GRAPHICS_SETTINGS.preset,
      shadowQuality: VALID_SHADOW_QUALITIES.includes(parsed.shadowQuality as ShadowQuality)
        ? (parsed.shadowQuality as ShadowQuality)
        : DEFAULT_GRAPHICS_SETTINGS.shadowQuality,
      particleDensity: VALID_PARTICLE_DENSITIES.includes(parsed.particleDensity as ParticleDensity)
        ? (parsed.particleDensity as ParticleDensity)
        : DEFAULT_GRAPHICS_SETTINGS.particleDensity,
      adaptiveFps:
        parsed.adaptiveFps !== undefined
          ? Boolean(parsed.adaptiveFps)
          : DEFAULT_GRAPHICS_SETTINGS.adaptiveFps,
      tiltShiftEnabled:
        parsed.tiltShiftEnabled !== undefined
          ? Boolean(parsed.tiltShiftEnabled)
          : DEFAULT_GRAPHICS_SETTINGS.tiltShiftEnabled,
      tiltShiftStrength: clampNum(
        parsed.tiltShiftStrength,
        0.2,
        2.0,
        DEFAULT_GRAPHICS_SETTINGS.tiltShiftStrength,
      ),
      tiltShiftBand: clampNum(
        parsed.tiltShiftBand,
        0.05,
        0.34,
        DEFAULT_GRAPHICS_SETTINGS.tiltShiftBand,
      ),
      tiltShiftFocusY: clampNum(
        parsed.tiltShiftFocusY,
        0.22,
        0.78,
        DEFAULT_GRAPHICS_SETTINGS.tiltShiftFocusY,
      ),
    };
  } catch {
    return { ...DEFAULT_GRAPHICS_SETTINGS };
  }
}

export function saveGraphicsSettings(settings: GraphicsSettings): void {
  try {
    localStorage.setItem(GRAPHICS_KEY, JSON.stringify(settings));
  } catch {
    // ignore quota errors
  }
}

export function loadSlotSnapshot(slotIndex: number): SaveSnapshot | null {
  try {
    const raw = localStorage.getItem(`${SLOT_KEY_PREFIX}${slotIndex}`);
    if (!raw) return null;
    return sanitizeSnapshot(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function listSlotSnapshots(): Array<SaveSnapshot | null> {
  return [0, 1, 2].map((idx) => loadSlotSnapshot(idx));
}

export function formatSavedTime(iso: string | null): string {
  if (!iso) return 'Belum ada';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Baru saja';
  }
}
