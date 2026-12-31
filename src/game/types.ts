import type { ExplorerSnapshot } from './explorer';
import type { FineCastleRecipe, VoxelSandSparseData } from './voxelSand';
export type { FineCastleRecipe, VoxelSandSparseData };
export {
  EXPLORER_ACTION_LABELS,
  EXPLORER_CAMERA_LABELS,
  EXPLORER_ITEM_LABELS,
  type ExplorerAction,
  type ExplorerCameraView,
  type ExplorerGender,
  type ExplorerItem,
  type ExplorerSnapshot,
} from './explorer';

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type TimeOfDay = 'morning' | 'noon' | 'sunset' | 'night';
export type GameMode = 'sandbox' | 'defense';
export type DioramaSize = 'mini' | 'medium' | 'large' | 'custom';
export type Lushness = 'tidy' | 'lush';
export type SandPaletteId = 'tropical' | 'coral' | 'pebble' | 'golden' | 'volcanic';
export type SeaStateMode = 'auto' | 'calm' | 'moderate' | 'high';
export type ActiveSeaState = Exclude<SeaStateMode, 'auto'>;
export type WavePowerMode = 'auto' | 'gentle' | 'normal' | 'strong' | 'storm';
export type ActiveWavePower = Exclude<WavePowerMode, 'auto'>;
export type GamePhase = 'idle' | 'prep' | 'wave' | 'paused' | 'gameover';
export type LandscapePreset = 'beach' | 'cape' | 'pier' | 'trench' | 'bay' | 'blank';
export type EnvironmentScenario = 'normal' | 'low_tide' | 'high_tide' | 'flood' | 'tsunami' | 'earthquake';
export type WeatherMode = 'clear' | 'windy' | 'fog' | 'rain' | 'storm';
export type PlacementMode = 'grid' | 'free';
export type BuildBrushMode = 'click' | 'draw' | 'scatter';
export type CatalogCategory = 'kastil' | 'pesisir' | 'alam' | 'pantai' | 'satwa' | 'mainan';

export const EROSION_GRID_SIZE = 96;
export const EROSION_GRID_COUNT = EROSION_GRID_SIZE * EROSION_GRID_SIZE;

export type BuildableKind =
  | 'wall'
  | 'breakwater'
  | 'tower'
  | 'turret'
  | 'castle_gate'
  | 'castle_bridge'
  | 'castle_fort'
  | 'pier_deck'
  | 'flag'
  | 'shell'
  | 'starfish'
  | 'lantern'
  | 'grass'
  | 'bush'
  | 'tree'
  | 'coral'
  | 'reef_rock'
  | 'driftwood'
  | 'rockprop'
  | 'beach_towel'
  | 'umbrella'
  | 'boat'
  | 'fishing_boat'
  | 'bird'
  | 'fish_prop'
  | 'sea_turtle'
  | 'hermit_crab'
  | 'butterfly'
  | 'jellyfish'
  | 'manta_ray'
  | 'living_clam'
  // 25 new creative assets across Kastil, Pesisir, Alam, Pantai
  | 'sand_dome'
  | 'sand_pyramid'
  | 'sand_arch'
  | 'brick_wall'
  | 'brick_house'
  | 'stone_wall'
  | 'stone_chapel'
  | 'wood_wall'
  | 'wood_cabin'
  | 'earth_house'
  | 'ruin_column'
  | 'boardwalk'
  | 'stepping_path'
  | 'mini_lighthouse'
  | 'lifeguard_tower'
  | 'dock_bollard'
  | 'boulder_cluster'
  | 'coastal_pine'
  | 'mossy_arch'
  | 'kelp_cluster'
  | 'campfire'
  | 'beach_chair'
  | 'surfboard'
  | 'crates_barrels'
  | 'lifebuoy'
  // New toys & characters (Mainan)
  | 'toy_car'
  | 'motorbike'
  | 'toy_truck'
  | 'army_soldier'
  | 'army_jeep'
  | 'toy_robot'
  | 'rubber_duck'
  | 'beach_ball'
  | 'sand_bucket'
  // New animals (Satwa)
  | 'seahorse'
  | 'dolphin'
  | 'pelican'
  | 'octopus'
  // New coastal & marine flora / reef (Alam)
  | 'sea_oat'
  | 'hibiscus_bush'
  | 'seagrass_bed'
  | 'sea_anemone'
  | 'fan_coral'
  | 'barnacle_rock'
  // Curated Sandcastle-inspired textured coastal assets
  | 'sand_stairs'
  | 'stone_lantern'
  | 'beach_cabana'
  | 'tiki_torch'
  | 'tussock_flowers'
  | 'sea_anchor'
  | 'wind_chime'
  | 'sluice_gate'
  | 'water_pump'
  | 'square_tower'
  | 'cone_spire';

export type InteractionTool =
  | BuildableKind
  | 'dig'
  | 'raise'
  | 'flatten'
  | 'smooth'
  | 'repair'
  | 'remove'
  | 'move'
  | 'inspect';

export type CrabKind = 'scout' | 'claw' | 'king';
export type CollectibleKind = 'coin' | 'pearl' | 'starfish' | 'bottle';

export type DockTab =
  | 'kastil'
  | 'pesisir'
  | 'alam'
  | 'pantai'
  | 'satwa'
  | 'mainan'
  | 'terrain'
  | 'diorama'
  | 'tools'
  | 'mood'
  | 'save'
  | 'settings';

export interface ToolLevels {
  shovel: number;
  bucket: number;
  mallet: number;
  bell: number;
}

export interface GridCellState {
  id: string;
  gx: number;
  gz: number;
  x: number;
  z: number;
  kind: BuildableKind | 'empty';
  hp: number;
  maxHp: number;
  stackLevel: number; // 1..3 vertical stacking for wall/tower
  mask: number; // N=1, E=2, S=4, W=8 auto-connect bitmask
  wetness: number; // 0..1 dampness from crashing waves (slowly dries)
  wetHeight: number; // 0..1 splash height up the structure
  waterStain: number; // 0..1 lingering tide-line mark left by seawater
  erosion: number; // 0..1 progressive erosion/slumping (1.0 => collapsed)
  collapsed: boolean; // true once wave erosion knocks the sand asset flat
  tiltAngle: number; // radians lean angle for topple/shift/bend assets
  tiltVel: number; // angular velocity for damped spring wobble when hit
  fallProgress: number; // 0..1 smooth collapse transition before swapping to collapsed mound
  hitShake: number; // 0..1 brief recoil vibration when struck by a wave
  collapseStyle: CollapseStyle; // randomized per placed instance
  collapseDirX: number; // -1..1 random lateral direction for topple/shift
  collapseSeed: number; // random seed so each asset melts/reacts uniquely
  wavePushX: number; // temporary damped shift displacement from waves (rocks/driftwood/grass)
  wavePushZ: number;
  wavePushVx: number;
  wavePushVz: number;
  permPushX: number; // permanent accumulated wave drag displacement
  permPushZ: number;
  permTiltX: number; // permanent accumulated tilt/topple angle
  permTiltZ: number;
  permRotY: number;  // permanent accumulated yaw spin when dragged
  toppled: boolean;  // true once big waves knock/flip the prop over
  moundRise: number; // 0..1 smooth settle-in when collapsed mound appears
  dissolve?: number; // 0..1 post-collapse mound dissolution until vanished cleanly
  offsetY?: number; // vertical height offset above ground (for air lift/drop & manual Y)
  vy?: number; // vertical velocity when falling/bouncing
  vTiltX?: number; // angular velocity for tipping/rolling
  vTiltZ?: number;
  burial?: number; // 0..1 how buried in sand (reduced gradually by seawater & big waves)
  isAirborne?: boolean; // true while falling from air
  suspended?: boolean; // true when held at a manual Y height before drop
  scale?: number; // custom user resize multiplier for ALL non-living objects
  lifeAge?: number; // elapsed life cycle seconds for plants & creatures
  lifeDuration?: number; // full natural lifespan in seconds
  lifeStage?: LifeStage; // growing -> thriving -> wilting -> dead
  smoothErosion?: number; // damped visual erosion for silky-smooth progressive crack/wear transitions
}

export interface BuildItemSpec {
  kind: BuildableKind;
  category: CatalogCategory;
  name: string;
  cost: number;
  baseHp: number;
  waveDamping: number;
  coinBonusPerWave?: number;
  stackable?: boolean;
  connects?: boolean;
  drawable?: boolean;
  shortDesc: string;
  accentHex: string;
}

export interface ToolUpgradeSpec {
  key: keyof ToolLevels;
  name: string;
  baseCost: number;
  costStep: number;
  maxLevel: number;
  shortDesc: string;
  valueLabel: (level: number) => string;
}

export interface SaveSnapshot {
  version: number;
  savedAt: string;
  label: string;
  mode: GameMode;
  dioramaSize: DioramaSize;
  customCols?: number;
  customRows?: number;
  oceanScale?: number;
  lushness: Lushness;
  sandPalette?: SandPaletteId;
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
  cells: Array<{
    id: string;
    kind: BuildableKind;
    hp: number;
    maxHp: number;
    stackLevel: number;
    collapsed?: boolean;
    erosion?: number;
    permPushX?: number;
    permPushZ?: number;
    permTiltX?: number;
    permTiltZ?: number;
    permRotY?: number;
    offsetY?: number;
    burial?: number;
    scale?: number;
    lifeAge?: number;
    lifeDuration?: number;
    lifeStage?: LifeStage;
  }>;
  freeProps?: Array<{
    id: string;
    kind: BuildableKind;
    x: number;
    z: number;
    y?: number;
    rotY: number;
    scale: number;
    tiltX?: number;
    tiltZ?: number;
    burial?: number;
    hp?: number;
    maxHp?: number;
    erosion?: number;
    lifeAge?: number;
    lifeDuration?: number;
    lifeStage?: LifeStage;
  }>;
  terrainOffset?: number[];
  voxelSand?: VoxelSandSparseData;
  fineCastles?: FineCastleRecipe[];
  deletedWorldObstacles?: string[];
  erosionEnabled?: boolean;
  waterViscosity?: number;
  bottlesFound?: number;
}

export interface FloatingCallout {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  opacity: number;
}

