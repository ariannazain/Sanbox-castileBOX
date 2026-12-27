import {
  BUILD_CATALOG,
  DEFAULT_GRAPHICS_SETTINGS,
  DEFAULT_WATER_CLARITY,
  DEFAULT_WATER_DEPTH_CONTRAST,
  EROSION_GRID_COUNT,
  EROSION_GRID_SIZE,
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
  type FineCastleRecipe,
  type VoxelSandSparseData,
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

function sanitizeHexColor(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const trimmed = v.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return null;
}

function resampleTerrainGrid(src: number[], srcSize: number, dstSize: number): number[] {
  const out = new Array<number>(dstSize * dstSize).fill(0);
  if (srcSize < 2 || dstSize < 2) return out;
  for (let dz = 0; dz < dstSize; dz++) {
    const v = (dz / (dstSize - 1)) * (srcSize - 1);
    const z0 = Math.floor(v);
    const z1 = Math.min(srcSize - 1, z0 + 1);
    const tz = v - z0;
    for (let dx = 0; dx < dstSize; dx++) {
      const u = (dx / (dstSize - 1)) * (srcSize - 1);
      const x0 = Math.floor(u);
      const x1 = Math.min(srcSize - 1, x0 + 1);
      const tx = u - x0;
      const a = src[z0 * srcSize + x0] ?? 0;
      const b = src[z0 * srcSize + x1] ?? 0;
      const c = src[z1 * srcSize + x0] ?? 0;
      const d = src[z1 * srcSize + x1] ?? 0;
      const ab = a + (b - a) * tx;
      const cd = c + (d - c) * tx;
      const val = clampNum(ab + (cd - ab) * tz, -2.55, 2.35, 0);
      out[dz * dstSize + dx] = Math.abs(val) < 0.005 ? 0 : Math.round(val * 100) / 100;
    }
  }
  return out;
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
  const customWaterColor = sanitizeHexColor(obj.customWaterColor);
  const waterClarity = clampNum(obj.waterClarity, 0, 1, DEFAULT_WATER_CLARITY);
  const waterDepthContrast = clampNum(obj.waterDepthContrast, 0, 1, DEFAULT_WATER_DEPTH_CONTRAST);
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
  const savedTerrainSize = typeof (obj as { terrainSize?: unknown }).terrainSize === 'number'
    ? Math.round((obj as { terrainSize?: number }).terrainSize!)
    : 0;
  if (Array.isArray(rawSparse) && rawSparse.length >= 2 && rawSparse.length % 2 === 0) {
    let maxIdx = 0;
    for (let i = 0; i < rawSparse.length; i += 2) {
      const idx = rawSparse[i];
      if (typeof idx === 'number' && Number.isInteger(idx) && idx > maxIdx) maxIdx = idx;
    }
    const srcSize =
      savedTerrainSize >= 12 && savedTerrainSize <= 256
        ? savedTerrainSize
        : maxIdx >= 48 * 48
          ? EROSION_GRID_SIZE
          : 48;
    const srcLen = srcSize * srcSize;
    const cleaned = new Array<number>(srcLen).fill(0);
    let hasNonZero = false;
    for (let i = 0; i < rawSparse.length; i += 2) {
      const idx = rawSparse[i];
      const val = rawSparse[i + 1];
      if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < srcLen) {
        const v = clampNum(val, -2.55, 2.35, 0);
        const r = Math.abs(v) < 0.005 ? 0 : Math.round(v * 100) / 100;
        if (r !== 0) {
          cleaned[idx] = r;
          hasNonZero = true;
        }
      }
    }
    if (hasNonZero) {
      terrainOffset = srcSize === EROSION_GRID_SIZE
        ? cleaned
        : resampleTerrainGrid(cleaned, srcSize, EROSION_GRID_SIZE);
    }
  } else if (Array.isArray(obj.terrainOffset)) {
    const srcLen = obj.terrainOffset.length;
    const srcSize = Math.round(Math.sqrt(srcLen));
    if (srcSize * srcSize === srcLen && (srcLen === EROSION_GRID_COUNT || srcSize === 48)) {
      let hasNonZero = false;
      const cleaned = new Array<number>(srcLen);
      for (let i = 0; i < srcLen; i++) {
        const v = clampNum(obj.terrainOffset[i], -2.55, 2.35, 0);
        cleaned[i] = Math.abs(v) < 0.005 ? 0 : Math.round(v * 100) / 100;
        if (cleaned[i] !== 0) hasNonZero = true;
      }
      if (hasNonZero) {
        terrainOffset = srcSize === EROSION_GRID_SIZE
          ? cleaned
          : resampleTerrainGrid(cleaned, srcSize, EROSION_GRID_SIZE);
      }
    }
  }

  let voxelSand: VoxelSandSparseData | undefined;
  const rawVoxel = obj.voxelSand;
  if (rawVoxel && typeof rawVoxel === 'object') {
    const v = rawVoxel as Partial<VoxelSandSparseData>;
    const okMeta =
      typeof v.minX === 'number' && Number.isFinite(v.minX) &&
      typeof v.minY === 'number' && Number.isFinite(v.minY) &&
      typeof v.minZ === 'number' && Number.isFinite(v.minZ) &&
      typeof v.voxelSize === 'number' && Number.isFinite(v.voxelSize) && v.voxelSize >= 0.05 && v.voxelSize <= 1.0 &&
      typeof v.nx === 'number' && Number.isInteger(v.nx) && v.nx >= 4 && v.nx <= 512 &&
      typeof v.ny === 'number' && Number.isInteger(v.ny) && v.ny >= 4 && v.ny <= 256 &&
      typeof v.nz === 'number' && Number.isInteger(v.nz) && v.nz >= 4 && v.nz <= 512 &&
      Array.isArray(v.entries) && v.entries.length >= 2 && v.entries.length <= 140000;
    if (okMeta) {
      const totalVoxels = v.nx! * v.ny! * v.nz!;
      const cleanedEntries: number[] = [];
      const rawEntries = v.entries!;
      for (let i = 0; i + 1 < rawEntries.length; i += 2) {
        const idx = rawEntries[i];
        const q = rawEntries[i + 1];
        if (
          typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < totalVoxels &&
          typeof q === 'number' && Number.isFinite(q)
        ) {
          cleanedEntries.push(idx, Math.max(-5000, Math.min(5000, Math.round(q))));
        }
      }
      if (cleanedEntries.length >= 2) {
        let cleanedMaterials: number[] | undefined;
        const entryCount = cleanedEntries.length >> 1;
        if (Array.isArray(v.materials) && v.materials.length > 0) {
          cleanedMaterials = [];
          const rawMats = v.materials;
          let matCursor = 0;
          for (let i = 0; i + 1 < rawEntries.length; i += 2) {
            const idx = rawEntries[i];
            const q = rawEntries[i + 1];
            const keep =
              typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx < totalVoxels &&
              typeof q === 'number' && Number.isFinite(q);
            if (keep) {
              const rawM = rawMats[matCursor];
              cleanedMaterials.push(
                typeof rawM === 'number' && Number.isFinite(rawM)
                  ? Math.max(0, Math.min(4, Math.round(rawM)))
                  : 1,
              );
            }
            matCursor++;
          }
          if (cleanedMaterials.length !== entryCount) cleanedMaterials = undefined;
        }
        voxelSand = {
          minX: v.minX!,
          minY: v.minY!,
          minZ: v.minZ!,
          voxelSize: v.voxelSize!,
          nx: v.nx!,
          ny: v.ny!,
          nz: v.nz!,
          entries: cleanedEntries,
          ...(cleanedMaterials ? { materials: cleanedMaterials } : {}),
        };
      }
    }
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
    customWaterColor,
    waterClarity,
    waterDepthContrast,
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
    ...(voxelSand ? { voxelSand } : {}),
    ...(typeof obj.erosionEnabled === 'boolean' ? { erosionEnabled: obj.erosionEnabled } : {}),
    ...(typeof obj.waterViscosity === 'number' ? { waterViscosity: clampNum(obj.waterViscosity, 0.15, 1.0, 0.35) } : {}),
    ...(typeof obj.bottlesFound === 'number' ? { bottlesFound: Math.round(clampNum(obj.bottlesFound, 0, 999, 0)) } : {}),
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
  customWaterColor?: string | null;
  waterClarity?: number;
  waterDepthContrast?: number;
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
  voxelSand?: VoxelSandSparseData;
  fineCastles?: FineCastleRecipe[];
  deletedWorldObstacles?: string[];
  erosionEnabled?: boolean;
  waterViscosity?: number;
  bottlesFound?: number;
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
    customWaterColor: sanitizeHexColor(params.customWaterColor),
    waterClarity: clampNum(params.waterClarity, 0, 1, DEFAULT_WATER_CLARITY),
    waterDepthContrast: clampNum(params.waterDepthContrast, 0, 1, DEFAULT_WATER_DEPTH_CONTRAST),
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
    ...(params.voxelSand && params.voxelSand.entries.length >= 2 ? { voxelSand: params.voxelSand } : {}),
    ...(params.fineCastles && params.fineCastles.length > 0 ? { fineCastles: params.fineCastles } : {}),
    ...(params.deletedWorldObstacles && params.deletedWorldObstacles.length > 0
      ? { deletedWorldObstacles: Array.from(new Set(params.deletedWorldObstacles)) }
      : {}),
    erosionEnabled: params.erosionEnabled ?? true,
    waterViscosity: clampNum(params.waterViscosity, 0.15, 1.0, 0.35),
    bottlesFound: Math.round(clampNum(params.bottlesFound, 0, 999, 0)),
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
      return JSON.stringify(
        sparse.length > 0
          ? { ...rest, terrainSize: EROSION_GRID_SIZE, terrainSparse: sparse }
          : rest,
      );
    }
  }
  return JSON.stringify(snap);
}

export type SaveSnapshotResult = 'ok' | 'quota' | 'error';

function isQuotaError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { name?: string; code?: number };
  return (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014
  );
}

export function saveAutoSnapshotResult(snap: SaveSnapshot): SaveSnapshotResult {
  try {
    localStorage.setItem(AUTO_SAVE_KEY, serializeSnapshot(snap));
    return 'ok';
  } catch (err) {
    return isQuotaError(err) ? 'quota' : 'error';
  }
}

export function saveAutoSnapshot(snap: SaveSnapshot): boolean {
  return saveAutoSnapshotResult(snap) === 'ok';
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

export function saveSlotSnapshotResult(slotIndex: number, snap: SaveSnapshot): SaveSnapshotResult {
  try {
    localStorage.setItem(`${SLOT_KEY_PREFIX}${slotIndex}`, serializeSnapshot(snap));
    return 'ok';
  } catch (err) {
    return isQuotaError(err) ? 'quota' : 'error';
  }
}

export function saveSlotSnapshot(slotIndex: number, snap: SaveSnapshot): boolean {
  return saveSlotSnapshotResult(slotIndex, snap) === 'ok';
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