export interface HudSnapshot {
  mode: GameMode;
  dioramaSize: DioramaSize;
  customCols: number;
  customRows: number;
  oceanScale: number;
  lushness: Lushness;
  sandPalette: SandPaletteId;
  customWaterColor: string | null;
  waterClarity: number;
  waterDepthContrast: number;
  landscape: LandscapePreset;
  scenario: EnvironmentScenario;
  weatherMode: WeatherMode;
  autoWeather: boolean;
  windStrength: number;
  humidity: number;
  rainIntensity: number;
  quakeActive: boolean;
  tsunamiPhase: 'none' | 'drawback' | 'surge' | 'recede';
  placementMode: PlacementMode;
  buildBrushMode: BuildBrushMode;
  sunCustom: boolean;
  sunAzimuth: number;
  sunElevation: number;
  brushRadius: number;
  brushStrength: number;
  drawSpacing: number;
  placeRotation: number;
  placeScale: number;
  canUndo: boolean;
  canRedo: boolean;
  phase: GamePhase;
  coins: number;
  wave: number;
  bestWave: number;
  keepHp: number;
  maxKeepHp: number;
  crabsRemaining: number;
  wavesRemaining: number;
  season: Season;
  timeOfDay: TimeOfDay;
  autoTimeCycle: boolean;
  seaStateMode: SeaStateMode;
  activeSeaState: ActiveSeaState;
  wavePowerMode: WavePowerMode;
  activeWavePower: ActiveWavePower;
  tools: ToolLevels;
  selectedTool: InteractionTool;
  soundEnabled: boolean;
  volume: number;
  builtCount: number;
  erodedCount: number;
  collapsedCount: number;
  displacedCount: number;
  damagedCount: number;
  puddleCount: number;
  sandErosionPercent: number;
  decorBonus: number;
  waveClearToast: string | null;
  activeCollectibles: number;
  floatingCallouts: FloatingCallout[];
  webglError: string | null;
  autoSavedAt: string | null;
  graphics: GraphicsSettings;
  selectedObject: SelectedObjectSnapshot | null;
  debrisCount: number;
  tidePhase: 'rising' | 'falling' | 'slack';
  explorer?: ExplorerSnapshot;
  dayCount: number;
  clockMinutes: number;
  clockText: string;
  autoSeason: boolean;
  remindersEnabled: boolean;
  weatherReminders: WeatherReminder[];
  activeReminderLabel: string | null;
  ambientTempC: number;
  timeSpeed: 0 | 1 | 3;
  voxelTool?: 'none' | 'tower' | 'square_tower' | 'wall' | 'arch' | 'dome' | 'pyramid' | 'cone_spire' | 'bucket' | 'scoop' | 'deposit' | 'sprayer' | 'rake' | 'draw_wall';
  voxelEditedCount?: number;
  erosionEnabled?: boolean;
  waterViscosity?: number;
  bottlesFound?: number;
  totalBottleNotes?: number;
  nodeEditSnapMode?: 'fixed' | 'grid' | 'free';
  draftWall?: {
    phase: 'idle' | 'drawing' | 'adjusting';
    width: number;
    height: number;
    style: 'straight' | 'curve' | 'crenellation';
    pointCount: number;
  };
}

export interface WeatherReminder {
  id: string;
  hour: number;
  minute: number;
  label: string;
  weather: WeatherMode;
  enabled: boolean;
  triggeredDay?: number;
}

export type PlacementSurface = 'sand' | 'water' | 'both';

export interface SelectedObjectSnapshot {
  id: string;
  source: 'free' | 'cell' | 'world' | 'node';
  kind: BuildableKind;
  name: string;
  material: AssetMaterialClass;
  placementSurface: PlacementSurface;
  x: number;
  y: number;
  z: number;
  rotYDeg: number;
  tiltXDeg: number;
  tiltZDeg: number;
  scale: number;
  hp: number;
  maxHp: number;
  burial: number;
  wetness: number;
  inWater: boolean;
  isAirborne: boolean;
  suspended: boolean;
  toppled: boolean;
  isLiving: boolean;
  lifeStage?: LifeStage;
  lifeProgress?: number;
  isControllable?: boolean;
  isBoat?: boolean;
  boatOperational?: boolean;
  isBuildingNode?: boolean;
  nodeShapeType?: string;
  isSmartWall?: boolean;
  lengthScale?: number;
  heightScale?: number;
  wallThickness?: number;
  crenellated?: boolean;
  connectedToId?: string;
  connectedToName?: string;
  linkType?: 'straight' | 'curve' | 'diagonal';
  linkBend?: number;
  canLinkNearby?: boolean;
  autoLinkEnabled?: boolean;
}

export type GraphicsPreset = 'high' | 'balanced' | 'low';
export type ShadowQuality = 'high' | 'medium' | 'off';
export type ParticleDensity = 'high' | 'medium' | 'low';

export interface GraphicsSettings {
  preset: GraphicsPreset;
  shadowQuality: ShadowQuality;
  particleDensity: ParticleDensity;
  adaptiveFps: boolean;
  tiltShiftEnabled: boolean;
  tiltShiftStrength: number;
  tiltShiftBand: number;
  tiltShiftFocusY: number;
}

export const DEFAULT_GRAPHICS_SETTINGS: GraphicsSettings = {
  preset: 'high',
  shadowQuality: 'high',
  particleDensity: 'high',
  adaptiveFps: true,
  tiltShiftEnabled: true,
  tiltShiftStrength: 1.15,
  tiltShiftBand: 0.13,
  tiltShiftFocusY: 0.48,
};

export const GRAPHICS_PRESET_SETTINGS: Record<
  GraphicsPreset,
  Pick<GraphicsSettings, 'preset' | 'shadowQuality' | 'particleDensity'>
> = {
  high: { preset: 'high', shadowQuality: 'high', particleDensity: 'high' },
  balanced: { preset: 'balanced', shadowQuality: 'medium', particleDensity: 'medium' },
  low: { preset: 'low', shadowQuality: 'off', particleDensity: 'low' },
};

export const GRAPHICS_PRESET_LABELS: Record<GraphicsPreset, string> = {
  high: 'Tinggi',
  balanced: 'Seimbang',
  low: 'Hemat',
};

export const SHADOW_QUALITY_LABELS: Record<ShadowQuality, string> = {
  high: 'Tajam',
  medium: 'Sedang',
  off: 'Mati',
};

export const PARTICLE_DENSITY_LABELS: Record<ParticleDensity, string> = {
  high: 'Penuh',
  medium: 'Sedang',
  low: 'Hemat',
};

export interface DioramaMetrics {
  size: DioramaSize;
  cols: number;
  rows: number;
  cellSize: number;
  width: number;      // Total X width of cutaway diorama box
  depth: number;      // Total Z depth of cutaway diorama box
  waterLevel: number; // Top surface Y of ocean inside cutaway box
  floorY: number;     // Bottom Y of cutaway diorama slab
  keepX: number;
  keepZ: number;
  gridStartX: number;
  gridStartZ: number;
  shoreZ: number;     // Approximate Z where water meets sand
  maxZ: number;       // Front edge (+Z) glass wall
  minZ: number;       // Back edge (-Z) bluff
  halfW: number;
  oceanScale: number;
}

export const CELL_SIZE = 1.9;

export const MIN_CUSTOM_COLS = 4;
export const MAX_CUSTOM_COLS = 18;
export const MIN_CUSTOM_ROWS = 3;
export const MAX_CUSTOM_ROWS = 14;
export const MIN_OCEAN_SCALE = 1.0;
export const MAX_OCEAN_SCALE = 3.2;
export const DEFAULT_OCEAN_SCALE = 1.75;

export const DIORAMA_PRESETS: Record<
  DioramaSize,
  { label: string; cols: number; rows: number; extraW: number; extraFront: number; extraBack: number; desc: string }
> = {
  mini: {
    label: 'Mini',
    cols: 6,
    rows: 5,
    extraW: 5.2,
    extraFront: 6.4,
    extraBack: 5.4,
    desc: '6×5 petak · akrab & ringkas',
  },
  medium: {
    label: 'Sedang',
    cols: 8,
    rows: 6,
    extraW: 6.4,
    extraFront: 7.4,
    extraBack: 6.0,
    desc: '8×6 petak · seimbang & lega',
  },
  large: {
    label: 'Luas',
    cols: 10,
    rows: 7,
    extraW: 7.4,
    extraFront: 8.2,
    extraBack: 6.6,
    desc: '10×7 petak · benteng besar',
  },
  custom: {
    label: 'Kustom',
    cols: 12,
    rows: 8,
    extraW: 7.4,
    extraFront: 8.4,
    extraBack: 6.6,
    desc: 'Atur lebar & panjang bebas',
  },
};

export function clampCustomDims(cols: number, rows: number): { cols: number; rows: number } {
  return {
    cols: Math.max(MIN_CUSTOM_COLS, Math.min(MAX_CUSTOM_COLS, Math.round(cols))),
    rows: Math.max(MIN_CUSTOM_ROWS, Math.min(MAX_CUSTOM_ROWS, Math.round(rows))),
  };
}

export function getDioramaMetrics(
  size: DioramaSize,
  customCols = 12,
  customRows = 8,
  oceanScale = DEFAULT_OCEAN_SCALE,
): DioramaMetrics {
  const preset = DIORAMA_PRESETS[size];
  const dims =
    size === 'custom'
      ? clampCustomDims(customCols, customRows)
      : { cols: preset.cols, rows: preset.rows };
  const cols = dims.cols;
  const rows = dims.rows;
  const clampedOcean = Math.max(MIN_OCEAN_SCALE, Math.min(MAX_OCEAN_SCALE, oceanScale));
  const extraW =
    size === 'custom'
      ? Math.max(4.8, Math.min(9.0, 4.2 + cols * 0.28))
      : preset.extraW;
  const baseFront =
    size === 'custom'
      ? Math.max(6.2, Math.min(10.0, 5.4 + rows * 0.36))
      : preset.extraFront;
  const extraFront = baseFront * clampedOcean;
  const extraBack =
    size === 'custom'
      ? Math.max(5.2, Math.min(7.8, 4.6 + rows * 0.24))
      : preset.extraBack;

  const gridW = cols * CELL_SIZE;
  const gridD = rows * CELL_SIZE;
  const width = gridW + extraW;
  const depth = gridD + extraFront + extraBack;
  const halfW = width / 2;
  const minZ = -depth / 2;
  const maxZ = depth / 2;

  // Keep sits comfortably near the upper plateau (-Z)
  const keepZ = minZ + extraBack * 0.62;
  const gridStartX = -((cols - 1) * CELL_SIZE) / 2;
  const gridStartZ = keepZ + 3.8;
  const shoreZ = gridStartZ + (rows - 1) * CELL_SIZE + 2.15;

  return {
    size,
    cols,
    rows,
    cellSize: CELL_SIZE,
    width,
    depth,
    waterLevel: 0.14,
    floorY: -2.85,
    keepX: 0,
    keepZ,
    gridStartX,
    gridStartZ,
    shoreZ,
    maxZ,
    minZ,
    halfW,
    oceanScale: clampedOcean,
  };
}

export function createInitialGrid(metrics: DioramaMetrics): GridCellState[] {
  const cells: GridCellState[] = [];
  for (let gz = 0; gz < metrics.rows; gz++) {
    for (let gx = 0; gx < metrics.cols; gx++) {
      cells.push({
        id: `${gx}_${gz}`,
        gx,
        gz,
        x: metrics.gridStartX + gx * metrics.cellSize,
        z: metrics.gridStartZ + gz * metrics.cellSize,
        kind: 'empty',
        hp: 0,
        maxHp: 0,
        stackLevel: 1,
        mask: 0,
        wetness: 0,
        wetHeight: 0,
        waterStain: 0,
        erosion: 0,
        collapsed: false,
        tiltAngle: 0,
        tiltVel: 0,
        fallProgress: 0,
        hitShake: 0,
        collapseStyle: 'melt',
        collapseDirX: (Math.random() - 0.5) * 1.4,
        collapseSeed: Math.random() * 100,
        wavePushX: 0,
        wavePushZ: 0,
        wavePushVx: 0,
        wavePushVz: 0,
        permPushX: 0,
        permPushZ: 0,
        permTiltX: 0,
        permTiltZ: 0,
        permRotY: 0,
        toppled: false,
        moundRise: 1,
      });
    }
  }
  return cells;
}

export const LANDSCAPE_PRESETS: Record<
  LandscapePreset,
  { id: LandscapePreset; label: string; desc: string }
> = {
  beach: {
    id: 'beach',
    label: 'Pantai',
    desc: 'Lereng pantai tropis alami',
  },
  cape: {
    id: 'cape',
    label: 'Tanjung',
    desc: 'Semenanjung menjorok ke laut',
  },
  bay: {
    id: 'bay',
    label: 'Teluk',
    desc: 'Cekungan pantai tenang melengkung',
  },
  pier: {
    id: 'pier',
    label: 'Dermaga',
    desc: 'Tebing datar & alur laut dalam',
  },
  trench: {
    id: 'trench',
    label: 'Palung Laut',
    desc: 'Cekungan laut curam & bervolume',
  },
  blank: {
    id: 'blank',
    label: 'Kanvas Kosong',
    desc: 'Pasir datar untuk dibentuk sendiri',
  },
};

export const SCENARIO_LABELS: Record<EnvironmentScenario, string> = {
  normal: 'Normal',
  low_tide: 'Air Surut',
  high_tide: 'Air Pasang',
  flood: 'Banjir',
  tsunami: 'Tsunami',
  earthquake: 'Gempa Bumi',
};

// Compute terrain height inside the volumetric cutaway diorama box
export function groundHeightAt(
  x: number,
  z: number,
  m: DioramaMetrics,
  landscape: LandscapePreset = 'beach',
): number {
  if (landscape === 'blank') {
    const gentle = Math.sin(x * 0.25) * Math.cos(z * 0.25) * 0.02;
    return 0.72 + gentle;
  }

  const plateauEdge = m.shoreZ - 1.55;
  const nx = x / Math.max(m.halfW, 1); // -1..1
  let y = 0.88;

  if (landscape === 'cape') {
    // Peninsula jutting forward in the center while sides drop smoothly into deep water
    const capeShift = Math.exp(-nx * nx * 3.1) * 3.2 - (Math.abs(nx) > 0.55 ? 0.9 : 0);
    const edge = plateauEdge + capeShift;
    if (z > edge) {
      const t = Math.min(Math.max((z - edge) / (m.maxZ - edge + 0.8), 0), 1.0);
      y -= (t * t * (3 - 2 * t) * 0.6 + Math.pow(t, 1.35) * 0.4) * 3.05;
    }
    const sideSlope = Math.max(0, Math.abs(nx) - 0.35);
    if (z > m.keepZ + 1.5) {
      y -= sideSlope * sideSlope * 2.1 * Math.min(1, (z - (m.keepZ + 1.5)) / 4.2);
    }
  } else if (landscape === 'bay') {
    // Curved crescent cove opening at the center with enclosing rocky headlands on both flanks
    const bayCurve = Math.cos(Math.min(Math.abs(nx) * 1.35, Math.PI * 0.5));
    const edge = plateauEdge - bayCurve * 3.1 + 1.1;
    if (z > edge) {
      const t = Math.min(Math.max((z - edge) / (m.maxZ - edge + 0.55), 0), 1.0);
      y -= (t * t * (3 - 2 * t) * 0.65 + Math.pow(t, 1.3) * 0.35) * 2.75;
    }
    if (Math.abs(nx) > 0.58) {
      const ht = (Math.abs(nx) - 0.58) / 0.42;
      y += ht * ht * 0.82 * Math.max(0, 1 - Math.max(0, (z - m.shoreZ - 2.0) / 3.5));
    }
  } else if (landscape === 'pier') {
    // Flat coastal seawall landing dropping sharply into a navigable harbor channel
    const harborEdge = plateauEdge - 0.8;
    if (z > harborEdge) {
      const t = Math.min(Math.max((z - harborEdge) / 2.6, 0), 1.0);
      y -= Math.pow(t, 0.85) * 2.65;
    }
    // Slight wooden jetty raised spine on left-center
    if (Math.abs(x + m.halfW * 0.25) < 1.1 && z > harborEdge - 0.5 && z < m.maxZ - 2.6) {
      y = Math.max(y, -0.65);
    }
  } else if (landscape === 'trench') {
    // Dramatic shelf drop-off into a deep ocean trench carved across the seaward basin
    if (z > plateauEdge - 0.4) {
      const t = Math.min(Math.max((z - (plateauEdge - 0.4)) / (m.maxZ - plateauEdge + 0.5), 0), 1.0);
      const shelf = t * t * (3 - 2 * t);
      y -= shelf * 2.35;
      // Deep central canyon/trench running along X with natural walls
      const trenchCenterZ = m.shoreZ + (m.maxZ - m.shoreZ) * 0.52;
      const distT = Math.abs(z - trenchCenterZ);
      const trenchMask = Math.exp(-(distT * distT) / 4.2) * Math.exp(-(nx * nx) * 0.8);
      y -= trenchMask * 1.45;
    }
  } else {
    // Classic smooth tropical beach slope down into deep underwater seabed
    if (z > plateauEdge) {
      const t = Math.min(Math.max((z - plateauEdge) / (m.maxZ - plateauEdge + 0.35), 0), 1.0);
      const smooth = t * t * (3 - 2 * t);
      const shelf = Math.pow(t, 1.35);
      y -= (smooth * 0.62 + shelf * 0.38) * 2.95;
    }
  }

  // Gentle dune rise behind the keep along -Z edge
  const backStart = m.keepZ - 1.2;
  if (z < backStart) {
    const bt = Math.min(Math.max((backStart - z) / (backStart - m.minZ + 0.5), 0), 1.0);
    y += bt * bt * 1.12;
  }

  // Soft side dunes flanking the build area (keeps build grid flat & readable)
  const edgeLimit = (m.cols * m.cellSize) / 2 + 0.4;
  const ax = Math.abs(x);
  if (landscape !== 'cape' && ax > edgeLimit && z < m.shoreZ - 0.5) {
    const st = Math.min((ax - edgeLimit) / 3.4, 1.0);
    y += st * st * (landscape === 'bay' ? 0.48 : 0.62);
  }

  // Organic micro-undulation outside keep & grid center
  const gentleRipple = Math.sin(x * 0.34) * Math.cos(z * 0.31) * 0.045;
  return Math.max(m.floorY + 0.25, y + gentleRipple);
}

// 8-way bitmask directions for auto-connecting neighbors (horizontal, vertical & diagonal!)
export const DIR_N = 1;   // gz - 1 (-Z)
export const DIR_E = 2;   // gx + 1 (+X)
export const DIR_S = 4;   // gz + 1 (+Z)
export const DIR_W = 8;   // gx - 1 (-X)
export const DIR_NE = 16; // gx + 1, gz - 1
export const DIR_SE = 32; // gx + 1, gz + 1
export const DIR_SW = 64; // gx - 1, gz + 1
export const DIR_NW = 128; // gx - 1, gz - 1

export function isWallConnectable(kind: BuildableKind | 'empty'): boolean {
  return (
    kind === 'wall' ||
    kind === 'tower' ||
    kind === 'square_tower' ||
    kind === 'cone_spire' ||
    kind === 'castle_gate' ||
    kind === 'castle_bridge' ||
    kind === 'castle_fort' ||
    kind === 'sand_dome' ||
    kind === 'sand_pyramid' ||
    kind === 'sand_arch' ||
    kind === 'turret' ||
    kind === 'brick_wall' ||
    kind === 'brick_house' ||
    kind === 'stone_wall' ||
    kind === 'stone_chapel' ||
    kind === 'ruin_column' ||
    kind === 'wood_wall' ||
    kind === 'wood_cabin' ||
    kind === 'earth_house'
  );
}

export function isBrickWallConnectable(kind: BuildableKind | 'empty'): boolean {
  return isWallConnectable(kind);
}

export function isStoneWallConnectable(kind: BuildableKind | 'empty'): boolean {
  return isWallConnectable(kind) || kind === 'breakwater';
}

export function isWoodWallConnectable(kind: BuildableKind | 'empty'): boolean {
  return isWallConnectable(kind) || kind === 'pier_deck' || kind === 'boardwalk';
}

export function isBreakwaterConnectable(kind: BuildableKind | 'empty'): boolean {
  return kind === 'breakwater' || kind === 'reef_rock' || kind === 'boulder_cluster' || isWallConnectable(kind);
}

export function isPierConnectable(kind: BuildableKind | 'empty'): boolean {
  return kind === 'pier_deck' || kind === 'boardwalk' || kind === 'stepping_path' || kind === 'wood_wall' || kind === 'wood_cabin';
}

export function isPathConnectable(kind: BuildableKind | 'empty'): boolean {
  return kind === 'stepping_path' || kind === 'boardwalk' || kind === 'pier_deck' || isWallConnectable(kind);
}

export function isConnectableKind(kind: BuildableKind | 'empty'): boolean {
  return (
    isWallConnectable(kind) ||
    isBreakwaterConnectable(kind) ||
    isPierConnectable(kind) ||
    isPathConnectable(kind)
  );
}

export function isSeaAnimalOnly(kind: BuildableKind): boolean {
  return (
    kind === 'fish_prop' ||
    kind === 'jellyfish' ||
    kind === 'manta_ray' ||
    kind === 'kelp_cluster' ||
    kind === 'coral' ||
    kind === 'seahorse' ||
    kind === 'dolphin' ||
    kind === 'octopus' ||
    kind === 'seagrass_bed' ||
    kind === 'sea_anemone' ||
    kind === 'fan_coral'
  );
}

export function getPlacementSurface(kind: BuildableKind): PlacementSurface {
  if (isSeaAnimalOnly(kind)) return 'water';
  if (
    // Vessels & floating toys/props work on both sand and water
    kind === 'boat' ||
    kind === 'fishing_boat' ||
    kind === 'lifebuoy' ||
    kind === 'rubber_duck' ||
    kind === 'beach_ball' ||
    kind === 'sand_bucket' ||
    kind === 'driftwood' ||
    kind === 'shell' ||
    kind === 'living_clam' ||
    // Amphibious & coastal animals
    kind === 'sea_turtle' ||
    kind === 'hermit_crab' ||
    kind === 'starfish' ||
    kind === 'bird' ||
    kind === 'pelican' ||
    kind === 'butterfly' ||
    // Coastal structures/rocks that sit on shoreline or seabed
    kind === 'pier_deck' ||
    kind === 'breakwater' ||
    kind === 'reef_rock' ||
    kind === 'barnacle_rock' ||
    kind === 'rockprop' ||
    kind === 'boulder_cluster' ||
    kind === 'mossy_arch' ||
    kind === 'sea_anchor'
  ) {
    return 'both';
  }
  return 'sand';
}

export function getPlacementSurfaceLabel(kind: BuildableKind): string {
  const s = getPlacementSurface(kind);
  if (s === 'water') return 'Hanya Air';
  if (s === 'both') return 'Pasir & Air';
  if (isSandCastleKind(kind)) return 'Hanya Pasir';
  return 'Di Atas Pasir';
}

export function isSandCastleKind(kind: BuildableKind): boolean {
  return (
    kind === 'wall' ||
    kind === 'tower' ||
    kind === 'square_tower' ||
    kind === 'cone_spire' ||
    kind === 'castle_gate' ||
    kind === 'castle_bridge' ||
    kind === 'castle_fort' ||
    kind === 'turret' ||
    kind === 'sand_dome' ||
    kind === 'sand_pyramid' ||
    kind === 'sand_arch' ||
    kind === 'sand_stairs'
  );
}

export function isDrawableKind(kind: BuildableKind): boolean {
  return Boolean(BUILD_CATALOG[kind]?.drawable);
}

export function isBuoyantKind(kind: BuildableKind): boolean {
  return (
    kind === 'boat' ||
    kind === 'fishing_boat' ||
    kind === 'driftwood' ||
    kind === 'shell' ||
    kind === 'living_clam' ||
    kind === 'lifebuoy' ||
    kind === 'rubber_duck' ||
    kind === 'beach_ball' ||
    kind === 'sand_bucket'
  );
}

export type AssetMaterialClass =
  | 'sand'
  | 'earth'
  | 'wood'
  | 'brick'
  | 'foliage'
  | 'stone'
  | 'coral'
  | 'fabric'
  | 'vessel'
  | 'light_prop'
  | 'fauna';

export interface EnvironmentResponseProfile {
  /** How strongly wind pushes/sways this class (0 = anchored, 1+ = light/high sail area) */
  windDrag: number;
  /** How quickly rain wets surfaces (multiplier on rain intensity) */
  rainWetRate: number;
  /** How fast rain erodes/melts this class (only sand/earth erode noticeably) */
  rainErosion: number;
  /** How strongly waves drag & displace this class */
  waveDrag: number;
  /** How quickly drying happens relative to humidity */
  drySpeed: number;
  /** Biological growth boost during rain (plants/flora only) */
  bioRainGrowth: number;
  /** Biological stress/wilting during severe storms */
  bioStormStress: number;
  /** Whether rain extinguishes flame/light output (e.g. campfire, lantern) */
  rainExtinguish: boolean;
}

export const ENVIRONMENT_RESPONSE_MAP: Record<AssetMaterialClass, EnvironmentResponseProfile> = {
  sand: {
    windDrag: 0.04,
    rainWetRate: 0.62,
    rainErosion: 0.022,
    waveDrag: 0.14,
    drySpeed: 0.036,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  earth: {
    windDrag: 0.03,
    rainWetRate: 0.55,
    rainErosion: 0.011,
    waveDrag: 0.1,
    drySpeed: 0.032,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  wood: {
    windDrag: 0.18,
    rainWetRate: 0.48,
    rainErosion: 0.0025,
    waveDrag: 0.44,
    drySpeed: 0.038,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  brick: {
    windDrag: 0.02,
    rainWetRate: 0.42,
    rainErosion: 0.0008,
    waveDrag: 0.06,
    drySpeed: 0.044,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  foliage: {
    windDrag: 0.85,
    rainWetRate: 0.68,
    rainErosion: 0.001,
    waveDrag: 0.32,
    drySpeed: 0.042,
    bioRainGrowth: 0.65,
    bioStormStress: 0.28,
    rainExtinguish: false,
  },
  stone: {
    windDrag: 0.0,
    rainWetRate: 0.36,
    rainErosion: 0.0003,
    waveDrag: 0.04,
    drySpeed: 0.052,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  coral: {
    windDrag: 0.02,
    rainWetRate: 0.2,
    rainErosion: 0.0005,
    waveDrag: 0.12,
    drySpeed: 0.026,
    bioRainGrowth: 0.12,
    bioStormStress: 0.18,
    rainExtinguish: false,
  },
  fabric: {
    windDrag: 1.15,
    rainWetRate: 0.78,
    rainErosion: 0.003,
    waveDrag: 0.86,
    drySpeed: 0.03,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  vessel: {
    windDrag: 0.92,
    rainWetRate: 0.56,
    rainErosion: 0.0015,
    waveDrag: 1.0,
    drySpeed: 0.04,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: false,
  },
  light_prop: {
    windDrag: 0.42,
    rainWetRate: 0.54,
    rainErosion: 0.002,
    waveDrag: 0.68,
    drySpeed: 0.048,
    bioRainGrowth: 0,
    bioStormStress: 0,
    rainExtinguish: true,
  },
  fauna: {
    windDrag: 0.55,
    rainWetRate: 0.5,
    rainErosion: 0,
    waveDrag: 0.52,
    drySpeed: 0.06,
    bioRainGrowth: 0.08,
    bioStormStress: 0.22,
    rainExtinguish: false,
  },
};

export interface WeatherPresetConfig {
  label: string;
  windStrength: number;
  rainIntensity: number;
  humidity: number;
  fogBoost: number;
  waveBoost: number;
  skyDarken: number;
  cloudSpeedMul: number;
  sandWetRate: number;
  beamBoost: number;
}

export const WEATHER_ORDER: WeatherMode[] = ['clear', 'windy', 'fog', 'rain', 'storm'];

export const WEATHER_LABELS: Record<WeatherMode, string> = {
  clear: 'Cerah',
  windy: 'Berangin',
  fog: 'Berkabut',
  rain: 'Hujan',
  storm: 'Badai',
};

export const WEATHER_PRESETS: Record<WeatherMode, WeatherPresetConfig> = {
  clear: {
    label: 'Cerah',
    windStrength: 0.16,
    rainIntensity: 0,
    humidity: 0.42,
    fogBoost: 0,
    waveBoost: 0,
    skyDarken: 0,
    cloudSpeedMul: 1.0,
    sandWetRate: 0,
    beamBoost: 0,
  },
  windy: {
    label: 'Berangin',
    windStrength: 0.72,
    rainIntensity: 0,
    humidity: 0.48,
    fogBoost: 0.0025,
    waveBoost: 0.34,
    skyDarken: 0.06,
    cloudSpeedMul: 2.35,
    sandWetRate: 0,
    beamBoost: 0.06,
  },
  fog: {
    label: 'Berkabut',
    windStrength: 0.22,
    rainIntensity: 0,
    humidity: 0.88,
    fogBoost: 0.022,
    waveBoost: 0.04,
    skyDarken: 0.14,
    cloudSpeedMul: 0.62,
    sandWetRate: 0.008,
    beamBoost: 0.45,
  },
  rain: {
    label: 'Hujan',
    windStrength: 0.56,
    rainIntensity: 0.76,
    humidity: 0.94,
    fogBoost: 0.011,
    waveBoost: 0.42,
    skyDarken: 0.28,
    cloudSpeedMul: 1.85,
    sandWetRate: 0.065,
    beamBoost: 0.36,
  },
  storm: {
    label: 'Badai',
    windStrength: 1.0,
    rainIntensity: 1.0,
    humidity: 0.98,
    fogBoost: 0.018,
    waveBoost: 0.88,
    skyDarken: 0.46,
    cloudSpeedMul: 3.1,
    sandWetRate: 0.11,
    beamBoost: 0.62,
  },
};

export function getAssetMaterialClass(kind: BuildableKind): AssetMaterialClass {
  if (isSandCastleKind(kind)) return 'sand';
  if (kind === 'earth_house') return 'earth';
  if (kind === 'brick_wall' || kind === 'brick_house' || kind === 'mini_lighthouse') return 'brick';
  if (
    kind === 'pier_deck' ||
    kind === 'driftwood' ||
    kind === 'boardwalk' ||
    kind === 'wood_wall' ||
    kind === 'wood_cabin' ||
    kind === 'lifeguard_tower' ||
    kind === 'dock_bollard' ||
    kind === 'crates_barrels' ||
    kind === 'surfboard' ||
    kind === 'beach_cabana' ||
    kind === 'wind_chime' ||
    kind === 'sluice_gate' ||
    kind === 'water_pump'
  ) {
    return 'wood';
  }
  if (
    kind === 'tree' ||
    kind === 'bush' ||
    kind === 'grass' ||
    kind === 'coastal_pine' ||
    kind === 'kelp_cluster' ||
    kind === 'sea_oat' ||
    kind === 'hibiscus_bush' ||
    kind === 'seagrass_bed' ||
    kind === 'tussock_flowers'
  ) {
    return 'foliage';
  }
  if (
    kind === 'rockprop' ||
    kind === 'breakwater' ||
    kind === 'stone_wall' ||
    kind === 'stone_chapel' ||
    kind === 'ruin_column' ||
    kind === 'stepping_path' ||
    kind === 'boulder_cluster' ||
    kind === 'mossy_arch' ||
    kind === 'barnacle_rock' ||
    kind === 'stone_lantern' ||
    kind === 'sea_anchor'
  ) {
    return 'stone';
  }
  if (kind === 'coral' || kind === 'reef_rock' || kind === 'fan_coral' || kind === 'sea_anemone') return 'coral';
  if (kind === 'umbrella' || kind === 'beach_towel' || kind === 'flag' || kind === 'beach_chair') return 'fabric';
  if (kind === 'boat' || kind === 'fishing_boat') return 'vessel';
  if (
    kind === 'bird' ||
    kind === 'fish_prop' ||
    kind === 'sea_turtle' ||
    kind === 'hermit_crab' ||
    kind === 'butterfly' ||
    kind === 'jellyfish' ||
    kind === 'manta_ray' ||
    kind === 'living_clam' ||
    kind === 'starfish' ||
    kind === 'seahorse' ||
    kind === 'dolphin' ||
    kind === 'pelican' ||
    kind === 'octopus'
  ) {
    return 'fauna';
  }
  return 'light_prop'; // shell, lantern, campfire, lifebuoy, toys
}

export function isFaunaKind(kind: BuildableKind): boolean {
  return getAssetMaterialClass(kind) === 'fauna';
}

export type LifeStage = 'growing' | 'thriving' | 'wilting' | 'dead';

export function isLivingKind(kind: BuildableKind): boolean {
  const mc = getAssetMaterialClass(kind);
  if (mc === 'fauna' || mc === 'foliage') return true;
  return (
    kind === 'coral' ||
    kind === 'fan_coral' ||
    kind === 'sea_anemone' ||
    kind === 'kelp_cluster' ||
    kind === 'seagrass_bed' ||
    kind === 'bush' ||
    kind === 'grass' ||
    kind === 'tree' ||
    kind === 'coastal_pine' ||
    kind === 'hibiscus_bush' ||
    kind === 'sea_oat' ||
    kind === 'tussock_flowers'
  );
}

export function getLifeDurationForKind(kind: BuildableKind): number {
  if (kind === 'butterfly' || kind === 'grass' || kind === 'sea_oat' || kind === 'tussock_flowers') return 120;
  if (kind === 'hibiscus_bush' || kind === 'bush' || kind === 'living_clam' || kind === 'hermit_crab') return 180;
  if (kind === 'fish_prop' || kind === 'seahorse' || kind === 'jellyfish' || kind === 'starfish' || kind === 'bird' || kind === 'pelican') return 210;
  if (kind === 'dolphin' || kind === 'manta_ray' || kind === 'sea_turtle' || kind === 'octopus') return 260;
  if (kind === 'coral' || kind === 'fan_coral' || kind === 'sea_anemone' || kind === 'kelp_cluster' || kind === 'seagrass_bed') return 290;
  if (kind === 'tree' || kind === 'coastal_pine') return 360;
  return 240;
}

export function getLifeStageLabel(stage: LifeStage): string {
  if (stage === 'growing') return 'Tumbuh';
  if (stage === 'thriving') return 'Subur';
  if (stage === 'wilting') return 'Layu';
  return 'Mati';
}

export type CollapseStyle = 'melt' | 'topple' | 'slump' | 'shift';

export function getCollapseStyleForKind(kind: BuildableKind): CollapseStyle {
  if (
    kind === 'tower' ||
    kind === 'flag' ||
    kind === 'lantern' ||
    kind === 'stone_lantern' ||
    kind === 'tiki_torch' ||
    kind === 'wind_chime' ||
    kind === 'umbrella' ||
    kind === 'tree'
  ) {
    return 'topple';
  }
  return 'melt';
}

export function pickRandomCollapseStyle(kind: BuildableKind): CollapseStyle {
  const r = Math.random();
  if (
    kind === 'tower' ||
    kind === 'flag' ||
    kind === 'lantern' ||
    kind === 'stone_lantern' ||
    kind === 'tiki_torch' ||
    kind === 'wind_chime' ||
    kind === 'umbrella' ||
    kind === 'tree'
  ) {
    if (r < 0.42) return 'topple';
    if (r < 0.72) return 'shift';
    if (r < 0.88) return 'melt';
    return 'slump';
  }
  if (
    kind === 'wall' ||
    kind === 'breakwater' ||
    kind === 'castle_gate' ||
    kind === 'castle_bridge' ||
    kind === 'castle_fort'
  ) {
    if (r < 0.34) return 'melt';
    if (r < 0.62) return 'slump';
    if (r < 0.82) return 'shift';
    return 'topple';
  }
  if (r < 0.32) return 'melt';
  if (r < 0.58) return 'shift';
  if (r < 0.82) return 'topple';
  return 'slump';
}

export function computeGridMasks(grid: GridCellState[], cols: number, rows: number): void {
  const byCoord = new Map<string, GridCellState>();
  for (const c of grid) byCoord.set(`${c.gx}_${c.gz}`, c);

  for (const c of grid) {
    if (c.kind === 'empty' || c.collapsed) {
      c.mask = 0;
      continue;
    }
    const matchFn =
      c.kind === 'brick_wall'
        ? isBrickWallConnectable
        : c.kind === 'stone_wall'
          ? isStoneWallConnectable
          : c.kind === 'wood_wall'
            ? isWoodWallConnectable
            : c.kind === 'stepping_path'
              ? isPathConnectable
              : c.kind === 'breakwater' || c.kind === 'reef_rock' || c.kind === 'boulder_cluster'
                ? isBreakwaterConnectable
                : c.kind === 'pier_deck' || c.kind === 'boardwalk'
                  ? isPierConnectable
                  : isWallConnectable(c.kind)
                    ? isWallConnectable
                    : null;
    if (!matchFn) {
      c.mask = 0;
      continue;
    }
    let mask = 0;
    const hasAt = (gx: number, gz: number) => {
      if (gx < 0 || gx >= cols || gz < 0 || gz >= rows) return false;
      const nb = byCoord.get(`${gx}_${gz}`);
      return Boolean(nb && !nb.collapsed && matchFn(nb.kind));
    };
    if (hasAt(c.gx, c.gz - 1)) mask |= DIR_N;
    if (hasAt(c.gx + 1, c.gz)) mask |= DIR_E;
    if (hasAt(c.gx, c.gz + 1)) mask |= DIR_S;
    if (hasAt(c.gx - 1, c.gz)) mask |= DIR_W;
    // Diagonal auto-connect!
    if (hasAt(c.gx + 1, c.gz - 1)) mask |= DIR_NE;
    if (hasAt(c.gx + 1, c.gz + 1)) mask |= DIR_SE;
    if (hasAt(c.gx - 1, c.gz + 1)) mask |= DIR_SW;
    if (hasAt(c.gx - 1, c.gz - 1)) mask |= DIR_NW;
    c.mask = mask;
  }
}

export const BUILD_CATALOG: Record<BuildableKind, BuildItemSpec> = {
  // ── 1. KASTIL (17 items: Sand Castles, Brick, Stone, Wood & Earth Buildings) ──
  wall: {
    kind: 'wall',
    category: 'kastil',
    name: 'Dinding Pasir',
    cost: 20,
    baseHp: 115,
    waveDamping: 0.34,
    stackable: true,
    connects: true,
    drawable: true,
    shortDesc: 'Menyatu otomatis · seret gambar',
    accentHex: '#d9a45b',
  },
  tower: {
    kind: 'tower',
    category: 'kastil',
    name: 'Menara Bulat',
    cost: 42,
    baseHp: 210,
    waveDamping: 0.48,
    stackable: true,
    connects: true,
    shortDesc: 'Voxel 3D · mahkota merlon bulat',
    accentHex: '#c98842',
  },
  square_tower: {
    kind: 'square_tower',
    category: 'kastil',
    name: 'Menara Kotak',
    cost: 44,
    baseHp: 220,
    waveDamping: 0.5,
    stackable: true,
    connects: true,
    shortDesc: 'Voxel 3D · 8 merlon kotak rapi',
    accentHex: '#c78c47',
  },
  cone_spire: {
    kind: 'cone_spire',
    category: 'kastil',
    name: 'Menara Kerucut',
    cost: 24,
    baseHp: 130,
    waveDamping: 0.34,
    shortDesc: 'Voxel 3D · puncak kerucut pasir',
    accentHex: '#d9a45b',
  },
  turret: {
    kind: 'turret',
    category: 'kastil',
    name: 'Menara Kerang',
    cost: 60,
    baseHp: 125,
    waveDamping: 0.24,
    shortDesc: 'Menembak kepiting otomatis',
    accentHex: '#3b82a6',
  },
  castle_gate: {
    kind: 'castle_gate',
    category: 'kastil',
    name: 'Gerbang Pasir',
    cost: 36,
    baseHp: 175,
    waveDamping: 0.44,
    stackable: true,
    connects: true,
    shortDesc: 'Gapura lengkung · cetak ember',
    accentHex: '#d49d56',
  },
  castle_bridge: {
    kind: 'castle_bridge',
    category: 'kastil',
    name: 'Jembatan Pasir',
    cost: 30,
    baseHp: 148,
    waveDamping: 0.36,
    connects: true,
    drawable: true,
    shortDesc: 'Lengkung benteng · seret gambar',
    accentHex: '#d9a45b',
  },
  castle_fort: {
    kind: 'castle_fort',
    category: 'kastil',
    name: 'Kastil Besar',
    cost: 72,
    baseHp: 310,
    waveDamping: 0.56,
    connects: true,
    shortDesc: 'Istana mini 4 menara Eropa',
    accentHex: '#c6833c',
  },
  sand_dome: {
    kind: 'sand_dome',
    category: 'kastil',
    name: 'Kubah Pasir',
    cost: 32,
    baseHp: 155,
    waveDamping: 0.42,
    connects: true,
    shortDesc: 'Paviliun kubah pasir melengkung',
    accentHex: '#dbb072',
  },
  sand_pyramid: {
    kind: 'sand_pyramid',
    category: 'kastil',
    name: 'Piramida Pasir',
    cost: 38,
    baseHp: 190,
    waveDamping: 0.52,
    shortDesc: 'Monumen pasir berundak klasik',
    accentHex: '#cfa05c',
  },
  sand_arch: {
    kind: 'sand_arch',
    category: 'kastil',
    name: 'Gapura Pasir',
    cost: 28,
    baseHp: 135,
    waveDamping: 0.32,
    connects: true,
    shortDesc: 'Lengkung pasir pantai artistik',
    accentHex: '#e0b77c',
  },
  brick_wall: {
    kind: 'brick_wall',
    category: 'kastil',
    name: 'Tembok Bata',
    cost: 26,
    baseHp: 165,
    waveDamping: 0.46,
    stackable: true,
    connects: true,
    drawable: true,
    shortDesc: 'Bata terakota · seret gambar',
    accentHex: '#b85b3f',
  },
  brick_house: {
    kind: 'brick_house',
    category: 'kastil',
    name: 'Rumah Bata',
    cost: 56,
    baseHp: 245,
    waveDamping: 0.52,
    shortDesc: 'Pondok bata beratap genteng',
    accentHex: '#a84f36',
  },
  stone_wall: {
    kind: 'stone_wall',
    category: 'kastil',
    name: 'Tembok Batu',
    cost: 30,
    baseHp: 210,
    waveDamping: 0.56,
    stackable: true,
    connects: true,
    drawable: true,
    shortDesc: 'Batu pahat kokoh · seret gambar',
    accentHex: '#7d8387',
  },
  stone_chapel: {
    kind: 'stone_chapel',
    category: 'kastil',
    name: 'Kapel Batu',
    cost: 68,
    baseHp: 295,
    waveDamping: 0.6,
    shortDesc: 'Gereja batu bergaya Eropa kuno',
    accentHex: '#6c747a',
  },
  wood_wall: {
    kind: 'wood_wall',
    category: 'kastil',
    name: 'Tembok Kayu',
    cost: 22,
    baseHp: 135,
    waveDamping: 0.36,
    stackable: true,
    connects: true,
    drawable: true,
    shortDesc: 'Palisade kayu · seret gambar',
    accentHex: '#8d5d38',
  },
  wood_cabin: {
    kind: 'wood_cabin',
    category: 'kastil',
    name: 'Rumah Kayu',
    cost: 48,
    baseHp: 185,
    waveDamping: 0.4,
    shortDesc: 'Kabin kayu beranda & cerobong',
    accentHex: '#9a6840',
  },
  earth_house: {
    kind: 'earth_house',
    category: 'kastil',
    name: 'Rumah Tanah',
    cost: 44,
    baseHp: 170,
    waveDamping: 0.44,
    shortDesc: 'Pondok tanah liat/adobe hangat',
    accentHex: '#b88c63',
  },
  ruin_column: {
    kind: 'ruin_column',
    category: 'kastil',
    name: 'Reruntuhan Kuno',
    cost: 34,
    baseHp: 195,
    waveDamping: 0.38,
    shortDesc: 'Pilar kuil batu kuno berlumut',
    accentHex: '#9a988e',
  },

  // ── 2. PESISIR (7 items: Breakwaters, Piers, Boardwalks, Paths, Lighthouse) ──
  breakwater: {
    kind: 'breakwater',
    category: 'pesisir',
    name: 'Pemecah Ombak',
    cost: 28,
    baseHp: 145,
    waveDamping: 0.64,
    connects: true,
    drawable: true,
    shortDesc: 'Tanggul batu · seret gambar',
    accentHex: '#4f8c9b',
  },
  pier_deck: {
    kind: 'pier_deck',
    category: 'pesisir',
    name: 'Dermaga Kayu',
    cost: 22,
    baseHp: 110,
    waveDamping: 0.28,
    connects: true,
    drawable: true,
    shortDesc: 'Papan pancang · seret gambar',
    accentHex: '#8d6440',
  },
  boardwalk: {
    kind: 'boardwalk',
    category: 'pesisir',
    name: 'Jalan Kayu',
    cost: 16,
    baseHp: 95,
    waveDamping: 0.16,
    connects: true,
    drawable: true,
    shortDesc: 'Jalur papan pantai · seret gambar',
    accentHex: '#a1754c',
  },
  stepping_path: {
    kind: 'stepping_path',
    category: 'pesisir',
    name: 'Jalan Setapak',
    cost: 12,
    baseHp: 120,
    waveDamping: 0.1,
    connects: true,
    drawable: true,
    shortDesc: 'Batu pijakan · seret gambar',
    accentHex: '#959186',
  },
  mini_lighthouse: {
    kind: 'mini_lighthouse',
    category: 'pesisir',
    name: 'Mercusuar Mini',
    cost: 64,
    baseHp: 260,
    waveDamping: 0.54,
    coinBonusPerWave: 24,
    shortDesc: 'Lampu sorot malam · +24 koin',
    accentHex: '#d94d42',
  },
  lifeguard_tower: {
    kind: 'lifeguard_tower',
    category: 'pesisir',
    name: 'Menara Penjaga',
    cost: 46,
    baseHp: 165,
    waveDamping: 0.24,
    coinBonusPerWave: 18,
    shortDesc: 'Pos penjaga pantai bertangga',
    accentHex: '#df6b4a',
  },
  dock_bollard: {
    kind: 'dock_bollard',
    category: 'pesisir',
    name: 'Tiang Tambat',
    cost: 14,
    baseHp: 125,
    waveDamping: 0.18,
    coinBonusPerWave: 6,
    shortDesc: 'Bollard tali tambat kapal kayu',
    accentHex: '#7d5a3b',
  },

  // ── 3. ALAM (11 items: Flora, Rocks, Reefs, Kelp & Arches) ──
  grass: {
    kind: 'grass',
    category: 'alam',
    name: 'Rumput Pantai',
    cost: 8,
    baseHp: 60,
    waveDamping: 0.05,
    coinBonusPerWave: 4,
    shortDesc: 'Bergoyang ditiup angin pantai',
    accentHex: '#5ca65a',
  },
  bush: {
    kind: 'bush',
    category: 'alam',
    name: 'Semak Pantai',
    cost: 10,
    baseHp: 72,
    waveDamping: 0.1,
    coinBonusPerWave: 5,
    shortDesc: 'Rimbun daun berlapis organik',
    accentHex: '#4f994a',
  },
  tree: {
    kind: 'tree',
    category: 'alam',
    name: 'Pohon Pantai',
    cost: 18,
    baseHp: 115,
    waveDamping: 0.18,
    coinBonusPerWave: 8,
    shortDesc: 'Palem atau cemara laut rimbun',
    accentHex: '#3f8a4b',
  },
  coastal_pine: {
    kind: 'coastal_pine',
    category: 'alam',
    name: 'Cemara Laut',
    cost: 22,
    baseHp: 130,
    waveDamping: 0.22,
    coinBonusPerWave: 10,
    shortDesc: 'Pinuss/cemara pesisir bertingkat',
    accentHex: '#2f6e49',
  },
  coral: {
    kind: 'coral',
    category: 'alam',
    name: 'Terumbu Karang',
    cost: 15,
    baseHp: 95,
    waveDamping: 0.18,
    coinBonusPerWave: 8,
    shortDesc: 'Cabang karang laut warna-warni',
    accentHex: '#e06b5c',
  },
  kelp_cluster: {
    kind: 'kelp_cluster',
    category: 'alam',
    name: 'Rumput Laut',
    cost: 12,
    baseHp: 68,
    waveDamping: 0.08,
    coinBonusPerWave: 7,
    shortDesc: 'Helai kelp bergoyang di air',
    accentHex: '#3d8f6e',
  },
  reef_rock: {
    kind: 'reef_rock',
    category: 'alam',
    name: 'Karang Laut',
    cost: 18,
    baseHp: 145,
    waveDamping: 0.28,
    coinBonusPerWave: 9,
    connects: true,
    shortDesc: 'Batu terumbu berlumut & kerang',
    accentHex: '#5a7e7b',
  },
  rockprop: {
    kind: 'rockprop',
    category: 'alam',
    name: 'Batu Karang',
    cost: 16,
    baseHp: 130,
    waveDamping: 0.22,
    coinBonusPerWave: 6,
    shortDesc: 'Tumpukan karang halus berlumut',
    accentHex: '#7e8685',
  },
  boulder_cluster: {
    kind: 'boulder_cluster',
    category: 'alam',
    name: 'Gugusan Batu',
    cost: 24,
    baseHp: 190,
    waveDamping: 0.42,
    coinBonusPerWave: 8,
    shortDesc: 'Batu besar penahan debur ombak',
    accentHex: '#6c7478',
  },
  mossy_arch: {
    kind: 'mossy_arch',
    category: 'alam',
    name: 'Lengkung Batu',
    cost: 36,
    baseHp: 215,
    waveDamping: 0.4,
    coinBonusPerWave: 12,
    shortDesc: 'Gapura karang alami berlumut',
    accentHex: '#5a7a63',
  },
  driftwood: {
    kind: 'driftwood',
    category: 'alam',
    name: 'Kayu Apung',
    cost: 14,
    baseHp: 95,
    waveDamping: 0.14,
    coinBonusPerWave: 6,
    shortDesc: 'Batang kayu alami berkerang',
    accentHex: '#8b6a4e',
  },

  // ── 4. PANTAI (12 items: Boats, Umbrellas, Furniture, Campfire & Props) ──
  beach_towel: {
    kind: 'beach_towel',
    category: 'pantai',
    name: 'Tikar Pantai',
    cost: 10,
    baseHp: 55,
    waveDamping: 0.04,
    coinBonusPerWave: 6,
    shortDesc: 'Handuk tenun belang & bantal',
    accentHex: '#4298b5',
  },
  beach_chair: {
    kind: 'beach_chair',
    category: 'pantai',
    name: 'Kursi Pantai',
    cost: 14,
    baseHp: 68,
    waveDamping: 0.05,
    coinBonusPerWave: 9,
    shortDesc: 'Kursi santai kayu kain belang',
    accentHex: '#3f9bb8',
  },
  umbrella: {
    kind: 'umbrella',
    category: 'pantai',
    name: 'Payung Pantai',
    cost: 16,
    baseHp: 70,
    waveDamping: 0.06,
    coinBonusPerWave: 10,
    shortDesc: 'Payung belang warna & kursi santai',
    accentHex: '#e35d52',
  },
  surfboard: {
    kind: 'surfboard',
    category: 'pantai',
    name: 'Papan Selancar',
    cost: 18,
    baseHp: 74,
    waveDamping: 0.04,
    coinBonusPerWave: 11,
    shortDesc: 'Papan surf warna tropis tertancap',
    accentHex: '#2ca6a4',
  },
  boat: {
    kind: 'boat',
    category: 'pantai',
    name: 'Perahu Kayu',
    cost: 26,
    baseHp: 120,
    waveDamping: 0.14,
    coinBonusPerWave: 14,
    shortDesc: 'Mengapung & terbawa arus ombak',
    accentHex: '#7b5336',
  },
  fishing_boat: {
    kind: 'fishing_boat',
    category: 'pantai',
    name: 'Kapal Nelayan',
    cost: 40,
    baseHp: 160,
    waveDamping: 0.22,
    coinBonusPerWave: 18,
    shortDesc: 'Kapal kabin layar & jala mengapung',
    accentHex: '#3c7a94',
  },
  campfire: {
    kind: 'campfire',
    category: 'pantai',
    name: 'Api Unggun',
    cost: 20,
    baseHp: 82,
    waveDamping: 0.08,
    coinBonusPerWave: 14,
    shortDesc: 'Menyala hangat · padam jika basah',
    accentHex: '#f07b2d',
  },
  crates_barrels: {
    kind: 'crates_barrels',
    category: 'pantai',
    name: 'Peti & Tong',
    cost: 16,
    baseHp: 96,
    waveDamping: 0.16,
    coinBonusPerWave: 9,
    shortDesc: 'Muatan peti kayu & tong dermaga',
    accentHex: '#9c6e44',
  },
  lifebuoy: {
    kind: 'lifebuoy',
    category: 'pantai',
    name: 'Pelampung',
    cost: 14,
    baseHp: 78,
    waveDamping: 0.06,
    coinBonusPerWave: 8,
    shortDesc: 'Cincin pelampung merah-putih',
    accentHex: '#e24c3f',
  },
  // === MAINAN & KARAKTER (Mainan) ===
  toy_car: {
    kind: 'toy_car',
    category: 'mainan',
    name: 'Mobil Mainan',
    cost: 16,
    baseHp: 82,
    waveDamping: 0.08,
    coinBonusPerWave: 8,
    shortDesc: 'Mobil-mobilan retro pantai menggemaskan',
    accentHex: '#d84a3e',
  },
  motorbike: {
    kind: 'motorbike',
    category: 'mainan',
    name: 'Motor Pantai',
    cost: 18,
    baseHp: 80,
    waveDamping: 0.07,
    coinBonusPerWave: 9,
    shortDesc: 'Motor klasik pantai yang bisa dikendarai',
    accentHex: '#2c8a8a',
  },
  toy_truck: {
    kind: 'toy_truck',
    category: 'mainan',
    name: 'Truk Pasir',
    cost: 20,
    baseHp: 94,
    waveDamping: 0.1,
    coinBonusPerWave: 10,
    shortDesc: 'Truk jungkit kuning mini bermuatan pasir',
    accentHex: '#e5a324',
  },
  army_soldier: {
    kind: 'army_soldier',
    category: 'mainan',
    name: 'Green Army',
    cost: 10,
    baseHp: 68,
    waveDamping: 0.06,
    coinBonusPerWave: 6,
    drawable: true,
    shortDesc: 'Figur tentara plastik hijau klasik',
    accentHex: '#4f7c3c',
  },
  army_jeep: {
    kind: 'army_jeep',
    category: 'mainan',
    name: 'Jeep Hijau',
    cost: 22,
    baseHp: 96,
    waveDamping: 0.12,
    coinBonusPerWave: 10,
    shortDesc: 'Jeep mini plastik hijau pasukan pantai',
    accentHex: '#456b34',
  },
  toy_robot: {
    kind: 'toy_robot',
    category: 'mainan',
    name: 'Robot Mainan',
    cost: 18,
    baseHp: 86,
    waveDamping: 0.08,
    coinBonusPerWave: 10,
    shortDesc: 'Robot retro mungil dengan antena',
    accentHex: '#5b8ea8',
  },
  rubber_duck: {
    kind: 'rubber_duck',
    category: 'mainan',
    name: 'Bebek Karet',
    cost: 12,
    baseHp: 65,
    waveDamping: 0.04,
    coinBonusPerWave: 8,
    shortDesc: 'Mengapung & terbawa arus ombak bebas',
    accentHex: '#f1c232',
  },
  beach_ball: {
    kind: 'beach_ball',
    category: 'mainan',
    name: 'Bola Pantai',
    cost: 10,
    baseHp: 60,
    waveDamping: 0.03,
    coinBonusPerWave: 7,
    shortDesc: 'Bola pantai belang mengapung ringan',
    accentHex: '#ea6c4d',
  },
  sand_bucket: {
    kind: 'sand_bucket',
    category: 'mainan',
    name: 'Ember Pasir',
    cost: 14,
    baseHp: 74,
    waveDamping: 0.05,
    coinBonusPerWave: 8,
    shortDesc: 'Ember & sekop plastik cetak benteng',
    accentHex: '#2f95c4',
  },
  // === SATWA BARU ===
  seahorse: {
    kind: 'seahorse',
    category: 'satwa',
    name: 'Kuda Laut',
    cost: 16,
    baseHp: 60,
    waveDamping: 0.02,
    coinBonusPerWave: 12,
    shortDesc: 'Bersembunyi & melambai di sela lamun laut',
    accentHex: '#d98f36',
  },
  dolphin: {
    kind: 'dolphin',
    category: 'satwa',
    name: 'Lumba-lumba',
    cost: 34,
    baseHp: 110,
    waveDamping: 0.04,
    coinBonusPerWave: 20,
    shortDesc: 'Berenang bebas & melompat riang di ombak',
    accentHex: '#4f88a8',
  },
  pelican: {
    kind: 'pelican',
    category: 'satwa',
    name: 'Pelikan',
    cost: 22,
    baseHp: 76,
    waveDamping: 0.03,
    coinBonusPerWave: 14,
    shortDesc: 'Burung pesisir paruh besar yang aktif di tepi',
    accentHex: '#d9cdb8',
  },
  octopus: {
    kind: 'octopus',
    category: 'satwa',
    name: 'Gurita Mini',
    cost: 24,
    baseHp: 82,
    waveDamping: 0.04,
    coinBonusPerWave: 15,
    shortDesc: 'Gurita terumbu bertentakel hidup yang reaktif',
    accentHex: '#c75d4f',
  },
  // === TUMBUHAN PANTAI & LAUT (Alam) ===
  sea_oat: {
    kind: 'sea_oat',
    category: 'alam',
    name: 'Gandum Pantai',
    cost: 8,
    baseHp: 58,
    waveDamping: 0.08,
    coinBonusPerWave: 5,
    drawable: true,
    shortDesc: 'Rumput pantai tinggi keemasan melambai',
    accentHex: '#c9ad68',
  },
  hibiscus_bush: {
    kind: 'hibiscus_bush',
    category: 'alam',
    name: 'Kembang Sepatu',
    cost: 14,
    baseHp: 76,
    waveDamping: 0.12,
    coinBonusPerWave: 9,
    drawable: true,
    shortDesc: 'Semak berbunga tropis cerah tepi pantai',
    accentHex: '#d95367',
  },
  seagrass_bed: {
    kind: 'seagrass_bed',
    category: 'alam',
    name: 'Padang Lamun',
    cost: 10,
    baseHp: 62,
    waveDamping: 0.08,
    coinBonusPerWave: 7,
    drawable: true,
    shortDesc: 'Rumpun lamun laut lebat meliuk ikut arus',
    accentHex: '#358c6c',
  },
  sea_anemone: {
    kind: 'sea_anemone',
    category: 'alam',
    name: 'Anemon Laut',
    cost: 16,
    baseHp: 68,
    waveDamping: 0.05,
    coinBonusPerWave: 10,
    drawable: true,
    shortDesc: 'Anemon berombak & menutup saat terkena arus',
    accentHex: '#cf6f8d',
  },
  fan_coral: {
    kind: 'fan_coral',
    category: 'alam',
    name: 'Karang Kipas',
    cost: 18,
    baseHp: 78,
    waveDamping: 0.1,
    coinBonusPerWave: 12,
    drawable: true,
    shortDesc: 'Karang kipas bercabang anggun di dasar laut',
    accentHex: '#d16b47',
  },
  barnacle_rock: {
    kind: 'barnacle_rock',
    category: 'alam',
    name: 'Batu Teritip',
    cost: 14,
    baseHp: 120,
    waveDamping: 0.24,
    coinBonusPerWave: 6,
    drawable: true,
    shortDesc: 'Batu vulkanik gelap berteritip & lumut laut',
    accentHex: '#59554d',
  },
  flag: {
    kind: 'flag',
    category: 'pantai',
    name: 'Bendera Pantai',
    cost: 12,
    baseHp: 75,
    waveDamping: 0.05,
    coinBonusPerWave: 8,
    shortDesc: 'Berkibar tertiup angin · +8/wave',
    accentHex: '#e05d4f',
  },
  lantern: {
    kind: 'lantern',
    category: 'pantai',
    name: 'Lentera Pantai',
    cost: 30,
    baseHp: 100,
    waveDamping: 0.08,
    coinBonusPerWave: 20,
    shortDesc: 'Menyala malam · +20 koin/wave',
    accentHex: '#f0b44c',
  },
  shell: {
    kind: 'shell',
    category: 'pantai',
    name: 'Susunan Kerang',
    cost: 18,
    baseHp: 85,
    waveDamping: 0.1,
    coinBonusPerWave: 12,
    shortDesc: 'Kerang mutiara · +12 koin/wave',
    accentHex: '#d98c9a',
  },

  // ── 5. SATWA (9 items: Coastal Wildlife & Sea Creatures) ──
  bird: {
    kind: 'bird',
    category: 'satwa',
    name: 'Burung Camar',
    cost: 14,
    baseHp: 65,
    waveDamping: 0.02,
    coinBonusPerWave: 8,
    shortDesc: 'Camar terbang mengepak di pantai',
    accentHex: '#d4dce2',
  },
  fish_prop: {
    kind: 'fish_prop',
    category: 'satwa',
    name: 'Ikan Karang',
    cost: 16,
    baseHp: 70,
    waveDamping: 0.03,
    coinBonusPerWave: 10,
    shortDesc: 'Berenang di laut · berbayang',
    accentHex: '#f08c3a',
  },
  sea_turtle: {
    kind: 'sea_turtle',
    category: 'satwa',
    name: 'Penyu & Tukik',
    cost: 22,
    baseHp: 90,
    waveDamping: 0.03,
    coinBonusPerWave: 14,
    shortDesc: 'Berenang & merangkak di pantai',
    accentHex: '#5c8f62',
  },
  hermit_crab: {
    kind: 'hermit_crab',
    category: 'satwa',
    name: 'Kelomang',
    cost: 14,
    baseHp: 60,
    waveDamping: 0.02,
    coinBonusPerWave: 9,
    shortDesc: 'Berjalan di pasir & sembunyi',
    accentHex: '#d87b56',
  },
  butterfly: {
    kind: 'butterfly',
    category: 'satwa',
    name: 'Kupu & Capung',
    cost: 12,
    baseHp: 40,
    waveDamping: 0.01,
    coinBonusPerWave: 8,
    shortDesc: 'Terbang di sekitar pohon siang hari',
    accentHex: '#f4b942',
  },
  jellyfish: {
    kind: 'jellyfish',
    category: 'satwa',
    name: 'Ubur-ubur',
    cost: 18,
    baseHp: 55,
    waveDamping: 0.02,
    coinBonusPerWave: 12,
    shortDesc: 'Berdenyut lembut · berpendar malam',
    accentHex: '#7fd6f5',
  },
  manta_ray: {
    kind: 'manta_ray',
    category: 'satwa',
    name: 'Ikan Pari',
    cost: 24,
    baseHp: 85,
    waveDamping: 0.03,
    coinBonusPerWave: 15,
    shortDesc: 'Meluncur anggun di air dalam',
    accentHex: '#4f708d',
  },
  living_clam: {
    kind: 'living_clam',
    category: 'satwa',
    name: 'Kerang Hidup',
    cost: 15,
    baseHp: 75,
    waveDamping: 0.04,
    coinBonusPerWave: 10,
    shortDesc: 'Membuka perlahan · tutup saat ombak',
    accentHex: '#e8c4c0',
  },
  starfish: {
    kind: 'starfish',
    category: 'satwa',
    name: 'Bintang Laut',
    cost: 22,
    baseHp: 90,
    waveDamping: 0.08,
    coinBonusPerWave: 16,
    shortDesc: 'Aksen pantai · +16 koin/wave',
    accentHex: '#e87f35',
  },
  // Curated Sandcastle-inspired textured coastal assets
  sand_stairs: {
    kind: 'sand_stairs',
    category: 'kastil',
    name: 'Tangga Pasir',
    cost: 18,
    baseHp: 130,
    waveDamping: 0.24,
    coinBonusPerWave: 4,
    shortDesc: 'Tangga pasir pahat dengan pipi melengkung',
    accentHex: '#d4be98',
  },
  sea_anchor: {
    kind: 'sea_anchor',
    category: 'pesisir',
    name: 'Jangkar Karam',
    cost: 24,
    baseHp: 210,
    waveDamping: 0.28,
    coinBonusPerWave: 8,
    shortDesc: 'Besi tua berkarat, tali & teritip · pasir/air',
    accentHex: '#5a5f64',
  },
  tussock_flowers: {
    kind: 'tussock_flowers',
    category: 'alam',
    name: 'Rumput & Lavender',
    cost: 10,
    baseHp: 45,
    waveDamping: 0.04,
    coinBonusPerWave: 6,
    shortDesc: 'Rumput oker pantai & bunga lavender liar',
    accentHex: '#9f88c2',
  },
  stone_lantern: {
    kind: 'stone_lantern',
    category: 'pantai',
    name: 'Lentera Batu',
    cost: 22,
    baseHp: 165,
    waveDamping: 0.14,
    coinBonusPerWave: 12,
    shortDesc: 'Tōrō batu berlumut dengan cahaya hangat malam',
    accentHex: '#e8a852',
  },
  beach_cabana: {
    kind: 'beach_cabana',
    category: 'pantai',
    name: 'Gubuk Pantai',
    cost: 34,
    baseHp: 190,
    waveDamping: 0.22,
    coinBonusPerWave: 16,
    shortDesc: 'Kabin ganti garis biru-krem & atap sirap',
    accentHex: '#4e8ca6',
  },
  tiki_torch: {
    kind: 'tiki_torch',
    category: 'pantai',
    name: 'Obor Tiki',
    cost: 14,
    baseHp: 75,
    waveDamping: 0.04,
    coinBonusPerWave: 9,
    shortDesc: 'Obor bambu berapi hangat & padam saat hujan',
    accentHex: '#f08234',
  },
  wind_chime: {
    kind: 'wind_chime',
    category: 'pantai',
    name: 'Lonceng Kerang',
    cost: 16,
    baseHp: 70,
    waveDamping: 0.03,
    coinBonusPerWave: 10,
    shortDesc: 'Gantungan kerang & kaca laut bergoyang angin',
    accentHex: '#7cc4c8',
  },
  sluice_gate: {
    kind: 'sluice_gate',
    category: 'pesisir',
    name: 'Pintu Air',
    cost: 30,
    baseHp: 150,
    waveDamping: 0.72,
    shortDesc: 'Klik untuk buka/tutup bendungan parit',
    accentHex: '#5b8fa8',
  },
  water_pump: {
    kind: 'water_pump',
    category: 'pesisir',
    name: 'Pompa Air',
    cost: 34,
    baseHp: 120,
    waveDamping: 0.22,
    shortDesc: 'Pompa arus air aktif · klik on/off',
    accentHex: '#3ba6b8',
  },
};

export const TOOL_UPGRADES: ToolUpgradeSpec[] = [
  {
    key: 'shovel',
    name: 'Sekop Pasir',
    baseCost: 45,
    costStep: 35,
    maxLevel: 6,
    shortDesc: 'Memperkuat HP seluruh balok baru',
    valueLabel: (lv) => `+${(lv - 1) * 28}% HP`,
  },
  {
    key: 'bucket',
    name: 'Ember Cetakan',
    baseCost: 50,
    costStep: 40,
    maxLevel: 6,
    shortDesc: 'Diskon biaya bangun & perbaikan hemat',
    valueLabel: (lv) => `-${Math.min((lv - 1) * 7, 35)}% biaya`,
  },
  {
    key: 'mallet',
    name: 'Palu Padat',
    baseCost: 40,
    costStep: 30,
    maxLevel: 6,
    shortDesc: 'Memperkuat pukulan klik ke kepiting',
    valueLabel: (lv) => `${22 + (lv - 1) * 14} dmg`,
  },
  {
    key: 'bell',
    name: 'Lonceng Pantai',
    baseCost: 55,
    costStep: 45,
    maxLevel: 6,
    shortDesc: 'Nilai koin & kemunculan item koleksi',
    valueLabel: (lv) => `x${(1 + (lv - 1) * 0.25).toFixed(2)} koin`,
  },
];

export const SEASON_LABELS: Record<Season, string> = {
  spring: 'Semi',
  summer: 'Panas',
  autumn: 'Gugur',
  winter: 'Dingin',
};

export const TIME_LABELS: Record<TimeOfDay, string> = {
  morning: 'Pagi',
  noon: 'Siang',
  sunset: 'Sore',
  night: 'Malam',
};

export const SEA_STATE_LABELS: Record<SeaStateMode, string> = {
  auto: 'Otomatis',
  calm: 'Tenang',
  moderate: 'Sedang',
  high: 'Pasang',
};

export const SEA_STATE_PRESETS: Record<
  ActiveSeaState,
  {
    label: string;
    levelOffset: number;
    chop: number;
    tideAmp: number;
    speedScale: number;
    foamScale: number;
    swashReach: number;
  }
> = {
  calm: {
    label: 'Tenang',
    levelOffset: -0.14,
    chop: 0.16,
    tideAmp: 0.075,
    speedScale: 0.78,
    foamScale: 0.34,
    swashReach: 0.42,
  },
  moderate: {
    label: 'Sedang',
    levelOffset: 0.06,
    chop: 0.42,
    tideAmp: 0.095,
    speedScale: 1.0,
    foamScale: 0.72,
    swashReach: 0.78,
  },
  high: {
    label: 'Pasang',
    levelOffset: 0.36,
    chop: 1.05,
    tideAmp: 0.145,
    speedScale: 1.32,
    foamScale: 1.18,
    swashReach: 1.35,
  },
};

export const WAVE_POWER_LABELS: Record<WavePowerMode, string> = {
  auto: 'Otomatis',
  gentle: 'Riak',
  normal: 'Normal',
  strong: 'Kuat',
  storm: 'Badai',
};

export const WAVE_POWER_ORDER: ActiveWavePower[] = ['gentle', 'normal', 'strong', 'storm'];

export const WAVE_POWER_PRESETS: Record<
  ActiveWavePower,
  {
    label: string;
    power: number;
    heightScale: number;
    speedScale: number;
    energyScale: number;
    erosionScale: number;
    damageScale: number;
    sprayScale: number;
    puddleScale: number;
    audioScale: number;
  }
> = {
  gentle: {
    label: 'Riak',
    power: 0.38,
    heightScale: 0.62,
    speedScale: 0.78,
    energyScale: 0.58,
    erosionScale: 0.36,
    damageScale: 0.32,
    sprayScale: 0.55,
    puddleScale: 0.62,
    audioScale: 0.52,
  },
  normal: {
    label: 'Normal',
    power: 0.78,
    heightScale: 0.96,
    speedScale: 0.98,
    energyScale: 0.98,
    erosionScale: 0.85,
    damageScale: 0.78,
    sprayScale: 0.95,
    puddleScale: 0.9,
    audioScale: 0.9,
  },
  strong: {
    label: 'Kuat',
    power: 1.24,
    heightScale: 1.34,
    speedScale: 1.16,
    energyScale: 1.42,
    erosionScale: 1.42,
    damageScale: 1.38,
    sprayScale: 1.42,
    puddleScale: 1.24,
    audioScale: 1.25,
  },
  storm: {
    label: 'Badai',
    power: 1.78,
    heightScale: 1.72,
    speedScale: 1.34,
    energyScale: 1.92,
    erosionScale: 2.05,
    damageScale: 2.1,
    sprayScale: 1.95,
    puddleScale: 1.56,
    audioScale: 1.6,
  },
};

export const COLLECTIBLE_REWARDS: Record<
  CollectibleKind,
  { name: string; baseCoins: number; healKeep: number }
> = {
  coin: { name: 'Koin Pasir', baseCoins: 12, healKeep: 0 },
  pearl: { name: 'Kerang Mutiara', baseCoins: 28, healKeep: 0 },
  starfish: { name: 'Bintang Emas', baseCoins: 45, healKeep: 0 },
  bottle: { name: 'Botol Harta', baseCoins: 75, healKeep: 18 },
};

export function getEffectiveCost(baseCost: number, bucketLevel: number): number {
  const discount = Math.min((bucketLevel - 1) * 0.07, 0.35);
  return Math.max(6, Math.round(baseCost * (1 - discount)));
}

export function getToolUpgradeCost(spec: ToolUpgradeSpec, currentLevel: number): number {
  return spec.baseCost + (currentLevel - 1) * spec.costStep;
}

export function getMaxHpForKind(
  kind: BuildableKind,
  shovelLevel: number,
  stackLevel = 1,
): number {
  const spec = BUILD_CATALOG[kind];
  const bonus = 1 + (shovelLevel - 1) * 0.28;
  const stackBonus = 1 + (stackLevel - 1) * 0.55;
  return Math.round(spec.baseHp * bonus * stackBonus);
}

export interface AtmospherePalette {
  skyTop: number;
  skyHorizon: number;
  fogColor: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  waterColor: number;
  waterDeep: number;
  foamColor: number;
  lanternGlow: number;
  exposure: number;
  uiLight: boolean;
}

export interface SandPalette {
  id: SandPaletteId;
  label: string;
  swatchHex: string;
  beachTint: number;
  castleTint: number;
  darkTint: number;
  wetRingTint: number;
  strataTint: number;
  particleHex: number;
}

export interface WaterColorPreset {
  id: string;
  label: string;
  hex: string;
}

export const DEFAULT_WATER_CLARITY = 0.82;
export const DEFAULT_WATER_DEPTH_CONTRAST = 0.72;

export const WATER_COLOR_PRESETS: WaterColorPreset[] = [
  { id: 'laguna_mint', label: 'Laguna Mint', hex: '#38bac0' },
  { id: 'toska_jernih', label: 'Toska Jernih', hex: '#26a0ae' },
  { id: 'biru_tropis', label: 'Biru Tropis', hex: '#2489c8' },
  { id: 'zamrud', label: 'Zamrud', hex: '#299c8c' },
  { id: 'kristal_arktik', label: 'Kristal Es', hex: '#63b8d9' },
  { id: 'senja_indigo', label: 'Indigo Senja', hex: '#3a5fa0' },
];

export const SAND_PALETTES: Record<SandPaletteId, SandPalette> = {
  tropical: {
    id: 'tropical',
    label: 'Krem Pantai',
    swatchHex: '#d9b57c',
    beachTint: 0xd9b57c,
    castleTint: 0xcba46a,
    darkTint: 0x8a704c,
    wetRingTint: 0x524634,
    strataTint: 0xb29263,
    particleHex: 0xd1ad73,
  },
  coral: {
    id: 'coral',
    label: 'Putih Karang',
    swatchHex: '#dfd8ca',
    beachTint: 0xdfd8ca,
    castleTint: 0xd5ccb9,
    darkTint: 0xa69f90,
    wetRingTint: 0x625d54,
    strataTint: 0xc4bca9,
    particleHex: 0xd8d1c2,
  },
  pebble: {
    id: 'pebble',
    label: 'Krem Keabuan',
    swatchHex: '#ccc3b3',
    beachTint: 0xd2c9b8,
    castleTint: 0xc6bcab,
    darkTint: 0x968e80,
    wetRingTint: 0x59544c,
    strataTint: 0xb8af9f,
    particleHex: 0xc8bfb0,
  },
  golden: {
    id: 'golden',
    label: 'Emas Lembut',
    swatchHex: '#d4ba8f',
    beachTint: 0xd8c096,
    castleTint: 0xc9b084,
    darkTint: 0x998463,
    wetRingTint: 0x5e5240,
    strataTint: 0xbaa37b,
    particleHex: 0xd1b78c,
  },
  volcanic: {
    id: 'volcanic',
    label: 'Vulkanik Hitam',
    swatchHex: '#6c6864',
    beachTint: 0x7c7874,
    castleTint: 0x706c68,
    darkTint: 0x4f4c49,
    wetRingTint: 0x312f2d,
    strataTint: 0x5c5854,
    particleHex: 0x6e6a66,
  },
};

export interface SeasonPalette {
  sandTint: number;
  grassTint: number;
  foliage: number;
  foliageAlt: number;
  rockTint: number;
  particleColor: number;
  snowOpacity: number;
  waterTintShift: number;
  strataTop: number;
}

export const SEASON_PALETTES: Record<Season, SeasonPalette> = {
  spring: {
    sandTint: 0xefe5d0,
    grassTint: 0x62ab56,
    foliage: 0x45944a,
    foliageAlt: 0xe894ae,
    rockTint: 0x8d928c,
    particleColor: 0xfbc4d5,
    snowOpacity: 0,
    waterTintShift: 0x0ea6a3,
    strataTop: 0xc9ba9f,
  },
  summer: {
    sandTint: 0xebe0c8,
    grassTint: 0x529944,
    foliage: 0x2f7d3a,
    foliageAlt: 0x58a63c,
    rockTint: 0x918a80,
    particleColor: 0xffe8b0,
    snowOpacity: 0,
    waterTintShift: 0x0e93b8,
    strataTop: 0xc8b89b,
  },
  autumn: {
    sandTint: 0xdfd1b8,
    grassTint: 0xb0863a,
    foliage: 0xc95e28,
    foliageAlt: 0xdc9d34,
    rockTint: 0x827466,
    particleColor: 0xe68d45,
    snowOpacity: 0,
    waterTintShift: 0x24798c,
    strataTop: 0xb4a287,
  },
  winter: {
    sandTint: 0xd2d6d8,
    grassTint: 0x789296,
    foliage: 0x40686d,
    foliageAlt: 0xd6e1ea,
    rockTint: 0x74818c,
    particleColor: 0xf5faff,
    snowOpacity: 0.92,
    waterTintShift: 0x266287,
    strataTop: 0xa7aeb3,
  },
};

export const TIME_PALETTES: Record<TimeOfDay, AtmospherePalette> = {
  morning: {
    skyTop: 0x6fb1de,
    skyHorizon: 0xf4dfca,
    fogColor: 0xe4dcd1,
    fogDensity: 0.0044,
    sunColor: 0xffe4c4,
    sunIntensity: 2.02,
    sunPos: [22, 12.5, 14],
    hemiSky: 0xb8d4e8,
    hemiGround: 0x8a7960,
    hemiIntensity: 0.42,
    rimColor: 0xc4e0fa,
    rimIntensity: 0.34,
    waterColor: 0x2fb3c9,
    waterDeep: 0x155d80,
    foamColor: 0xf4f8fa,
    lanternGlow: 0.25,
    exposure: 0.92,
    uiLight: true,
  },
  noon: {
    skyTop: 0x62a8d8,
    skyHorizon: 0xd6e8f2,
    fogColor: 0xd6e3ea,
    fogDensity: 0.0040,
    sunColor: 0xfff1d6,
    sunIntensity: 2.15,
    sunPos: [17.5, 17.2, 13.4],
    hemiSky: 0xb8d4e8,
    hemiGround: 0x8a7960,
    hemiIntensity: 0.44,
    rimColor: 0xdfd7c8,
    rimIntensity: 0.24,
    waterColor: 0x3ebbc0,
    waterDeep: 0x166d80,
    foamColor: 0xf6f8fa,
    lanternGlow: 0.14,
    exposure: 0.90,
    uiLight: true,
  },
  sunset: {
    skyTop: 0x56548a,
    skyHorizon: 0xf7a46d,
    fogColor: 0xdca17e,
    fogDensity: 0.0095,
    sunColor: 0xffa868,
    sunIntensity: 2.18,
    sunPos: [-24, 8.8, 13],
    hemiSky: 0xc99c92,
    hemiGround: 0x705b4d,
    hemiIntensity: 0.40,
    rimColor: 0xffc38e,
    rimIntensity: 0.44,
    waterColor: 0x36739c,
    waterDeep: 0x1c3861,
    foamColor: 0xfce4d2,
    lanternGlow: 1.45,
    exposure: 0.94,
    uiLight: false,
  },
  night: {
    skyTop: 0x0c172b,
    skyHorizon: 0x24385c,
    fogColor: 0x1a2c47,
    fogDensity: 0.011,
    sunColor: 0xa8cbf5,
    sunIntensity: 1.04,
    sunPos: [-16, 15, -10],
    hemiSky: 0x3d588a,
    hemiGround: 0x282932,
    hemiIntensity: 0.48,
    rimColor: 0x7caae8,
    rimIntensity: 0.50,
    waterColor: 0x163d61,
    waterDeep: 0x0a1c33,
    foamColor: 0xc4dcef,
    lanternGlow: 2.8,
    exposure: 0.95,
    uiLight: false,
  },
};
