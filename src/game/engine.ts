import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { CoastalAudio } from './audio';
import { FluidGrid2D, type FluidSample } from './fluidGrid';
import {
  computeAmbientWaveSetEnvelope,
  computeCoastalImpactInto,
  computeLunarTideOffset,
  computeWaveEnergyDamageFactor,
  type CoastalImpactInput,
  type CoastalImpactResult,
} from './coastalPhysics';
import {
  createNaturalCharacter,
  createNaturalPreset,
  disposeNaturalCharacter,
  updateNaturalCharacterAnimation,
  type CustomChibiConfig,
  type NaturalCharacterMood,
  type NaturalCharacterRig,
  type NaturalPresetId,
} from './naturalCharacter';
import {
  ExplorerController,
  type ExplorerAction,
  type ExplorerCameraView,
  type ExplorerGender,
  type ExplorerItem,
} from './explorer';
import {
  createBuildableMesh,
  createCloudMesh,
  createCoastalShrubMesh,
  createCollapsedMoundMesh,
  createCollectibleMesh,
  createCrabMesh,
  createCurvedGrassTuftGeo,
  createFishMesh,
  createButterflyOrDragonflyMesh,
  createHermitCrabMesh,
  createJellyfishMesh,
  createLighthouse,
  createLivingClamMesh,
  createLooseShorePropMesh,
  createMainKeepMesh,
  createMantaRayMesh,
  createPalmTree,
  createSailboat,
  createSandBucketMoldMesh,
  createSeagrassTuftGeo,
  createSeagullMesh,
  createSeaTurtleMesh,
  createSharedMaterials,
  createShovelToolMesh,
  createSmoothRockGeo,
  createSubmergedCoralClusterGeo,
  createTriplanarVoxelSandMaterial,
  type BuildableVisual,
  type CrabVisual,
  type DestructiblePart,
  type MeltAttachment,
  type PalmVisual,
  type SeagullVisual,
  type SharedMaterials,
  type WetPropMaterial,
} from './models';
import {
  FineCastleStamp,
  VoxelMaterial,
  VoxelSandField,
  getGatehouseArchHoleSpec,
  type FineCastleKind,
  type FineCastleRecipe,
  type VoxelSandSparseData,
  type VoxelSandStats,
  type VoxelSandTool,
} from './voxelSand';
import { BuildingGizmo3D, DraftWallGhost3D, type GizmoPart } from './buildingGizmo';
import {
  BUILDING_LIMITS,
  DEFAULT_SMART_LINK_BEND,
  NodeShapeType,
  applySnapToPositionAndRotation,
  buildDraftWallPath,
  calculateAutoAlignRotation,
  clampBuildingScale,
  clampWallDimensions,
  computeLocalAxisDelta,
  extractMaxFineCastleSeq,
  fineKindToHitObjectType,
  fineKindToNodeShapeType,
  findProximityLinkTarget,
  generateSmartLinkPath,
  getLinkEdgeOffset,
  getNodeRadius,
  isLinkableAnchorNode,
  nodeShapeDisplayName,
  resolveSmartPlacement,
  snapAngleRad,
  type DraftWallStyle,
  type NodeEditSnapMode,
  type SmartLinkType,
  type SplinePathPoint,
  type XZPoint,
} from './buildingNodes';
import { computeProportionalZoomDistance, updateSmartTiltShift } from './smartDof';
import {
  DEFAULT_MACRO_SPAWN_CHANCE,
  SEDIMENT_PROFILES,
  pickSedimentKind,
  sampleSedimentSpec,
  shouldSpawnMacroSediment,
  type SedimentKind,
} from './sandComposition';
import { BOTTLE_NOTES, getBottleNoteByIndex } from './bottleNotes';
import { AssetThumbnailGenerator } from './thumbnails';
import { applyMicroDetail, createBeveledBox, createBeveledCone, setDetailAnisotropy } from './detail';
import {
  buildSnapshot,
  clearAutoSnapshot,
  loadAutoSnapshot,
  loadGraphicsSettings,
  loadSlotSnapshot,
  saveAutoSnapshotResult,
  saveGraphicsSettings,
  saveSlotSnapshotResult,
} from './storage';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import {
  clockForTimeOfDay,
  formatClockText,
  getSolarHeatFactor,
  getSunArcPosition,
  getTimeOfDayFromClock,
} from './timeClock';
import {
  computeAmbientTempC,
  getIdealBaseScale,
  getNpcScheduleForClock,
  isAutoBoatKind,
  isBoatOperational,
  isControllableVehicleKind,
  isLandVehicleKind,
  isNpcStepBlockedBySlope,
  updateNpcStuckDetector,
} from './worldLife';
import {
  BUILD_CATALOG,
  COLLECTIBLE_REWARDS,
  DEFAULT_OCEAN_SCALE,
  DEFAULT_WATER_CLARITY,
  DEFAULT_WATER_DEPTH_CONTRAST,
  CELL_SIZE,
  ENVIRONMENT_RESPONSE_MAP,
  EROSION_GRID_SIZE,
  GRAPHICS_PRESET_SETTINGS,
  MAX_OCEAN_SCALE,
  MIN_OCEAN_SCALE,
  SAND_PALETTES,
  SEA_STATE_LABELS,
  SEA_STATE_PRESETS,
  SEASON_PALETTES,
  TIME_PALETTES,
  TOOL_UPGRADES,
  WAVE_POWER_LABELS,
  WAVE_POWER_ORDER,
  WAVE_POWER_PRESETS,
  WEATHER_LABELS,
  WEATHER_ORDER,
  WEATHER_PRESETS,
  type GraphicsPreset,
  type GraphicsSettings,
  type WeatherReminder,
  DIR_E,
  DIR_N,
  DIR_NE,
  DIR_NW,
  DIR_S,
  DIR_SE,
  DIR_SW,
  DIR_W,
  computeGridMasks,
  createInitialGrid,
  clampCustomDims,
  getAssetMaterialClass,
  getDioramaMetrics,
  getPlacementSurface,
  getPlacementSurfaceLabel,
  pickRandomCollapseStyle,
  getEffectiveCost,
  getLifeDurationForKind,
  getMaxHpForKind,
  getToolUpgradeCost,
  groundHeightAt,
  isBreakwaterConnectable,
  isBuoyantKind,
  isConnectableKind,
  isFaunaKind,
  isLivingKind,
  isPierConnectable,
  isSandCastleKind,
  isSeaAnimalOnly,
  isWallConnectable,
  type LifeStage,
  type ActiveSeaState,
  type ActiveWavePower,
  type BuildBrushMode,
  type BuildableKind,
  type CollectibleKind,
  type CrabKind,
  type DioramaMetrics,
  type DioramaSize,
  type EnvironmentScenario,
  type FloatingCallout,
  type GameMode,
  type GamePhase,
  type GridCellState,
  type HudSnapshot,
  type InteractionTool,
  type LandscapePreset,
  type Lushness,
  type PlacementMode,
  type SandPaletteId,
  type SaveSnapshot,
  type SeaStateMode,
  type Season,
  type SelectedObjectSnapshot,
  type TimeOfDay,
  type ToolLevels,
  type WavePowerMode,
  type WeatherMode,
} from './types';

// Pre-allocated reusable math helpers outside render loop
const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _color2 = new THREE.Color();
const _mouse = new THREE.Vector2();
const _rayPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45);
const _rayHit = new THREE.Vector3();
const _fluidSample: FluidSample = {
  surfaceY: 0,
  depth: 0,
  lift: 0,
  vx: 0,
  vz: 0,
  foam: 0,
  runup: 0,
  shadow: 0,
};
const _coastalInput: CoastalImpactInput = {
  depth: 0,
  vx: 0,
  vz: 0,
  chop: 0,
  runup: 0,
  shadow: 0,
  rain: 0,
  springFactor: 0,
};
const _coastalImpact: CoastalImpactResult = {
  regime: 'constructive',
  sandScourRate: 0,
  wetRate: 0,
  forceX: 0,
  forceZ: 0,
  abrasion: 0,
};

function getAssetShadowProfile(
  kind: BuildableKind,
  stackLevel = 1,
): { rx: number; rz: number; h: number } {
  switch (kind) {
    case 'castle_fort':
      return { rx: 2.35, rz: 2.35, h: 2.4 };
    case 'tower':
    case 'square_tower':
      return { rx: 1.55, rz: 1.55, h: 2.0 + (stackLevel - 1) * 0.68 };
    case 'cone_spire':
      return { rx: 1.45, rz: 1.45, h: 2.05 };
    case 'castle_gate':
      return { rx: 1.85, rz: 1.45, h: 1.6 + (stackLevel - 1) * 0.45 };
    case 'castle_bridge':
      return { rx: 1.75, rz: 1.25, h: 1.15 };
    case 'wall':
      return { rx: 1.55, rz: 1.25, h: 1.2 + (stackLevel - 1) * 0.42 };
    case 'breakwater':
      return { rx: 1.55, rz: 1.35, h: 0.95 };
    case 'turret':
      return { rx: 1.35, rz: 1.35, h: 1.35 };
    case 'pier_deck':
      return { rx: 1.75, rz: 1.75, h: 0.72 };
    case 'tree':
      return { rx: 1.85, rz: 1.85, h: 2.35 };
    case 'umbrella':
      return { rx: 1.95, rz: 1.95, h: 1.75 };
    case 'flag':
      return { rx: 0.85, rz: 0.85, h: 1.8 };
    case 'lantern':
      return { rx: 0.88, rz: 0.88, h: 1.55 };
    case 'bush':
      return { rx: 1.35, rz: 1.25, h: 0.9 };
    case 'rockprop':
    case 'reef_rock':
      return { rx: 1.35, rz: 1.2, h: 0.78 };
    case 'coral':
      return { rx: 1.15, rz: 1.1, h: 0.82 };
    case 'driftwood':
      return { rx: 1.45, rz: 0.85, h: 0.42 };
    case 'beach_towel':
      return { rx: 1.2, rz: 1.75, h: 0.14 };
    case 'grass':
      return { rx: 1.05, rz: 1.05, h: 0.55 };
    case 'shell':
      return { rx: 1.05, rz: 1.0, h: 0.48 };
    case 'starfish':
      return { rx: 1.15, rz: 1.15, h: 0.25 };
    case 'sea_turtle':
      return { rx: 1.05, rz: 1.25, h: 0.35 };
    case 'hermit_crab':
      return { rx: 0.65, rz: 0.72, h: 0.38 };
    case 'butterfly':
      return { rx: 0.42, rz: 0.42, h: 0.9 };
    case 'jellyfish':
      return { rx: 0.55, rz: 0.55, h: 0.65 };
    case 'manta_ray':
      return { rx: 1.5, rz: 1.15, h: 0.22 };
    case 'living_clam':
      return { rx: 0.65, rz: 0.55, h: 0.26 };
    case 'fishing_boat':
      return { rx: 2.2, rz: 3.1, h: 1.5 };
    case 'boat':
      return { rx: 1.55, rz: 2.1, h: 0.68 };
    case 'mini_lighthouse':
      return { rx: 1.55, rz: 1.55, h: 3.6 };
    case 'stone_chapel':
      return { rx: 2.1, rz: 2.15, h: 3.5 };
    case 'brick_house':
    case 'wood_cabin':
    case 'earth_house':
      return { rx: 1.95, rz: 1.85, h: 2.15 };
    case 'sand_dome':
    case 'sand_pyramid':
    case 'sand_arch':
      return { rx: 1.8, rz: 1.8, h: 2.05 };
    case 'brick_wall':
      return { rx: 1.55, rz: 1.25, h: 1.3 };
    case 'toy_car':
    case 'army_jeep':
      return { rx: 0.95, rz: 1.4, h: 0.65 };
    case 'motorbike':
      return { rx: 0.55, rz: 1.2, h: 0.85 };
    case 'toy_truck':
      return { rx: 1.05, rz: 1.65, h: 0.85 };
    case 'army_soldier':
      return { rx: 0.42, rz: 0.42, h: 0.95 };
    case 'toy_robot':
      return { rx: 0.62, rz: 0.52, h: 1.2 };
    case 'rubber_duck':
    case 'beach_ball':
    case 'sand_bucket':
      return { rx: 0.68, rz: 0.68, h: 0.65 };
    case 'seahorse':
      return { rx: 0.35, rz: 0.35, h: 0.65 };
    case 'dolphin':
      return { rx: 1.15, rz: 2.0, h: 0.55 };
    case 'pelican':
      return { rx: 0.62, rz: 0.72, h: 0.95 };
    case 'octopus':
      return { rx: 0.72, rz: 0.72, h: 0.5 };
    case 'sea_oat':
      return { rx: 0.85, rz: 0.85, h: 1.2 };
    case 'hibiscus_bush':
      return { rx: 1.2, rz: 1.15, h: 0.9 };
    case 'seagrass_bed':
      return { rx: 0.9, rz: 0.9, h: 0.5 };
    case 'sea_anemone':
      return { rx: 0.65, rz: 0.65, h: 0.45 };
    case 'fan_coral':
      return { rx: 0.95, rz: 0.45, h: 0.95 };
    case 'barnacle_rock':
      return { rx: 1.35, rz: 1.2, h: 0.82 };
    case 'stone_wall':
    case 'wood_wall':
      return { rx: 1.55, rz: 1.25, h: 1.25 + (stackLevel - 1) * 0.45 };
    case 'ruin_column':
      return { rx: 1.8, rz: 1.5, h: 2.0 };
    case 'lifeguard_tower':
      return { rx: 1.65, rz: 1.75, h: 2.65 };
    case 'boardwalk':
    case 'stepping_path':
      return { rx: 1.55, rz: 1.55, h: 0.22 };
    case 'coastal_pine':
      return { rx: 1.85, rz: 1.85, h: 3.4 };
    case 'boulder_cluster':
      return { rx: 1.85, rz: 1.65, h: 1.05 };
    case 'mossy_arch':
      return { rx: 1.95, rz: 1.5, h: 1.75 };
    case 'campfire':
      return { rx: 1.1, rz: 1.1, h: 0.65 };
    case 'crates_barrels':
      return { rx: 1.28, rz: 1.18, h: 1.0 };
    case 'beach_chair':
      return { rx: 0.95, rz: 1.15, h: 0.8 };
    case 'surfboard':
      return { rx: 0.68, rz: 0.55, h: 1.6 };
    case 'dock_bollard':
    case 'lifebuoy':
      return { rx: 0.85, rz: 0.85, h: 0.95 };
    case 'kelp_cluster':
      return { rx: 0.85, rz: 0.85, h: 0.9 };
    case 'sand_stairs':
      return { rx: 1.72, rz: 1.78, h: 1.45 };
    case 'stone_lantern':
      return { rx: 1.05, rz: 1.05, h: 1.75 };
    case 'beach_cabana':
      return { rx: 1.75, rz: 1.9, h: 2.25 };
    case 'tiki_torch':
      return { rx: 0.55, rz: 0.55, h: 2.1 };
    case 'tussock_flowers':
      return { rx: 1.0, rz: 1.0, h: 0.72 };
    case 'sea_anchor':
      return { rx: 1.4, rz: 1.15, h: 1.45 };
    case 'wind_chime':
      return { rx: 1.1, rz: 0.65, h: 1.65 };
    case 'sluice_gate':
      return { rx: 1.1, rz: 0.55, h: 1.75 };
    case 'water_pump':
      return { rx: 0.85, rz: 0.95, h: 1.25 };
    default:
      return { rx: 1.2, rz: 1.2, h: 0.6 };
  }
}

interface PlacedRecord {
  cellId: string;
  visual: BuildableVisual;
  shadowMesh?: THREE.Mesh;
  popAge: number;
  fireCooldown: number;
  snowWash: number;
}

interface CrabEntity {
  id: number;
  kind: CrabKind;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  reward: number;
  attackCooldown: number;
  x: number;
  z: number;
  targetX: number;
  visual: CrabVisual;
  hitFlash: number;
  wobblePhase: number;
  pushVx: number;
  pushVz: number;
  wetness: number;
  tiltAngle: number;
  tiltVel: number;
}

interface StrataWallRef {
  geo: THREE.BufferGeometry;
  pts: Array<[number, number]>;
  beachVertIndices?: number[];
}

interface WaveSurgeEntity {
  id: number;
  cols: number;
  width: number;
  isBig: boolean;
  isTsunami?: boolean;
  isTrailing?: boolean;
  powerKey: ActiveWavePower;
  power: number;
  erosionScale: number;
  damageScale: number;
  sprayScale: number;
  puddleScale: number;
  scaleH: number;
  birthAge: number;
  mistAccum: number;
  colX: Float32Array;
  colZ: Float32Array;
  colSpeed: Float32Array;
  colEnergy: Float32Array;
  colBlocked: Float32Array;
  colBackwash: Float32Array;
  colDone: Uint8Array;
  colHitIds: Array<Set<string>>;
  hitCellIds: Set<string>;
  hitWorldIds: Set<string>;
  hitKeep: boolean;
  hitBoat: boolean;
}

interface BucketAnimEntity {
  group: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  x: number;
  baseY: number;
  z: number;
  age: number;
  duration: number;
  targetCellId?: string;
}

interface FishEntity {
  group: THREE.Group;
  tailPivot: THREE.Group;
  shadowMesh: THREE.Mesh;
  x: number;
  z: number;
  y: number;
  angle: number;
  speed: number;
  phase: number;
  turnTimer: number;
}

interface FreePropEntity {
  id: string;
  kind: BuildableKind;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  vy: number;
  baseRotY: number;
  rotY: number;
  vRot: number;
  scale: number;
  buoyant: boolean;
  wetness: number;
  erosion: number;
  tiltX: number;
  tiltZ: number;
  vTiltX: number;
  vTiltZ: number;
  burial: number; // 0..1 how buried in sand
  hp: number;
  maxHp: number;
  isAirborne: boolean;
  suspended: boolean;
  toppled: boolean;
  phase: number;
  visual: BuildableVisual;
  shadowMesh?: THREE.Mesh;
  dissolve?: number;
  startleTimer?: number;
  mask?: number;
  lifeAge: number;
  lifeDuration: number;
  lifeStage: LifeStage;
  smoothErosion: number;
  wakeTimer: number;
}

type TrashMaterialKind = 'wood' | 'brick' | 'stone' | 'sand' | 'plastic' | 'fabric' | 'leaf';

interface BeachTrashEntity {
  kind: TrashMaterialKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  vRotX: number;
  vRotY: number;
  vRotZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  buoyancy: number;
  mass: number;
  burial: number;
  wetness: number;
  splashed: boolean;
  mesh: THREE.Mesh;
}

interface AmbientFaunaEntity {
  kind: 'sea_turtle' | 'hermit_crab' | 'butterfly' | 'dragonfly' | 'jellyfish' | 'manta_ray' | 'living_clam' | 'starfish';
  group: THREE.Group;
  shadowMesh?: THREE.Mesh;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  y: number;
  angle: number;
  speed: number;
  phase: number;
  turnTimer: number;
  startleTimer: number;
  isHatchling?: boolean;
  turtleFlippers?: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  hermitBody?: THREE.Group;
  hermitClaws?: [THREE.Group, THREE.Group];
  insectWings?: [THREE.Group, THREE.Group];
  jellyBell?: THREE.Mesh;
  jellyTentacles?: THREE.Mesh[];
  jellyMat?: THREE.MeshStandardMaterial;
  rayWings?: [THREE.Group, THREE.Group];
  clamLid?: THREE.Group;
}

interface WorldObstacle {
  id: string;
  kind: 'keep' | 'rock' | 'lighthouse' | 'palm' | 'shrub';
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  driftX: number;
  driftZ: number;
  vx: number;
  vz: number;
  restTiltX: number;
  restTiltZ: number;
  restRotY: number;
  toppled: boolean;
  mass: number;
  radius: number;
  halfW?: number;
  halfD?: number;
  solid: boolean;
  mesh: THREE.Object3D;
  baseY: number;
  baseScaleY: number;
  baseRotY?: number;
  offsetY?: number;
  userScale?: number;
  suspended?: boolean;
  isAirborne?: boolean;
  vy?: number;
  wetness: number;
  wetHeight: number;
  waterStain: number;
  erosion: number;
  damage: number;
  damageUniform?: { value: number };
  snowWash?: number;
  tiltAngle: number;
  tiltVel: number;
  hitShake: number;
  wetMat?: THREE.MeshStandardMaterial;
  wetMaterials?: WetPropMaterial[];
  wetSandMat?: THREE.MeshStandardMaterial;
  wetSandDarkMat?: THREE.MeshStandardMaterial;
  meltAttachments?: MeltAttachment[];
  snowMeshes?: THREE.Mesh[];
  baseHex?: number;
  wetHex?: number;
  baseRoughness?: number;
  wetRoughness?: number;
  palmFronds?: THREE.Group[];
  palmCrown?: THREE.Group;
  washedAway?: boolean;
  wetUniforms?: {
    uWet: { value: number };
    uWetHeight: { value: number };
    uStain: { value: number };
    uErosion: { value: number };
    uMeltMode: { value: number };
    uSeed: { value: number };
    uImpactDir?: { value: THREE.Vector2 };
  };
  wetBaseRing?: THREE.Mesh;
  foamCollar?: THREE.Mesh;
  foamCollarMat?: THREE.MeshBasicMaterial;
}

interface PuddleEntity {
  x: number;
  z: number;
  radiusX: number;
  radiusZ: number;
  rotY: number;
  age: number;
  maxAge: number;
  baseOpacity: number;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
}

interface LoosePropEntity {
  kind: 'pebble' | 'driftwood' | 'shell';
  x: number;
  z: number;
  vx: number;
  vz: number;
  rotY: number;
  vRot: number;
  size: number;
  mass: number;
  buoyancy: number;
  drag: number;
  erodeRate: number;
  rollAngle: number;
  pitchAngle: number;
  wetness: number;
  erosion: number;
  baseScale: number;
  mesh: THREE.Group;
  mat: THREE.MeshStandardMaterial;
  baseHex: number;
  wetHex: number;
  baseRoughness: number;
  wetRoughness: number;
}

interface WaterWallRef {
  geo: THREE.BufferGeometry;
  pts: Array<[number, number]>;
  rimLine: THREE.Line;
  topVertIndices?: number[];
  normalX?: number;
  normalZ?: number;
}

interface CollectibleEntity {
  id: number;
  kind: CollectibleKind;
  x: number;
  z: number;
  vx: number;
  vz: number;
  wetTilt: number;
  baseY: number;
  age: number;
  maxAge: number;
  mesh: THREE.Group;
}

interface ProjectileEntity {
  x: number;
  y: number;
  z: number;
  targetCrabId: number;
  speed: number;
  damage: number;
  mesh: THREE.Mesh;
}

interface BurstParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  age: number;
  maxAge: number;
  size: number;
  kind?: 'burst' | 'smoke' | 'ember' | 'sandDust';
  phase?: number;
  baseOpacity?: number;
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
}

interface SandFootprint {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
  age: number;
  maxAge: number;
  active: boolean;
}

interface SandClumpEntity {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  vRot: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  age: number;
  maxAge: number;
  splashed: boolean;
  isWet: boolean;
  sedimentKind?: SedimentKind;
  gravityMul?: number;
  swashDrag?: number;
  floats?: boolean;
  alignsToSlope?: boolean;
  mesh: THREE.Mesh;
}

interface WaterRippleEntity {
  x: number;
  z: number;
  age: number;
  maxAge: number;
  maxScale: number;
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
}

interface FloatingWorldLabel {
  id: number;
  text: string;
  x: number;
  y: number;
  z: number;
  color: string;
  age: number;
  maxAge: number;
}

interface GrassBladeData {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  phase: number;
  bend: number;
  bendVel: number;
}

interface SeaweedData {
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  phase: number;
  bend: number;
  bendVel: number;
}

interface PebbleInstanceData {
  x: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  elongX: number;
  flatY: number;
}

// Helper: build a solid cutaway wall strip following groundHeightAt(x, z) along the top edge
function buildContourWallGeo(
  pointsXZ: Array<[number, number]>,
  topYFn: (x: number, z: number) => number,
  bottomYFn: (x: number, z: number) => number,
  uvRepeat = 2.0,
): THREE.BufferGeometry {
  const count = pointsXZ.length;
  const positions = new Float32Array(count * 2 * 3);
  const uvs = new Float32Array(count * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i < count; i++) {
    const [x, z] = pointsXZ[i];
    const topY = topYFn(x, z);
    const botY = bottomYFn(x, z);
    const u = (i / (count - 1)) * uvRepeat;

    positions[i * 6 + 0] = x;
    positions[i * 6 + 1] = topY;
    positions[i * 6 + 2] = z;
    positions[i * 6 + 3] = x;
    positions[i * 6 + 4] = botY;
    positions[i * 6 + 5] = z;

    uvs[i * 4 + 0] = u;
    uvs[i * 4 + 1] = 1;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 0;

    if (i < count - 1) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export class SandcastleEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private audio = new CoastalAudio();

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private controls!: OrbitControls;
  private isSoftwareGl = false;

  private textures!: ProceduralTextureSet;
  private mats!: SharedMaterials;
  private thumbGen: AssetThumbnailGenerator | null = null;

  // Dynamic sky & atmosphere
  private skyMat!: THREE.ShaderMaterial;
  private sunLight!: THREE.DirectionalLight;
  private sunDiscMesh!: THREE.Sprite;
  private sunDiscMat!: THREE.SpriteMaterial;
  private sunGlowMesh!: THREE.Sprite;
  private sunGlowMat!: THREE.SpriteMaterial;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;
  private starsPoints!: THREE.Points;
  private starsMat!: THREE.PointsMaterial;
  private seasonalPoints!: THREE.Points;
  private seasonalMat!: THREE.PointsMaterial;
  private seasonalVelocities: Float32Array = new Float32Array(0);
  private clouds: Array<{ mesh: THREE.Group; speed: number; baseX: number }> = [];
  private seagulls: SeagullVisual[] = [];
  private fishes: FishEntity[] = [];
  private ambientFauna: AmbientFaunaEntity[] = [];
  private bucketAnims: BucketAnimEntity[] = [];
  private freeProps: FreePropEntity[] = [];
  private shovelMesh: THREE.Group | null = null;
  private shovelSwing = 0;
  private isSculptDragging = false;
  private sculptAccum = 0;
  private boatShadowMesh: THREE.Mesh | null = null;
  private camFovTarget = 40;
  private prevCamDist = 0;
  private dioramaFocusVal = -1;
  private composer: EffectComposer | null = null;
  private tiltShiftHPass: ShaderPass | null = null;
  private tiltShiftVPass: ShaderPass | null = null;
  private tiltShiftH2Pass: ShaderPass | null = null;
  private tiltShiftV2Pass: ShaderPass | null = null;
  private tiltShiftBlurCur = 2.0;
  private tiltShiftBandCur = 0.16;
  private tiltShiftFocusCur = 0.48;
  private tiltShiftSatCur = 1.08;
  private focusAnimActive = false;
  private focusTargetGoal = new THREE.Vector3();
  private focusCamDistGoal = 3.0;
  private focusProjVec = new THREE.Vector3();

  // Rebuildable volumetric diorama root (static world isolated in worldRoot for safe disposal)
  private dioramaRoot!: THREE.Group;
  private worldRoot!: THREE.Group;
  private sharedMatSet = new Set<THREE.Material>();
  private sharedGeoSet = new Set<THREE.BufferGeometry>();
  private metrics: DioramaMetrics = getDioramaMetrics('medium', 12, 9, DEFAULT_OCEAN_SCALE);
  private beachGeo!: THREE.PlaneGeometry;
  private beachMesh: THREE.Mesh | null = null;
  private beachMat!: THREE.MeshStandardMaterial;
  // Chunked 3D SDF Voxel + Naive Surface Nets sand volume (arches, tunnels, overhangs, 3D scoops)
  private voxelSand: VoxelSandField | null = null;
  private voxelGroup: THREE.Group | null = null;
  private voxelChunkMeshes = new Map<number, THREE.Mesh>();
  // Adaptive high-resolution local Dual Contouring sandcastle stamps (~0.068 voxel size, 1 draw call each!)
  private fineCastleStamps = new Map<string, { stamp: FineCastleStamp; mesh: THREE.Mesh }>();
  private fineCastleSeq = 1;
  private nodeAutoLinkEnabled = true;
  private voxelSandMat: THREE.MeshStandardMaterial | null = null;
  private voxelPreviewMesh: THREE.Mesh | null = null;
  private voxelBoxPreviewMesh: THREE.LineSegments | null = null;
  private voxelCylPreviewMesh: THREE.LineSegments | null = null;
  private voxelConePreviewMesh: THREE.LineSegments | null = null;
  // Translucent 3D Ghost Mesh preview before committing stamp/build placement
  private ghostPreviewGroup: THREE.Group | null = null;
  private ghostPreviewMat: THREE.MeshStandardMaterial | null = null;
  private ghostBoxMesh: THREE.Mesh | null = null;
  private ghostCylMesh: THREE.Mesh | null = null;
  private ghostConeMesh: THREE.Mesh | null = null;
  private ghostDomeMesh: THREE.Mesh | null = null;
  private ghostGateGroup: THREE.Group | null = null;
  private ghostSdfMesh: THREE.Mesh | null = null;
  private ghostSdfCache = new Map<string, THREE.BufferGeometry>();
  private activeVoxelTool: VoxelSandTool = 'none';
  private isVoxelDragging = false;
  private pendingVoxelUndo: ReturnType<SandcastleEngine['captureHistoryState']> | null = null;
  private quotaWarnShown = false;
  private voxelDragAccum = 0;
  private voxelStepAccum = 0;
  private voxelWaveErodeAccum = 0;
  private aeolianTimer = 0;
  private erosionEnabled = true;
  private waterViscosity = 0.35;
  private bottlesFound = 0;
  private lastRakeX = 0;
  private lastRakeZ = 0;
  private hasLastRake = false;
  private strataMat!: THREE.MeshStandardMaterial;
  private strataWalls: StrataWallRef[] = [];
  private waterTopGeo!: THREE.PlaneGeometry;
  private waterTopBasePos!: Float32Array;
  private waterTopCenterZ = 0;
  private waterTopMat!: THREE.MeshPhysicalMaterial;
  private waterGlassMat!: THREE.MeshPhysicalMaterial;
  private waterWalls: WaterWallRef[] = [];
  private foamStrip!: THREE.Mesh;
  private foamGeo!: THREE.PlaneGeometry;
  private foamBasePos!: Float32Array;
  private foamMat!: THREE.MeshBasicMaterial;
  private foamBackStrip: THREE.Mesh | null = null;
  private foamBackGeo: THREE.PlaneGeometry | null = null;
  private foamBackBasePos: Float32Array | null = null;
  private foamBackMat!: THREE.MeshBasicMaterial;
  private causticsPlane!: THREE.Mesh;
  private causticsGeo: THREE.PlaneGeometry | null = null;
  private causticsCenterZ = 0;
  private causticsMat!: THREE.MeshBasicMaterial;
  private sailboat: THREE.Group | null = null;
  private sailboatHullMat: THREE.MeshStandardMaterial | null = null;
  private sailboatWetMaterials: WetPropMaterial[] = [];
  private sailboatSailMesh: THREE.Mesh | null = null;
  private sailboatPennantMesh: THREE.Mesh | null = null;
  private boatWakeTimer = 0;
  private boatHomeX = 0;
  private boatHomeZ = 0;
  private boatX = 0;
  private boatZ = 0;
  private boatVx = 0;
  private boatVz = 0;
  private boatRollVel = 0;
  private boatPitchVel = 0;
  private boatWetness = 0;
  private boatYaw = 0.78;
  private lighthouseBeam: THREE.Group | null = null;
  private lighthouseLight: THREE.PointLight | null = null;
  private lighthouseSpot: THREE.SpotLight | null = null;
  private keepFlags: THREE.Mesh[] = [];
  private keepLanternLight: THREE.PointLight | null = null;
  private palms: PalmVisual[] = [];
  private coastalShrubs: THREE.Group[] = [];
  private worldObstacles: WorldObstacle[] = [];
  private looseProps: LoosePropEntity[] = [];
  private normalFrameCounter = 0;

  // Dynamic ocean sea-state & agitation driven by hybrid mode + incoming waves
  private seaStateMode: SeaStateMode = 'auto';
  private activeSeaState: ActiveSeaState = 'moderate';
  private wavePowerMode: WavePowerMode = 'auto';
  private activeWavePower: ActiveWavePower = 'normal';
  private seaLevelOffset = SEA_STATE_PRESETS.moderate.levelOffset;
  private seaFoamScale = SEA_STATE_PRESETS.moderate.foamScale;
  private seaSwashReach = SEA_STATE_PRESETS.moderate.swashReach;
  private seaSpeedScale = SEA_STATE_PRESETS.moderate.speedScale;
  private seaTideAmp = SEA_STATE_PRESETS.moderate.tideAmp;
  private seaWaveSurgeBoost = 0;
  private afterWaveEnergy = 0;
  private trailingWaveQueue: Array<{ delay: number; powerKey: ActiveWavePower; heightMul: number }> = [];
  private dangerCalmTimer = 0;
  private castleEvacNotified = false;
  private fluidGrid: FluidGrid2D | null = null;
  private fluidObstacleDirty = true;
  private fluidSyncTimer = 0;
  private fluidSplashTimer = 0;
  private fluidImpactTimer = 0;
  private currentLunarSpringFactor = 0.5;
  private currentLunarTideOffset = 0;
  private seaCycleTime = 0;
  private oceanChop = 0;
  private ambientSwashTimer = 5.5;
  private puddleSpawnTimer = 3.8;
  private puddles: PuddleEntity[] = [];

  // Unified realistic weather, wind, humidity, rain & lightning state
  private weatherMode: WeatherMode = 'clear';
  private autoWeather = false;
  private weatherCycleTimer = 0;
  private windStrength = WEATHER_PRESETS.clear.windStrength;
  private windAngle = 0.35;
  private windVecX = Math.sin(0.35) * 0.16;
  private windVecZ = Math.cos(0.35) * 0.16;
  private humidity = WEATHER_PRESETS.clear.humidity;
  private rainIntensity = 0;
  private lightningTimer = 8.5;
  private lightningFlash = 0;
  private rainLines: THREE.LineSegments | null = null;
  private rainGeo: THREE.BufferGeometry | null = null;
  private rainMat: THREE.LineBasicMaterial | null = null;
  private rainPositions: Float32Array | null = null;
  private rainSeeds: Float32Array | null = null;
  private rainRippleTimer = 0.18;
  private rainPropSplashTimer = 0.14;
  private weatherDarken = 0;
  private sustainedWindBend = 0;
  private windLeafShedTimer = 1.2;
  private windLines: THREE.LineSegments | null = null;
  private windGeo: THREE.BufferGeometry | null = null;
  private windMat: THREE.LineBasicMaterial | null = null;
  private windPositions: Float32Array | null = null;
  private windSeeds: Float32Array | null = null;
  private explorerLookYaw = 0;
  private explorerLookPitch = 0.14;
  private explorerCamDist = 4.2;
  private explorerCamDistCur = 4.2;
  private explorerLookDragging = false;
  private explorerLastPtr = { x: 0, y: 0 };
  private explorerBaseFogDensity = 0.008;
  private dayCount = 1;
  private autoSeason = false;
  private remindersEnabled = true;
  private activeReminderLabel: string | null = null;
  private activeReminderTimer = 0;
  private weatherReminders: WeatherReminder[] = [
    { id: 'rem_morning', hour: 6, minute: 0, label: 'Pagi Cerah Pantai', weather: 'clear', enabled: true },
    { id: 'rem_noon', hour: 12, minute: 0, label: 'Angin Siang Kencang', weather: 'windy', enabled: true },
    { id: 'rem_dusk', hour: 17, minute: 30, label: 'Hujan Sore Turun', weather: 'rain', enabled: true },
    { id: 'rem_night', hour: 21, minute: 0, label: 'Badai Malam Datang', weather: 'storm', enabled: true },
  ];

  // Dynamic beach sand erosion + user-sculpted terrain heightfields
  private sandErosion = new Float32Array(EROSION_GRID_SIZE * EROSION_GRID_SIZE);
  private terrainOffset = new Float32Array(EROSION_GRID_SIZE * EROSION_GRID_SIZE);
  private sandErosionDirty = false;
  private sandErosionAccum = 0;
  private sandReposeTimer = 0;
  private sandPhysicsActive = 0;
  private supportCheckDirty = false;
  private beachBaseYCache: Float32Array | null = null;
  private oceanGroundYCache: Float32Array | null = null;
  private gridById = new Map<string, GridCellState>();
  private gridByCoord = new Map<string, GridCellState>();
  private cachedSandErosionPct = 0;
  private sandErosionPctDirty = true;
  private graphics: GraphicsSettings = loadGraphicsSettings();
  private adaptiveDprScale = 1.0;
  private fpsFrameCount = 0;
  private fpsAccumTime = 0;
  private fpsLowWindows = 0;
  private fpsHighWindows = 0;
  private autoSaveTimer: number | null = null;
  private autoSaveDirty = false;
  private particlePool: Array<{ sprite: THREE.Sprite; mat: THREE.SpriteMaterial }> = [];
  private cachedCanvasRect: DOMRect | null = null;

  // Dynamic real-time sand wetness canvas map (192x192 for crisp tide lines)
  private readonly wetSize = 192;
  private wetBuffer = new Float32Array(192 * 192);
  private wetCanvas!: HTMLCanvasElement;
  private wetCtx!: CanvasRenderingContext2D;
  private wetImgData!: ImageData;
  private wetTexture!: THREE.CanvasTexture;
  private wetAccum = 0;
  private wetActive = true;
  private ambientLapTimer = 0.6;
  private beachUniforms = {
    uWetMap: { value: null as THREE.Texture | null },
    uBoxMin: { value: new THREE.Vector2(-12, -12) },
    uBoxSize: { value: new THREE.Vector2(24, 24) },
    uCloudTime: { value: 0 },
    uCloudOpacity: { value: 0.14 },
    uSunOffset: { value: new THREE.Vector2(0, 0) },
  };
  private waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.4) },
    uSunColor: { value: new THREE.Color(0xfff6e3) },
    uShallowColor: { value: new THREE.Color(0x7be0df) },
    uMidColor: { value: new THREE.Color(0x2ea3ae) },
    uDeepColor: { value: new THREE.Color(0x11586a) },
    uFoamColor: { value: new THREE.Color(0xf5fbfe) },
    uSkyHorizonColor: { value: new THREE.Color(0xdceef7) },
    uSandTint: { value: new THREE.Color(0xe3d9b8) },
    uAmbientLight: { value: 1.0 },
    uSunIntensity: { value: 1.0 },
    uClarity: { value: DEFAULT_WATER_CLARITY },
    uDepthContrast: { value: DEFAULT_WATER_DEPTH_CONTRAST },
    uChop: { value: 0.0 },
    uFoamScale: { value: 0.72 },
    uSeaLevel: { value: 0.06 },
    uWaterBaseY: { value: 0.14 },
    uWaveRefY: { value: 0.14 },
    uMaxZ: { value: 12.0 },
    uShoreZ: { value: 3.0 },
    uBoxMin: { value: new THREE.Vector2(-12, -12) },
    uBoxSize: { value: new THREE.Vector2(24, 24) },
    uCloudTime: { value: 0 },
    uCloudOpacity: { value: 0.12 },
    uSunOffset: { value: new THREE.Vector2(0, 0) },
    uBeamPos: { value: new THREE.Vector3(0, 5, 0) },
    uBeamDir: { value: new THREE.Vector3(0, -0.3, 1) },
    uBeamIntensity: { value: 0.0 },
    uLampPos: { value: new THREE.Vector3(0, -10, 0) },
    uLampColor: { value: new THREE.Color(0xffb45c) },
    uLampIntensity: { value: 0.0 },
    uLamp2Pos: { value: new THREE.Vector3(0, -10, 0) },
    uLamp2Color: { value: new THREE.Color(0xffb45c) },
    uLamp2Intensity: { value: 0.0 },
    uRainAmt: { value: 0.0 },
    uWeatherDarken: { value: 0.0 },
    uLightningFlash: { value: 0.0 },
  };

  // Instanced living flora/props
  private grassTuftGeo: THREE.BufferGeometry | null = null;
  private grassInstanced: THREE.InstancedMesh | null = null;
  private grassData: GrassBladeData[] = [];
  private pebInstanced: THREE.InstancedMesh | null = null;
  private pebMat: THREE.MeshStandardMaterial | null = null;
  private pebData: PebbleInstanceData[] = [];
  private pebBaseDirty = false;
  private lastPebStructHash = -1;
  private rimLineMat: THREE.LineBasicMaterial | null = null;
  private causticsDirty = true;
  private lastCausticsWaterY = Number.NaN;
  private static readonly SOLID_WAVE_OBSTACLES = new Set<BuildableKind>([
    'wall',
    'breakwater',
    'tower',
    'castle_gate',
    'castle_bridge',
    'castle_fort',
    'turret',
    'rockprop',
    'reef_rock',
  ]);
  private terrainSmoothScratch: Float32Array | null = null;
  private waveZSnap = new Float32Array(0);
  private waveESnap = new Float32Array(0);
  private waveBSnap = new Float32Array(0);
  private rippleMatPool: THREE.MeshBasicMaterial[] = [];
  private puddleMatPool: THREE.MeshBasicMaterial[] = [];
  private waterScratchColor = new THREE.Color();
  private lastWaterHudEmitAt = 0;
  private pendingWaterHudTimer: number | null = null;
  private seaweedInstanced: THREE.InstancedMesh | null = null;
  private seaweedData: SeaweedData[] = [];
  private seagrassTuftGeo: THREE.BufferGeometry | null = null;
  private seabedCoralGeo: THREE.BufferGeometry | null = null;
  private seabedCoralMat: THREE.MeshStandardMaterial | null = null;
  private seabedCoralInstanced: THREE.InstancedMesh | null = null;
  private subRockGeo: THREE.BufferGeometry | null = null;
  private subRockMat: THREE.MeshStandardMaterial | null = null;
  private subRockInstanced: THREE.InstancedMesh | null = null;

  // Build grid & preview
  private previewGroup!: THREE.Group;
  private previewRing!: THREE.Mesh;
  private previewArrow!: THREE.Mesh;
  private tileOutlinesGroup!: THREE.Group;
  private tileMeshes = new Map<string, THREE.Mesh>();

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private lastHoverAt = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // Entities
  private placedMap = new Map<string, PlacedRecord>();
  private crabs: CrabEntity[] = [];
  private waves: WaveSurgeEntity[] = [];
  private collectibles: CollectibleEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private particles: BurstParticle[] = [];
  private sandClumps: SandClumpEntity[] = [];
  private beachTrash: BeachTrashEntity[] = [];
  private waterRipples: WaterRippleEntity[] = [];
  private footprints: SandFootprint[] = [];
  private footprintSide = 1;
  private footprintGeo = new THREE.PlaneGeometry(0.18, 0.30);
  private ambientMotes: THREE.Points | null = null;
  private ambientMoteMat: THREE.PointsMaterial | null = null;
  private ambientMoteData: Array<{
    role: 0 | 1;
    x: number;
    y: number;
    z: number;
    vx: number;
    vz: number;
    phase: number;
    speed: number;
  }> = [];
  private seaSprayTimer = 0;
  private readonly fpUp = new THREE.Vector3(0, 0, 1);
  private readonly fpNormal = new THREE.Vector3(0, 1, 0);
  private readonly fpQuat = new THREE.Quaternion();
  private readonly fpYawQuat = new THREE.Quaternion();
  private readonly baseStructKinds = new Set<BuildableKind>([
    'wall',
    'breakwater',
    'tower',
    'square_tower',
    'cone_spire',
    'castle_gate',
    'castle_bridge',
    'castle_fort',
    'turret',
    'sand_dome',
    'sand_pyramid',
    'sand_arch',
    'sand_stairs',
    'brick_wall',
    'brick_house',
    'stone_wall',
    'stone_chapel',
    'stone_lantern',
    'wood_wall',
    'wood_cabin',
    'earth_house',
    'ruin_column',
    'lifeguard_tower',
    'mini_lighthouse',
    'beach_cabana',
    'tiki_torch',
    'sea_anchor',
    'wind_chime',
    'boardwalk',
    'stepping_path',
    'boulder_cluster',
    'mossy_arch',
    'rockprop',
    'reef_rock',
  ]);
  private worldLabels: FloatingWorldLabel[] = [];
  private nextEntityId = 1;

  private clumpGeo = createSmoothRockGeo(0.032, 6);
  private sedimentMatCache = new Map<string, THREE.MeshStandardMaterial>();
  private debrisGeo = createBeveledBox(0.11, 0.06, 0.09);
  private plankGeo = createBeveledBox(0.46, 0.06, 0.13);
  private brickGeo = createBeveledBox(0.24, 0.12, 0.15);
  private fabricGeo = createBeveledBox(0.32, 0.025, 0.24);
  private plasticGeo = createBeveledBox(0.2, 0.12, 0.16);
  private brickTrashMat = new THREE.MeshStandardMaterial({ color: 0xb2543a, roughness: 0.9, metalness: 0.02 });
  private stoneTrashMat = new THREE.MeshStandardMaterial({ color: 0x7b8082, roughness: 0.88, metalness: 0.04 });
  private woodTrashMat = new THREE.MeshStandardMaterial({ color: 0x8b603b, roughness: 0.86, metalness: 0.02 });
  private plasticTrashMat = new THREE.MeshStandardMaterial({ color: 0xd96846, roughness: 0.42, metalness: 0.08 });
  private fabricTrashMat = new THREE.MeshStandardMaterial({ color: 0x3b8ca8, roughness: 0.95, metalness: 0.0 });
  private rippleGeo = new THREE.PlaneGeometry(1.1, 1.1);
  private puddleGeo = new THREE.PlaneGeometry(1, 1);
  private foamCollarGeo = new THREE.PlaneGeometry(1, 1);
  private shadowBlobGeo = new THREE.PlaneGeometry(1, 1);
  private projGeo = new THREE.SphereGeometry(0.17, 10, 10);
  private projMat = new THREE.MeshStandardMaterial({
    color: 0xe8f9ff,
    emissive: 0x3ba8c7,
    emissiveIntensity: 0.45,
    roughness: 0.15,
  });

  // Object selection & drag/lift/drop physics state
  private selectedObjRef: { source: 'free' | 'cell' | 'world' | 'node'; id: string } | null = null;
  private deletedWorldObstacles = new Set<string>();
  private isDraggingObject = false;
  // Interactive 3D Gizmo overlay state (Move RGB arrows, Rotate ring, [+] Expand / Smart-Link handle)
  private buildingGizmo: BuildingGizmo3D | null = null;
  private activeGizmoPart: GizmoPart | null = null;
  private gizmoDragStartAngle = 0;
  private gizmoDragStartRotY = 0;
  private gizmoDragStartPos = new THREE.Vector3();
  private gizmoDragStartHit = new THREE.Vector3();
  private gizmoDragStartLength = 1;
  private gizmoDragPreviewOffset = new THREE.Vector3();
  private gizmoDragPreviewRotDelta = 0;
  private gizmoExpandPreviewPoints: SplinePathPoint[] | null = null;
  private gizmoExpandSnapTargetId: string | null = null;
  private pendingGizmoUndo: ReturnType<SandcastleEngine['captureHistoryState']> | null = null;
  private lastNodeSliderUndoKey: string | null = null;
  private lastNodeSliderUndoAt = 0;
  // Node edit snap mode ('fixed' default | 'grid' | 'free')
  private nodeEditSnapMode: NodeEditSnapMode = 'fixed';
  // Draw Line -> Ghost 3D Preview -> Adjust -> Commit workflow state
  private draftWallGhost: DraftWallGhost3D | null = null;
  private draftWallPhase: 'idle' | 'drawing' | 'adjusting' = 'idle';
  private draftWallRawPoints: XZPoint[] = [];
  private draftWallSpline: SplinePathPoint[] = [];
  private draftWallWidth = 0.56;
  private draftWallHeight = 1.25;
  private draftWallStyle: DraftWallStyle = 'curve';
  private isWaterDragging = false;
  private lastWaterDragPt: THREE.Vector2 | null = null;
  private lastWaterDragRippleAt = 0;
  private camPanVelX = 0;
  private camPanVelZ = 0;
  private camYawVel = 0;
  private sluiceOpenIds = new Set<string>();
  private pumpOffIds = new Set<string>();
  private dragOffsetX = 0;
  private dragOffsetZ = 0;
  private dragLiftY = 1.65;
  private dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private lastTideVal = 0;
  private tideVelocity = 0;
  private selectionRing: THREE.Mesh | null = null;
  private lastBlockedHintAt = 0;
  private plaqueTextures: THREE.Texture[] = [];

  // Game state
  private mode: GameMode = 'sandbox';
  private dioramaSize: DioramaSize = 'medium';
  private customCols = 12;
  private customRows = 8;
  private oceanScale = DEFAULT_OCEAN_SCALE;
  private lushness: Lushness = 'lush';
  private sandPalette: SandPaletteId = 'tropical';
  private customWaterColor: string | null = null;
  private waterClarity = DEFAULT_WATER_CLARITY;
  private waterDepthContrast = DEFAULT_WATER_DEPTH_CONTRAST;
  private landscape: LandscapePreset = 'beach';
  private scenario: EnvironmentScenario = 'normal';
  private tsunamiPhase: 'none' | 'drawback' | 'surge' | 'recede' = 'none';
  private tsunamiTimer = 0;
  private quakeTimer = 0;
  private quakeIntensity = 0;
  private quakePulseTimer = 0;
  private floodTimer = 0;
  private placementMode: PlacementMode = 'free';
  private buildBrushMode: BuildBrushMode = 'click';
  private drawSpacing = 1.65;
  private isBuildDragging = false;
  private buildStrokePushed = false;
  private lastDrawPos: { x: number; z: number } | null = null;
  private lastDrawGrid: { gx: number; gz: number } | null = null;
  private lastScatterPos: { x: number; z: number } | null = null;
  private sunCustom = false;
  private sunAzimuth = 42;
  private sunElevation = 46;
  private brushRadius = 2.0;
  private brushStrength = 0.7;
  private placeRotation = 0;
  private placeScale = 1.0;
  private flattenTargetY = 0.8;
  private gullTimer = 6.5;
  private undoStack: Array<{
    terrain: Float32Array;
    coins: number;
    cells: Array<{
      id: string;
      kind: BuildableKind | 'empty';
      hp: number;
      maxHp: number;
      stackLevel: number;
      collapsed: boolean;
      erosion: number;
    }>;
    freeProps: Array<{ kind: BuildableKind; x: number; z: number; rotY: number; scale: number }>;
    voxelSand?: VoxelSandSparseData;
    fineCastles?: FineCastleRecipe[];
    deletedWorldObstacles?: string[];
  }> = [];
  private redoStack: Array<{
    terrain: Float32Array;
    coins: number;
    cells: Array<{
      id: string;
      kind: BuildableKind | 'empty';
      hp: number;
      maxHp: number;
      stackLevel: number;
      collapsed: boolean;
      erosion: number;
    }>;
    freeProps: Array<{ kind: BuildableKind; x: number; z: number; rotY: number; scale: number }>;
    voxelSand?: VoxelSandSparseData;
    fineCastles?: FineCastleRecipe[];
    deletedWorldObstacles?: string[];
  }> = [];
  private phase: GamePhase = 'idle';
  private coins = 180;
  private wave = 1;
  private bestWave = 1;
  private keepHp = 260;
  private maxKeepHp = 260;
  private season: Season = 'summer';
  private timeOfDay: TimeOfDay = 'noon';
  private autoTimeCycle = true;
  private timeSpeed: 0 | 1 | 3 = 1;
  private explorerTouchMove = { x: 0, z: 0 };
  private vehicleTouchInput = { throttle: 0, steer: 0 };
  private inputBlocked = false;
  private timeCycleClock = clockForTimeOfDay('noon'); // 0..1 smooth 24-hour loop matching timeOfDay
  private tools: ToolLevels = { shovel: 1, bucket: 1, mallet: 1, bell: 1 };
  private selectedTool: InteractionTool = 'wall';
  private grid: GridCellState[] = createInitialGrid(this.metrics);
  private waveClearToast: string | null = null;
  private toastTimer = 0;
  private autoSavedAt: string | null = null;
  private webglError: string | null = null;

  // Spawners
  private crabsToSpawn: CrabKind[] = [];
  private crabSpawnTimer = 0;
  private waveSurgesToSpawn = 0;
  private waveSurgeTimer = 0;
  private collectibleTimer = 3.5;

  // Smooth atmosphere interpolation colors
  private currentSunColor = new THREE.Color(TIME_PALETTES.noon.sunColor);
  private currentFogColor = new THREE.Color(TIME_PALETTES.noon.fogColor);
  private currentWaterColor = new THREE.Color(TIME_PALETTES.noon.waterColor);
  private currentDeepWaterColor = new THREE.Color(TIME_PALETTES.noon.waterDeep).multiplyScalar(0.46);
  private currentSkyTop = new THREE.Color(TIME_PALETTES.noon.skyTop);
  private currentSkyHorizon = new THREE.Color(TIME_PALETTES.noon.skyHorizon);
  private currentHemiSky = new THREE.Color(TIME_PALETTES.noon.hemiSky);
  private currentHemiGround = new THREE.Color(TIME_PALETTES.noon.hemiGround);
  private currentRimColor = new THREE.Color(TIME_PALETTES.noon.rimColor);
  private currentFoamColor = new THREE.Color(TIME_PALETTES.noon.foamColor);
  private currentSandTint = new THREE.Color(SAND_PALETTES.tropical.beachTint);
  private currentCastleSand = new THREE.Color(SAND_PALETTES.tropical.castleTint);
  private currentDarkSand = new THREE.Color(SAND_PALETTES.tropical.darkTint);
  private currentWetRingColor = new THREE.Color(SAND_PALETTES.tropical.wetRingTint);
  private currentStrataTint = new THREE.Color(SAND_PALETTES.tropical.strataTint);
  private currentGrassTint = new THREE.Color(SEASON_PALETTES.summer.grassTint);
  private currentFoliage = new THREE.Color(SEASON_PALETTES.summer.foliage);
  private currentFoliageAlt = new THREE.Color(SEASON_PALETTES.summer.foliageAlt);
  private currentRock = new THREE.Color(SEASON_PALETTES.summer.rockTint);
  private currentParticleColor = new THREE.Color(SEASON_PALETTES.summer.particleColor);
  private currentLanternGlow = TIME_PALETTES.noon.lanternGlow;

  private frameId = 0;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private hudEmitAccum = 0;
  private disposed = false;
  private idleOrbitActive = true;

  private boundResize!: () => void;
  private boundPointerDown!: (e: PointerEvent) => void;
  private boundDblClick!: (e: MouseEvent) => void;
  private boundPointerMove!: (e: PointerEvent) => void;
  private boundPointerUp!: (e: PointerEvent) => void;
  private boundContextLost!: (e: Event) => void;
  private boundContextRestored!: () => void;
  private boundScroll!: () => void;
  private boundVisibilityChange!: () => void;
  private boundPageHide!: () => void;
  private boundWheel!: (e: WheelEvent) => void;
  private boundKeyDown!: (e: KeyboardEvent) => void;
  private boundKeyUp!: (e: KeyboardEvent) => void;
  private boundBlur!: () => void;
  private boundPointerLockChange!: () => void;
  private boundPointerLockError!: () => void;
  private boundMouseMoveLocked!: (e: MouseEvent) => void;
  private pointerLocked = false;
  private pointerLockExitAt = 0;
  private pointerLockRequestPending = false;

  // Playable Beach Explorer (Male / Female) & 4-character living coastal cast
  private explorer = new ExplorerController();
  private girlChar: NaturalCharacterRig | null = null;
  private girlChar2: NaturalCharacterRig | null = null;
  private boyChar: NaturalCharacterRig | null = null;
  private friendChar: NaturalCharacterRig | null = null;
  private npcBubbles = new Map<NaturalPresetId, THREE.Sprite>();
  private npcBubbleKind = new Map<NaturalPresetId, string>();
  private bubbleTextures = new Map<string, THREE.CanvasTexture>();
  private npcCollectCd = new Map<NaturalPresetId, number>();
  private npcChatPartner = new Map<NaturalPresetId, number>();
  private npcInCastle = new Set<NaturalPresetId>();
  private npcRoutine = new Map<
    NaturalPresetId,
    {
      phase: 'moving' | 'holding';
      mood: NaturalCharacterMood;
      activity: string;
      holdTimer: number;
      targetX: number;
      targetZ: number;
      targetYaw: number;
      cooldown: number;
      lastSched: string;
      chatPhase: 'wave' | 'chat';
      stuckTimer: number;
      stuckCheckX: number;
      stuckCheckZ: number;
    }
  >();
  private surfboardRider: {
    presetId: NaturalPresetId;
    boardId: string;
    homeX: number;
    homeZ: number;
    state: 'to_board' | 'to_water' | 'surfing' | 'returning';
    timer: number;
  } | null = null;
  private vehicleAi = new Map<
    string,
    {
      mode: 'to_load' | 'loading' | 'to_dump' | 'dumping' | 'cruise';
      timer: number;
      targetX: number;
      targetZ: number;
      load: number;
      loadX: number;
      loadZ: number;
    }
  >();
  private birdPerch = new Map<
    string,
    {
      x: number;
      y: number;
      z: number;
      perched: boolean;
      yaw: number;
      retarget: number;
    }
  >();
  private insectState = new Map<
    string,
    {
      targetX: number;
      targetY: number;
      targetZ: number;
      waitTimer: number;
      perched: boolean;
    }
  >();
  private ambientInsectState = new WeakMap<
    object,
    {
      targetX: number;
      targetY: number;
      targetZ: number;
      waitTimer: number;
      perched: boolean;
    }
  >();
  private sailboatSelected = false;
  private keysDown = new Set<string>();
  private explorerHudAccum = 0;
  private surfAbrasionAccum = 0;
  private _expLightPos = new THREE.Vector3();
  private _expLightDir = new THREE.Vector3();
  private _expLightCol = new THREE.Color();
  private _camFwd = new THREE.Vector3();
  private _camRight = new THREE.Vector3();
  private _expPrevPos = new THREE.Vector3();

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;

    // Restore saved audio volume preference offline
    try {
      const savedVol = localStorage.getItem('benteng_pasir_volume_v1');
      if (savedVol !== null) {
        const parsed = Number(savedVol);
        if (!Number.isNaN(parsed)) this.audio.setVolume(parsed);
      }
    } catch {
      // ignore storage errors
    }

    this.isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    try {
      this.initScene();
      this.loadInitialOrStarter();
      this.bindEvents();
      this.emitHud();
      this.clock.start();
      this.tick();
    } catch (err) {
      this.webglError =
        err instanceof Error ? err.message : 'Perangkat tidak mendukung grafis 3D WebGL.';
      this.emitHud();
    }
  }

  private initScene(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = TIME_PALETTES.noon.exposure;
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.graphics.shadowQuality !== 'off';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(TIME_PALETTES.noon.fogColor, TIME_PALETTES.noon.fogDensity);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.05, 190);
    this.initTiltShiftComposer(w, h);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = true;
    this.controls.panSpeed = 0.65;
    this.controls.addEventListener('start', () => {
      this.idleOrbitActive = false;
      this.focusAnimActive = false;
    });

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    setDetailAnisotropy(maxAniso);
    this.mats = createSharedMaterials(this.textures, this.isSoftwareGl);

    // Setup 128x128 dynamic sand wetness map updated from rolling waves
    this.wetCanvas = document.createElement('canvas');
    this.wetCanvas.width = this.wetSize;
    this.wetCanvas.height = this.wetSize;
    this.wetCtx = this.wetCanvas.getContext('2d')!;
    this.wetImgData = this.wetCtx.createImageData(this.wetSize, this.wetSize);
    this.wetTexture = new THREE.CanvasTexture(this.wetCanvas);
    // Keep row 0 (minZ / back cliff) at v=0 and row max (maxZ / ocean) at v=1 to match wetUv shader sampling
    this.wetTexture.flipY = false;
    this.wetTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.wetTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.wetTexture.minFilter = THREE.LinearFilter;
    this.wetTexture.magFilter = THREE.LinearFilter;
    this.beachUniforms.uWetMap.value = this.wetTexture;
    // Share EXACT SAME beach moisture, rain, cloud shadow, overcast & lightning uniforms with ALL sand buildings!
    this.mats.sandWorldUniforms = {
      uWetMap: this.beachUniforms.uWetMap,
      uBoxMin: this.beachUniforms.uBoxMin,
      uBoxSize: this.beachUniforms.uBoxSize,
      uCloudTime: this.beachUniforms.uCloudTime,
      uCloudOpacity: this.beachUniforms.uCloudOpacity,
      uSunOffset: this.beachUniforms.uSunOffset,
      uRainAmt: this.waterUniforms.uRainAmt,
      uWeatherDarken: this.waterUniforms.uWeatherDarken,
      uLightningFlash: this.waterUniforms.uLightningFlash,
      uHasWorldSand: { value: 1.0 },
      uBeamPos: this.waterUniforms.uBeamPos,
      uBeamDir: this.waterUniforms.uBeamDir,
      uBeamIntensity: this.waterUniforms.uBeamIntensity,
      uLampPos: this.waterUniforms.uLampPos,
      uLampColor: this.waterUniforms.uLampColor,
      uLampIntensity: this.waterUniforms.uLampIntensity,
      uLamp2Pos: this.waterUniforms.uLamp2Pos,
      uLamp2Color: this.waterUniforms.uLamp2Color,
      uLamp2Intensity: this.waterUniforms.uLamp2Intensity,
      uWaterLevel: { value: this.metrics.waterLevel },
    };

    this.rippleGeo.rotateX(-Math.PI / 2);
    this.puddleGeo.rotateX(-Math.PI / 2);
    this.foamCollarGeo.rotateX(-Math.PI / 2);
    this.shadowBlobGeo.rotateX(-Math.PI / 2);

    this.beachMat = new THREE.MeshStandardMaterial({
      map: this.textures.sandColor,
      normalMap: this.textures.sandNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: this.textures.sandRoughness,
      color: SEASON_PALETTES.summer.sandTint,
      vertexColors: true,
      roughness: 0.93,
      metalness: 0.0,
    });
    this.beachMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWetMap = this.beachUniforms.uWetMap;
      shader.uniforms.uBoxMin = this.beachUniforms.uBoxMin;
      shader.uniforms.uBoxSize = this.beachUniforms.uBoxSize;
      shader.uniforms.uCloudTime = this.beachUniforms.uCloudTime;
      shader.uniforms.uCloudOpacity = this.beachUniforms.uCloudOpacity;
      shader.uniforms.uSunOffset = this.beachUniforms.uSunOffset;
      shader.uniforms.uBeamPos = this.waterUniforms.uBeamPos;
      shader.uniforms.uBeamDir = this.waterUniforms.uBeamDir;
      shader.uniforms.uBeamIntensity = this.waterUniforms.uBeamIntensity;
      shader.uniforms.uLampPos = this.waterUniforms.uLampPos;
      shader.uniforms.uLampColor = this.waterUniforms.uLampColor;
      shader.uniforms.uLampIntensity = this.waterUniforms.uLampIntensity;
      shader.uniforms.uLamp2Pos = this.waterUniforms.uLamp2Pos;
      shader.uniforms.uLamp2Color = this.waterUniforms.uLamp2Color;
      shader.uniforms.uLamp2Intensity = this.waterUniforms.uLamp2Intensity;
      shader.uniforms.uRainAmt = this.waterUniforms.uRainAmt;
      shader.uniforms.uWeatherDarken = this.waterUniforms.uWeatherDarken;
      shader.uniforms.uLightningFlash = this.waterUniforms.uLightningFlash;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSandWorldPos;\nvarying vec3 vSandWorldNorm;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvSandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvSandWorldNorm = normalize(mat3(modelMatrix) * objectNormal);',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform sampler2D uWetMap;
           uniform vec2 uBoxMin;
           uniform vec2 uBoxSize;
           uniform float uCloudTime;
           uniform float uCloudOpacity;
           uniform vec2 uSunOffset;
           uniform vec3 uBeamPos;
           uniform vec3 uBeamDir;
           uniform float uBeamIntensity;
           uniform vec3 uLampPos;
           uniform vec3 uLampColor;
           uniform float uLampIntensity;
           uniform vec3 uLamp2Pos;
           uniform vec3 uLamp2Color;
           uniform float uLamp2Intensity;
           uniform float uRainAmt;
           uniform float uWeatherDarken;
           uniform float uLightningFlash;
           varying vec3 vSandWorldPos;
           varying vec3 vSandWorldNorm;`,
        )
        .replace('void main() {', 'void main() {\n  float dynWet = 0.0;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec2 wetUv = clamp((vSandWorldPos.xz - uBoxMin) / uBoxSize, 0.0, 1.0);
           dynWet = max(texture2D(uWetMap, wetUv).r, uRainAmt * 0.64);
           // Organic multi-octave wet-sand variation + smooth 3-band optical gradient:
           // saturated dark core -> medium honey-brown damp band -> whisper-soft sunlit drying edge -> bright dry gold!
           float wA = sin(vSandWorldPos.x * 0.92 + vSandWorldPos.z * 0.72) * cos(vSandWorldPos.x * 0.48 - vSandWorldPos.z * 1.10);
           float wB = sin(vSandWorldPos.x * 2.15 - vSandWorldPos.z * 1.85 + 1.3) * 0.5 + 0.5;
           float wetNoise = clamp(0.84 + 0.11 * wA + 0.09 * wB, 0.70, 1.04);
           float wEff = clamp(dynWet * wetNoise, 0.0, 1.0);
           float whisperWet = smoothstep(0.03, 0.24, wEff);
           float midWet = smoothstep(0.16, 0.54, wEff);
           float deepWet = smoothstep(0.46, 0.92, wEff);
           vec3 baseDry = diffuseColor.rgb;
           vec3 colWhisper = baseDry * vec3(0.84, 0.79, 0.71);
           vec3 colMid = baseDry * vec3(0.55, 0.50, 0.41);
           vec3 colDeep = baseDry * vec3(0.35, 0.31, 0.25);
           vec3 wetGrad = mix(baseDry, colWhisper, whisperWet);
           wetGrad = mix(wetGrad, colMid, midWet);
           wetGrad = mix(wetGrad, colDeep, deepWet);
           diffuseColor.rgb = wetGrad;
           float dampAmt = clamp(whisperWet * 0.28 + midWet * 0.44 + deepWet * 0.28, 0.0, 1.0);
           // Drifting organic cloud shadows strictly inside diorama box + storm cloud overcast darkening
           vec2 cp = (vSandWorldPos.xz + uSunOffset) * 0.13 + vec2(uCloudTime * 0.022, uCloudTime * 0.007);
           float c1 = sin(cp.x * 1.45 + sin(cp.y * 1.15) * 1.1) * 0.5 + 0.5;
           float c2 = cos(cp.x * 0.85 - cp.y * 1.75 + 1.4) * 0.5 + 0.5;
           float cloudMask = smoothstep(0.52, 0.88, c1 * c2 * 1.15) * uCloudOpacity * 0.85;
           diffuseColor.rgb *= (1.0 - cloudMask) * (1.0 - uWeatherDarken * 0.26);
           // Warm golden illumination + wet specular sheen where rotating lighthouse beam sweeps over the sand!
           vec3 sView = normalize(cameraPosition - vSandWorldPos);
           vec3 sNorm = normalize(vSandWorldNorm);
           // Subtle sunlit dry-sand quartz/mica sparkle (soft velvet matte Sandcastle look)
           vec2 qCell = floor(vSandWorldPos.xz * 28.0);
           float qHash = fract(sin(dot(qCell, vec2(127.1, 311.7))) * 43758.5453);
           float qGlint = smoothstep(0.992, 0.9995, qHash)
             * max(0.0, sin(qHash * 62.83 + sView.x * 18.0 + sView.z * 14.0))
             * (1.0 - smoothstep(0.05, 0.35, dynWet))
             * (1.0 - uWeatherDarken * 0.88)
             * (1.0 - cloudMask * 0.9);
           diffuseColor.rgb += vec3(1.0, 0.97, 0.9) * qGlint * 0.075;
           vec3 toSand = vSandWorldPos - uBeamPos;
           float sBeamDist = max(0.01, length(toSand));
           vec3 sBeamL = toSand / sBeamDist;
           float sBeamAlign = pow(max(dot(sBeamL, normalize(uBeamDir)), 0.0001), 6.2);
           float sBeamAtten = smoothstep(42.0, 2.2, sBeamDist);
           float sBeamSpec = pow(max(dot(sNorm, normalize(sView - sBeamL)), 0.0001), 18.0) * (0.25 + dynWet * 0.95);
           diffuseColor.rgb += vec3(1.0, 0.89, 0.58) * sBeamAlign * sBeamAtten * uBeamIntensity * (0.95 + sBeamSpec * 0.72);
           // Local campfire / lantern / mini-lighthouse warm pools on wet & dry sand
           if (uLampIntensity > 0.01) {
             vec3 d1 = vSandWorldPos - uLampPos;
             float dist1 = length(d1);
             float att1 = 1.0 / (1.0 + dist1 * dist1 * 0.24);
             float wetGl1 = pow(max(dot(sNorm, normalize(sView - normalize(d1 + vec3(0.0, 0.01, 0.0)))), 0.0001), 16.0) * dynWet;
             diffuseColor.rgb += uLampColor * att1 * uLampIntensity * (0.62 + wetGl1 * 0.72);
           }
           if (uLamp2Intensity > 0.01) {
             vec3 d2 = vSandWorldPos - uLamp2Pos;
             float dist2 = length(d2);
             float att2 = 1.0 / (1.0 + dist2 * dist2 * 0.24);
             float wetGl2 = pow(max(dot(sNorm, normalize(sView - normalize(d2 + vec3(0.0, 0.01, 0.0)))), 0.0001), 16.0) * dynWet;
             diffuseColor.rgb += uLamp2Color * att2 * uLamp2Intensity * (0.62 + wetGl2 * 0.72);
           }
           // Storm lightning bounce off damp sand + subtle soft grazing film sheen on saturated sand
           float wetFres = pow(max(1.0 - max(dot(sNorm, sView), 0.0), 0.0001), 3.4);
           diffuseColor.rgb += mix(vec3(0.76, 0.86, 0.94), vec3(0.95, 0.92, 0.84), 0.35) * wetFres * dampAmt * 0.065 * (1.0 - uWeatherDarken * 0.45);
           diffuseColor.rgb += vec3(0.84, 0.91, 1.0) * uLightningFlash * (0.22 + dynWet * 0.34);`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           // Natural velvet matte dry sand (~0.98) -> satin-damp (~0.56) -> calm wet film (~0.34)
           roughnessFactor = mix(roughnessFactor, 0.56, smoothstep(0.06, 0.48, dynWet) * 0.85);
           roughnessFactor = mix(roughnessFactor, 0.34, smoothstep(0.48, 0.94, dynWet) * 0.90);`,
        );
    };
    this.beachMat.customProgramCacheKey = () => 'beach-wet-cloud-v21';

    this.strataMat = new THREE.MeshStandardMaterial({
      map: this.textures.strataColor,
      normalMap: this.textures.strataNormal,
      normalScale: new THREE.Vector2(0.85, 0.85),
      color: SAND_PALETTES.tropical.strataTint,
      roughness: 0.94,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    this.waterTopMat = new THREE.MeshPhysicalMaterial({
      color: TIME_PALETTES.noon.waterColor,
      normalMap: this.textures.waterNormal,
      normalScale: new THREE.Vector2(0.085, 0.085),
      roughnessMap: this.textures.waterRoughness,
      roughness: 0.36,
      metalness: 0.02,
      clearcoat: 0.08,
      clearcoatRoughness: 0.56,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.waterTopMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.waterUniforms.uTime;
      shader.uniforms.uSunDir = this.waterUniforms.uSunDir;
      shader.uniforms.uSunColor = this.waterUniforms.uSunColor;
      shader.uniforms.uShallowColor = this.waterUniforms.uShallowColor;
      shader.uniforms.uMidColor = this.waterUniforms.uMidColor;
      shader.uniforms.uDeepColor = this.waterUniforms.uDeepColor;
      shader.uniforms.uFoamColor = this.waterUniforms.uFoamColor;
      shader.uniforms.uSkyHorizonColor = this.waterUniforms.uSkyHorizonColor;
      shader.uniforms.uSandTint = this.waterUniforms.uSandTint;
      shader.uniforms.uAmbientLight = this.waterUniforms.uAmbientLight;
      shader.uniforms.uSunIntensity = this.waterUniforms.uSunIntensity;
      shader.uniforms.uClarity = this.waterUniforms.uClarity;
      shader.uniforms.uDepthContrast = this.waterUniforms.uDepthContrast;
      shader.uniforms.uChop = this.waterUniforms.uChop;
      shader.uniforms.uFoamScale = this.waterUniforms.uFoamScale;
      shader.uniforms.uSeaLevel = this.waterUniforms.uSeaLevel;
      shader.uniforms.uWaterBaseY = this.waterUniforms.uWaterBaseY;
      shader.uniforms.uWaveRefY = this.waterUniforms.uWaveRefY;
      shader.uniforms.uShoreZ = this.waterUniforms.uShoreZ;
      shader.uniforms.uBoxMin = this.waterUniforms.uBoxMin;
      shader.uniforms.uBoxSize = this.waterUniforms.uBoxSize;
      shader.uniforms.uCloudTime = this.waterUniforms.uCloudTime;
      shader.uniforms.uCloudOpacity = this.waterUniforms.uCloudOpacity;
      shader.uniforms.uSunOffset = this.waterUniforms.uSunOffset;
      shader.uniforms.uBeamPos = this.waterUniforms.uBeamPos;
      shader.uniforms.uBeamDir = this.waterUniforms.uBeamDir;
      shader.uniforms.uBeamIntensity = this.waterUniforms.uBeamIntensity;
      shader.uniforms.uLampPos = this.waterUniforms.uLampPos;
      shader.uniforms.uLampColor = this.waterUniforms.uLampColor;
      shader.uniforms.uLampIntensity = this.waterUniforms.uLampIntensity;
      shader.uniforms.uLamp2Pos = this.waterUniforms.uLamp2Pos;
      shader.uniforms.uLamp2Color = this.waterUniforms.uLamp2Color;
      shader.uniforms.uLamp2Intensity = this.waterUniforms.uLamp2Intensity;
      shader.uniforms.uRainAmt = this.waterUniforms.uRainAmt;
      shader.uniforms.uWeatherDarken = this.waterUniforms.uWeatherDarken;
      shader.uniforms.uLightningFlash = this.waterUniforms.uLightningFlash;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aDepth;\nattribute float aCrestFoam;\nattribute vec2 aFlowVel;\nattribute float aSediment;\nuniform float uWaterBaseY;\nuniform float uWaveRefY;\nvarying vec3 vWaterWorldPos;\nvarying vec3 vWaterWorldNorm;\nvarying float vWaterDepth;\nvarying float vWaveCrest;\nvarying float vCrestFoam;\nvarying vec2 vFlowVel;\nvarying float vSediment;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvec4 _wPos = modelMatrix * vec4(transformed, 1.0);\nvWaterWorldPos = _wPos.xyz;\nvWaterWorldNorm = normalize(mat3(modelMatrix) * objectNormal);\nvWaterDepth = aDepth;\nvWaveCrest = max(0.0, _wPos.y - (uWaveRefY + 0.05));\nvCrestFoam = aCrestFoam;\nvFlowVel = aFlowVel;\nvSediment = aSediment;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           uniform vec3 uSunDir;
           uniform vec3 uSunColor;
           uniform vec3 uShallowColor;
           uniform vec3 uMidColor;
           uniform vec3 uDeepColor;
           uniform vec3 uFoamColor;
           uniform vec3 uSkyHorizonColor;
           uniform vec3 uSandTint;
           uniform float uAmbientLight;
           uniform float uSunIntensity;
           uniform float uClarity;
           uniform float uDepthContrast;
           uniform float uChop;
           uniform float uFoamScale;
           uniform float uSeaLevel;
           uniform float uShoreZ;
           uniform vec2 uBoxMin;
           uniform vec2 uBoxSize;
           uniform float uCloudTime;
           uniform float uCloudOpacity;
           uniform vec2 uSunOffset;
           uniform vec3 uBeamPos;
           uniform vec3 uBeamDir;
           uniform float uBeamIntensity;
           uniform vec3 uLampPos;
           uniform vec3 uLampColor;
           uniform float uLampIntensity;
           uniform vec3 uLamp2Pos;
           uniform vec3 uLamp2Color;
           uniform float uLamp2Intensity;
           uniform float uRainAmt;
           uniform float uWeatherDarken;
           uniform float uLightningFlash;
           varying vec3 vWaterWorldPos;
           varying vec3 vWaterWorldNorm;
           varying float vWaterDepth;
           varying float vWaveCrest;
           varying float vCrestFoam;
           varying vec2 vFlowVel;
           varying float vSediment;
           vec2 _vorHash(vec2 p) {
             p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
             return fract(sin(p) * 43758.5453);
           }
           float voronoiBubble(vec2 uv) {
             vec2 g = floor(uv);
             vec2 f = fract(uv);
             float minDist = 1.0;
             for (int j = -1; j <= 1; j++) {
               for (int i = -1; i <= 1; i++) {
                 vec2 b = vec2(float(i), float(j));
                 vec2 o = _vorHash(g + b);
                 vec2 r = b + (0.2 + 0.6 * o) - f;
                 minDist = min(minDist, dot(r, r));
               }
             }
             return smoothstep(0.18, 0.72, sqrt(minDist));
           }`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           // Smooth curved meniscus edge feathering over high-res sand & dug canals
           float _edgeCurve = (sin(vWaterWorldPos.x * 2.6 + vWaterWorldPos.z * 2.1) * 0.5
                             + cos(vWaterWorldPos.x * 4.1 - vWaterWorldPos.z * 3.3) * 0.35) * 0.011;
           float _dSmooth = vWaterDepth + _edgeCurve * smoothstep(0.0, 0.06, vWaterDepth);
           if (_dSmooth <= 0.002) discard;
           float _d = max(_dSmooth, 0.0);
           // Crystal-clear Beer-Lambert depth absorption controlled by user Clarity & Depth Contrast sliders
           float _absorbRate = mix(0.92, 2.35, clamp(uDepthContrast, 0.0, 1.0));
           float _absorb = 1.0 - exp(-_d * _absorbRate);
           vec3 _brightLift = mix(uShallowColor, vec3(0.84, 0.96, 0.95), 0.32 * uClarity * uAmbientLight);
           vec3 _softShallow = mix(uShallowColor, _brightLift, clamp(uAmbientLight + 0.18, 0.0, 1.0));
           float _sandBleed = (1.0 - smoothstep(0.0, 0.16, _d)) * 0.14 * uClarity;
           _softShallow = mix(_softShallow, uSandTint * mix(0.32, 1.0, uAmbientLight), _sandBleed);
           vec3 _colShallow = mix(_softShallow, uMidColor, smoothstep(0.08, mix(0.68, 0.38, uDepthContrast), _d));
           vec3 _colBeer = mix(_colShallow, uDeepColor, pow(clamp(_absorb, 0.0, 1.0), mix(1.25, 0.72, uDepthContrast)));
           // Suspended-sand turbidity from FluidGrid2D: churning shallow swash warms subtly toward wet sand
           float _turbidMask = clamp(vSediment * 2.1, 0.0, 0.48) * (1.0 - smoothstep(0.25, 1.35, _d));
           vec3 _turbidTint = mix(uSandTint * vec3(0.84, 0.80, 0.72), _softShallow, 0.35);
           _colBeer = mix(_colBeer, _turbidTint * mix(0.45, 1.0, uAmbientLight), _turbidMask);
           // Flow-advected dual-phase Voronoi micro-bubble cellular sea-foam
           vec2 _flowDrift = vFlowVel * 0.42 + vec2(0.12, -0.09);
           float _phA = fract(uTime * 0.34);
           float _phB = fract(uTime * 0.34 + 0.5);
           float _phMix = abs(2.0 * _phA - 1.0);
           vec2 _uvBase = vWaterWorldPos.xz * 2.9;
           float _vbA = voronoiBubble(_uvBase - _flowDrift * _phA);
           float _vbB = voronoiBubble(_uvBase * 1.12 + vec2(3.7, -2.1) - _flowDrift * _phB);
           float _vbWeb = mix(_vbA, _vbB, _phMix);
           float _fx = vWaterWorldPos.x * 3.4 - vFlowVel.x * 0.25 + uTime * 0.34;
           float _fz = vWaterWorldPos.z * 3.4 - vFlowVel.y * 0.25 - uTime * 0.29;
           float _webA = sin(_fx + sin(_fz * 0.9) * 1.35) * cos(_fz + cos(_fx * 0.85) * 1.25);
           float _webB = sin(vWaterWorldPos.x * 7.8 - uTime * 0.62 + vWaterWorldPos.z * 6.9) * cos(vWaterWorldPos.z * 8.4 + uTime * 0.54 - vWaterWorldPos.x * 5.2);
           float _bubble = fract(sin(dot(floor(vWaterWorldPos.xz * 14.0 - _flowDrift * 0.6 + vec2(uTime * 0.4, -uTime * 0.32)), vec2(127.1, 311.7))) * 43758.5453);
           float _laceField = clamp(0.36 + _vbWeb * 0.38 + _webA * 0.22 + _webB * 0.16 + (_bubble - 0.5) * 0.16, 0.0, 1.0);
           float _laceCrisp = smoothstep(0.50, 0.78, _laceField);
           float _laceEdge = smoothstep(0.34, 0.68, _laceField);
           float _fAmp = clamp(uFoamScale + uChop * 0.32 + uRainAmt * 0.16, 0.22, 1.48);
           // Tightly hugged razor-delicate waterline froth kissing sand, rocks & dug canal rims
           float _swashA = sin(uTime * 0.42 + vWaterWorldPos.x * 0.55 + _webA * 0.45) * 0.016;
           float _swashB = cos(uTime * 0.35 - vWaterWorldPos.x * 0.72 + _webB * 0.35) * 0.018;
           float _fEdge = (_d - 0.022 - _swashA) / 0.044;
           float _fRet = (_d - 0.115 - _swashB) / 0.036;
           float _fImpact = (_d - 0.22 - _swashA * 1.4) / 0.068;
           float _shoreEdgeFoam = exp(-(_fEdge * _fEdge)) * (0.58 + _fAmp * 0.32) * (0.35 + 0.65 * _laceEdge);
           float _shoreRetreatFoam = exp(-(_fRet * _fRet)) * (0.20 + _fAmp * 0.22) * _laceCrisp;
           float _shallowSurf = exp(-(_fImpact * _fImpact)) * (0.04 + _fAmp * 0.11) * _laceCrisp * smoothstep(0.15, 0.65, uChop + vCrestFoam);
           float _crestWhite = (smoothstep(0.10, 0.42, vWaveCrest) * (0.34 + uChop * 0.28) + vCrestFoam * 0.94) * (0.50 + 0.50 * _laceCrisp);
           float _whitecap = clamp(_crestWhite + _shoreEdgeFoam + _shoreRetreatFoam + _shallowSurf, 0.0, 0.96);
           // Soft drifting cloud shadows inside diorama box + overcast weather darkening
           vec2 _cp = (vWaterWorldPos.xz + uSunOffset) * 0.13 + vec2(uCloudTime * 0.022, uCloudTime * 0.007);
           float _c1 = sin(_cp.x * 1.45 + sin(_cp.y * 1.15) * 1.1) * 0.5 + 0.5;
           float _c2 = cos(_cp.x * 0.85 - _cp.y * 1.75 + 1.4) * 0.5 + 0.5;
           float _cloudMask = smoothstep(0.52, 0.88, _c1 * _c2 * 1.15) * uCloudOpacity * 0.62;
           vec3 _foamTint = mix(uFoamColor, uFoamColor * vec3(0.76, 0.82, 0.88), uWeatherDarken * 0.52);
           vec3 _crestBodyTint = mix(_colBeer, mix(uShallowColor, uMidColor, 0.28), smoothstep(0.14, 0.65, vWaveCrest) * 0.48);
           vec3 _waterCol = mix(_crestBodyTint * (1.0 - _cloudMask * 0.68) * (1.0 - uWeatherDarken * 0.28), _foamTint, _whitecap);
           diffuseColor.rgb = _waterCol;
           // Ultra-clear shallow glass transparency controlled by uClarity, thickening visibly on tall rolling wave walls!
           float _edgeFeather = smoothstep(0.001, 0.048, _d);
           float _clarityCurve = pow(smoothstep(0.004, mix(0.92, 1.55, uClarity), _d), mix(0.85, 1.85, uClarity));
           float _baseAlpha = mix(mix(0.24, 0.07, uClarity), mix(0.98, 0.84, uClarity * 0.65), _clarityCurve);
           float _crestOpaque = smoothstep(0.12, 0.55, vWaveCrest) * 0.36;
           diffuseColor.a = max(_whitecap * 0.92 * _edgeFeather, min(0.98, _baseAlpha + _crestOpaque)) * _edgeFeather;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// Calm glassy surface ripples on sunny days, rising naturally with wind, rain & storm chop
           float _rippleAmp = 0.24 + min(0.68, uChop * 0.44 + uRainAmt * 0.34);
           float _capA = sin(vWaterWorldPos.x * 0.72 + vWaterWorldPos.z * 0.49 + uTime * 0.36);
           float _capB = cos(vWaterWorldPos.x * 1.17 - vWaterWorldPos.z * 0.91 - uTime * 0.48);
           float _microA = sin(vWaterWorldPos.x * 2.5 + vWaterWorldPos.z * 1.8 + uTime * 1.25);
           float _microB = cos(vWaterWorldPos.x * 3.9 + vWaterWorldPos.z * 2.9 - uTime * 1.52);
           float _rainRing = 0.0;
           if (uRainAmt > 0.04) {
             vec2 _rg = fract(vWaterWorldPos.xz * 0.85) - 0.5;
             float _rCell = length(_rg);
             float _rSeed = sin(dot(floor(vWaterWorldPos.xz * 0.85), vec2(12.9898, 78.233))) * 43758.5453;
             float _rPhase = fract(_rSeed + uTime * 1.85);
             _rainRing = sin((_rCell - _rPhase * 0.46) * 42.0) * exp(-abs(_rCell - _rPhase * 0.46) * 14.0) * (1.0 - _rPhase) * uRainAmt * 0.095;
           }
           vec3 _geomN = normalize(vWaterWorldNorm.y >= 0.0 ? vWaterWorldNorm : -vWaterWorldNorm);
           vec3 _rippleN = vec3(
             (cos(vWaterWorldPos.x * 0.32 + uTime * 0.34) * 0.042 + sin(vWaterWorldPos.z * 0.58 - uTime * 0.39) * 0.028 + _capA * 0.018 + _capB * 0.011 + _microA * 0.007 + _microB * 0.005 + _rainRing) * _rippleAmp,
             0.0,
             (-sin(vWaterWorldPos.z * 0.38 - uTime * 0.37) * 0.045 + cos(vWaterWorldPos.x * 0.48 + uTime * 0.32) * 0.026 + _capB * 0.015 - _capA * 0.012 + _microB * 0.006 - _microA * 0.004 + _rainRing * 0.72) * _rippleAmp
           );
           vec3 wN = normalize(_geomN + _rippleN);
           float _dF = max(vWaterDepth, 0.0);
           float shoreMask = smoothstep(0.04, 0.62, _dF);
           float absorbF = 1.0 - exp(-_dF * mix(0.92, 2.35, clamp(uDepthContrast, 0.0, 1.0)));
           vec3 wV = normalize(cameraPosition - vWaterWorldPos);
           vec3 wL = normalize(uSunDir);
           vec3 wH = normalize(wV + wL);
           vec3 wR = reflect(-wV, wN);
           // Refined glassy sun/moon shimmer without noisy diagonal plastic streaks
           float glintTight = pow(max(dot(wN, wH), 0.0001), 120.0) * (0.25 + shoreMask * 0.75);
           float glintVelvet = pow(max(dot(wN, wH), 0.0001), 32.0) * shoreMask;
           float glintBroad = pow(max(dot(wN, wH), 0.0001), 12.0) * shoreMask;
           float fresnel = clamp(0.03 + 0.97 * pow(max(1.0 - max(dot(wN, wV), 0.0), 0.0001), 4.0), 0.03, 1.0) * (0.14 + shoreMask * 0.64);
           // Subsurface glowing aqua tint inside rolling wave crests & deep sunlit canals
           float backLit = pow(clamp(dot(wV, -wL + wN * 0.45), 0.0001, 1.0), 2.4);
           float crestSSS = smoothstep(0.02, 0.30, vWaveCrest) * 0.68 + vCrestFoam * 0.32;
           float sssAmt = backLit * (crestSSS + (1.0 - smoothstep(0.08, 1.3, _dF)) * 0.24) + crestSSS * 0.14;
           vec3 sssCol = mix(uShallowColor, uMidColor, 0.32) * sssAmt * 0.34 * (1.0 - uWeatherDarken * 0.45);
           float depthDarken = mix(1.02, mix(0.76, 0.48, uDepthContrast), smoothstep(0.24, 2.05, _dF));
           vec3 targetDeep = mix(uMidColor, uDeepColor, clamp(absorbF, 0.0, 1.0)) * (1.0 - uWeatherDarken * 0.32);
           vec3 skyHorizonTint = mix(uSkyHorizonColor, uSkyHorizonColor * vec3(0.62, 0.68, 0.76), uWeatherDarken);
           vec3 skyBounce = mix(uShallowColor * 0.95, skyHorizonTint, clamp(0.50 + wR.y * 0.42, 0.2, 0.95));
           // True normal-perturbed LIGHTHOUSE BEAM reflection ribbon shimmering across wave crests!
           vec3 toWater = vWaterWorldPos - uBeamPos;
           float beamDist = max(0.01, length(toWater));
           vec3 beamRay = toWater / beamDist;
           float beamCone = pow(max(dot(beamRay, normalize(uBeamDir)), 0.0001), 6.2);
           float beamAtten = smoothstep(46.0, 2.0, beamDist);
           vec3 bH = normalize(wV - beamRay);
           float beamSpec = pow(max(dot(wN, bH), 0.0001), 26.0) * 1.65 + pow(max(dot(wN, bH), 0.0001), 7.5) * 0.48;
           float beamRipple = 0.68 + 0.52 * max(dot(wN, normalize(vec3(beamRay.x, 0.55, beamRay.z))), 0.0);
           vec3 beamCol = vec3(1.0, 0.89, 0.58) * beamCone * beamAtten * uBeamIntensity * (0.45 + beamSpec * 0.95) * beamRipple;
           // Real flickering local LAMP / CAMPFIRE / MINI-LIGHTHOUSE specular reflections on water!
           vec3 lampCol = vec3(0.0);
           if (uLampIntensity > 0.01) {
             vec3 ld1 = vWaterWorldPos - uLampPos;
             float ldist1 = max(0.01, length(ld1));
             vec3 ldir1 = ld1 / ldist1;
             float latt1 = 1.0 / (1.0 + ldist1 * ldist1 * 0.14);
             vec3 lH1 = normalize(wV - ldir1);
             float lSpec1 = pow(max(dot(wN, lH1), 0.0001), 24.0) * 1.55 + pow(max(dot(wN, lH1), 0.0001), 6.0) * 0.3;
             lampCol += uLampColor * latt1 * uLampIntensity * (0.2 + lSpec1);
           }
           if (uLamp2Intensity > 0.01) {
             vec3 ld2 = vWaterWorldPos - uLamp2Pos;
             float ldist2 = max(0.01, length(ld2));
             vec3 ldir2 = ld2 / ldist2;
             float latt2 = 1.0 / (1.0 + ldist2 * ldist2 * 0.14);
             vec3 lH2 = normalize(wV - ldir2);
             float lSpec2 = pow(max(dot(wN, lH2), 0.0001), 24.0) * 1.55 + pow(max(dot(wN, lH2), 0.0001), 6.0) * 0.3;
             lampCol += uLamp2Color * latt2 * uLamp2Intensity * (0.2 + lSpec2);
           }
           float crestFoam = smoothstep(0.10, 0.32, vWaveCrest) * (0.18 + uChop * 0.24) + vCrestFoam * 0.52;
           vec3 warmSun = mix(uSunColor, vec3(1.0, 0.97, 0.91), 0.45) * (1.0 - uWeatherDarken * 0.62);
           vec3 stormFlash = vec3(0.82, 0.90, 1.0) * uLightningFlash * (0.35 + fresnel * 0.85);
           // Night bioluminescence glowing on breaking foam, swirling eddies & fast currents (reuses cross-faded _vbWeb — zero popping & zero extra Voronoi cost!)
           float _nightBio = 1.0 - smoothstep(0.0, 0.38, uSunIntensity);
           vec3 _bioGlow = vec3(0.0);
           if (_nightBio > 0.01) {
             float _flowSpd = length(vFlowVel);
             float _bioMask = clamp(crestFoam * 1.15 + vCrestFoam * 0.85 + smoothstep(0.28, 1.45, _flowSpd) * 0.58 * (0.35 + 0.65 * _vbWeb), 0.0, 1.0);
             _bioGlow = vec3(0.06, 0.82, 1.0) * _bioMask * _nightBio * (0.55 + 0.78 * _vbWeb) * 1.18;
           }
           // Keep shallow water crystal-clear by gating deep-reflection mix by water depth
           float _deepMix = smoothstep(0.12, 1.05, _dF) * (0.34 * absorbF + fresnel * 0.28) + fresnel * 0.12;
           outgoingLight = mix(outgoingLight * depthDarken, mix(targetDeep, skyBounce, fresnel * 0.50), clamp(_deepMix, 0.0, 0.86))
             + sssCol
             + vec3(0.96, 0.99, 1.0) * crestFoam * (0.26 * (0.35 + 0.65 * uAmbientLight))
             + warmSun * (glintTight * 0.24 + glintVelvet * (0.09 + uChop * 0.04) + glintBroad * 0.03)
             + beamCol
             + lampCol
             + stormFlash
             + _bioGlow;
           #include <opaque_fragment>`,
        );
    };
    this.waterTopMat.customProgramCacheKey = () => 'water-unified-fluid-v32';

    this.waterGlassMat = new THREE.MeshPhysicalMaterial({
      color: TIME_PALETTES.noon.waterColor,
      normalMap: this.textures.waterNormal,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.38,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.waterGlassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.waterUniforms.uTime;
      shader.uniforms.uChop = this.waterUniforms.uChop;
      shader.uniforms.uShallowColor = this.waterUniforms.uShallowColor;
      shader.uniforms.uMidColor = this.waterUniforms.uMidColor;
      shader.uniforms.uDeepColor = this.waterUniforms.uDeepColor;
      shader.uniforms.uFoamColor = this.waterUniforms.uFoamColor;
      shader.uniforms.uAmbientLight = this.waterUniforms.uAmbientLight;
      shader.uniforms.uSunIntensity = this.waterUniforms.uSunIntensity;
      shader.uniforms.uClarity = this.waterUniforms.uClarity;
      shader.uniforms.uDepthContrast = this.waterUniforms.uDepthContrast;
      shader.uniforms.uSunDir = this.waterUniforms.uSunDir;
      shader.uniforms.uSunColor = this.waterUniforms.uSunColor;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aWallDepth;\nattribute float aColSpan;\nvarying float vWallDepth;\nvarying float vColSpan;\nvarying vec3 vWallWorldPos;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvWallDepth = aWallDepth;\nvColSpan = aColSpan;\nvWallWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float uTime;\nuniform float uChop;\nuniform vec3 uShallowColor;\nuniform vec3 uMidColor;\nuniform vec3 uDeepColor;\nuniform vec3 uFoamColor;\nuniform float uAmbientLight;\nuniform float uSunIntensity;\nuniform float uClarity;\nuniform float uDepthContrast;\nuniform vec3 uSunDir;\nuniform vec3 uSunColor;\nvarying float vWallDepth;\nvarying float vColSpan;\nvarying vec3 vWallWorldPos;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           // Cleanly discard dry-land strips so ocean side walls never z-fight or show dark clipped edges!
           if (vColSpan <= 0.025) discard;
           float _wd = clamp(vWallDepth, 0.0, 1.0);
           vec3 _topCol = mix(uShallowColor, uMidColor, smoothstep(0.0, mix(0.62, 0.34, uDepthContrast), _wd));
           vec3 _colBase = mix(_topCol, uDeepColor, pow(_wd, mix(1.22, 0.78, uDepthContrast)));
           // Soft volumetric underwater light shafts (god-rays) slanting downward from the sea surface
           float _rayCoord = vWallWorldPos.x * 0.72 + vWallWorldPos.z * 0.48 - _wd * 2.15;
           float _shaftA = pow(max(0.0, sin(_rayCoord * 2.5 + uTime * 0.85)), 5.0);
           float _shaftB = pow(max(0.0, sin(_rayCoord * 4.1 - uTime * 1.15 + 1.4)), 6.0);
           float _shaftFade = (1.0 - smoothstep(0.0, 0.92, _wd)) * (0.28 + 0.72 * smoothstep(0.0, 0.14, _wd));
           vec3 _rayCol = mix(uShallowColor, vec3(0.84, 1.0, 0.99), 0.48 * uAmbientLight);
           _colBase += _rayCol * (_shaftA * 0.28 + _shaftB * 0.17) * _shaftFade * (0.28 + 0.72 * uAmbientLight);
           // Subtle shimmering underwater caustic bounce near seabed
           float _caustic = pow(max(0.0, sin(vWallWorldPos.x * 4.1 + uTime * 1.8) * cos(vWallWorldPos.z * 3.7 - uTime * 1.4)), 3.0);
           _colBase += uShallowColor * _caustic * smoothstep(0.42, 0.98, _wd) * (0.22 * (0.30 + 0.70 * uAmbientLight));
           // Crisp thin bright meniscus rim right along the top aquarium waterline
           float _meniscus = 1.0 - smoothstep(0.0, 0.056, _wd);
           vec3 _rimTint = mix(uShallowColor * 1.15, uFoamColor, 0.65 * (0.35 + 0.65 * uAmbientLight));
           _colBase = mix(_colBase, _rimTint, _meniscus * (0.48 + min(0.28, uChop * 0.20)));
           diffuseColor.rgb = _colBase;
           float _glassMinA = mix(0.48, 0.26, uClarity);
           float _glassMaxA = mix(0.92, 0.74, uClarity * 0.7);
           diffuseColor.a = clamp(mix(_glassMinA, _glassMaxA, pow(_wd, 0.88)) * smoothstep(0.025, 0.14, vColSpan) + _meniscus * 0.18, 0.0, 0.92);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `// Backlit translucent water volume floor so side cutaway walls stay vivid from EVERY sun angle (never black!)
           float _wdO = clamp(vWallDepth, 0.0, 1.0);
           vec3 _volBlue = mix(mix(uShallowColor, uMidColor, smoothstep(0.0, mix(0.62, 0.34, uDepthContrast), _wdO)), uDeepColor, pow(_wdO, mix(1.22, 0.78, uDepthContrast)));
           float _sunBoost = (0.72 + 0.26 * uAmbientLight) + 0.20 * uAmbientLight * max(0.0, dot(normalize(uSunDir), vec3(0.0, 0.85, 0.52)));
           float _menO = 1.0 - smoothstep(0.0, 0.056, _wdO);
           vec3 _litVol = _volBlue * _sunBoost + uShallowColor * (1.0 - _wdO) * (0.18 * (0.35 + 0.65 * uAmbientLight)) + uFoamColor * _menO * (0.28 * (0.32 + 0.68 * uAmbientLight));
           // Subtle cyan-blue bioluminescence shimmering along cutaway aquarium glass rim at night
           float _glassBio = 1.0 - smoothstep(0.0, 0.38, uSunIntensity);
           float _bioPulse = 0.55 + 0.45 * sin(vWallWorldPos.x * 1.4 + vWallWorldPos.z * 1.2 + uTime * 2.1);
           vec3 _glassBioCol = vec3(0.06, 0.80, 1.0) * (_menO * 0.95 + (1.0 - _wdO) * 0.16) * _glassBio * _bioPulse * (0.55 + min(0.85, uChop * 0.55));
           outgoingLight = mix(outgoingLight, _litVol, 0.72) + _glassBioCol;
           #include <opaque_fragment>`,
        );
    };
    this.waterGlassMat.customProgramCacheKey = () => 'water-glass-depth-v8';
    this.foamMat = new THREE.MeshBasicMaterial({
      color: 0xf4f9fb,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.foamBackMat = new THREE.MeshBasicMaterial({
      color: 0xe6f3f8,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    this.causticsMat = new THREE.MeshBasicMaterial({
      color: 0xccf8ff,
      map: this.textures.causticsMap,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    // Depth-masked caustics: smoothly vanishes on dry sand & during tsunami drawback!
    this.causticsMat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aCausticDepth;\nvarying float vCausticDepth;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCausticDepth = aCausticDepth;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vCausticDepth;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _cd = clamp(vCausticDepth, 0.0, 4.0);
           if (_cd <= 0.05) discard;
           float _fadeIn = smoothstep(0.05, 0.42, _cd);
           float _fadeDeep = 1.0 - smoothstep(1.85, 3.6, _cd) * 0.55;
           diffuseColor.a *= _fadeIn * _fadeDeep;`,
        );
    };
    this.causticsMat.customProgramCacheKey = () => 'caustics-depth-mask-v1';

    this.dioramaRoot = new THREE.Group();
    this.scene.add(this.dioramaRoot);
    this.worldRoot = new THREE.Group();
    this.dioramaRoot.add(this.worldRoot);

    this.voxelGroup = new THREE.Group();
    this.dioramaRoot.add(this.voxelGroup);
    if (this.mats.sandCastle.map) {
      this.mats.sandCastle.map.wrapS = THREE.RepeatWrapping;
      this.mats.sandCastle.map.wrapT = THREE.RepeatWrapping;
    }
    this.voxelSandMat = createTriplanarVoxelSandMaterial(
      this.beachMat,
      this.mats.sandWorldUniforms,
      this.textures.sandColor,
      this.textures.sandNormal,
      this.textures.sandRoughness,
    );
    this.voxelPreviewMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.6, 16, 12),
      new THREE.MeshBasicMaterial({
        color: 0x1b82d1,
        transparent: true,
        opacity: 0.28,
        wireframe: true,
        depthWrite: false,
      }),
    );
    this.voxelPreviewMesh.visible = false;
    this.scene.add(this.voxelPreviewMesh);
    const boxEdgesGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.voxelBoxPreviewMesh = new THREE.LineSegments(
      boxEdgesGeo,
      new THREE.LineBasicMaterial({
        color: 0x1b82d1,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      }),
    );
    this.voxelBoxPreviewMesh.visible = false;
    this.scene.add(this.voxelBoxPreviewMesh);
    const previewLineMat = () => new THREE.LineBasicMaterial({
      color: 0x1b82d1,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.voxelCylPreviewMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.92, 1.04, 1.0, 14)),
      previewLineMat(),
    );
    this.voxelCylPreviewMesh.visible = false;
    this.scene.add(this.voxelCylPreviewMesh);
    this.voxelConePreviewMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.ConeGeometry(1.0, 1.0, 4)),
      previewLineMat(),
    );
    this.voxelConePreviewMesh.rotation.y = Math.PI / 4;
    this.voxelConePreviewMesh.visible = false;
    this.scene.add(this.voxelConePreviewMesh);

    // Translucent 3D Ghost Mesh preview before committing voxel stamps & castle builds
    this.ghostPreviewMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
      roughness: 0.3,
      metalness: 0.0,
    });
    this.ghostPreviewGroup = new THREE.Group();
    this.ghostPreviewGroup.renderOrder = 25;
    this.ghostPreviewGroup.visible = false;

    this.ghostBoxMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), this.ghostPreviewMat);
    this.ghostBoxMesh.visible = false;
    this.ghostPreviewGroup.add(this.ghostBoxMesh);

    this.ghostCylMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 1.0, 20), this.ghostPreviewMat);
    this.ghostCylMesh.visible = false;
    this.ghostPreviewGroup.add(this.ghostCylMesh);

    this.ghostConeMesh = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.0, 18), this.ghostPreviewMat);
    this.ghostConeMesh.visible = false;
    this.ghostPreviewGroup.add(this.ghostConeMesh);

    this.ghostDomeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.0, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      this.ghostPreviewMat,
    );
    this.ghostDomeMesh.visible = false;
    this.ghostPreviewGroup.add(this.ghostDomeMesh);

    this.ghostGateGroup = new THREE.Group();
    const pillarGeo = new THREE.BoxGeometry(0.32, 1.0, 0.92);
    const lintelGeo = new THREE.BoxGeometry(1.0, 0.34, 0.86);
    const leftPillar = new THREE.Mesh(pillarGeo, this.ghostPreviewMat);
    leftPillar.position.set(-0.34, 0.5, 0);
    const rightPillar = new THREE.Mesh(pillarGeo, this.ghostPreviewMat);
    rightPillar.position.set(0.34, 0.5, 0);
    const lintel = new THREE.Mesh(lintelGeo, this.ghostPreviewMat);
    lintel.position.set(0, 0.83, 0);
    this.ghostGateGroup.add(leftPillar, rightPillar, lintel);
    this.ghostGateGroup.visible = false;
    this.ghostPreviewGroup.add(this.ghostGateGroup);
    this.scene.add(this.ghostPreviewGroup);

    this.registerSharedResources();

    this.tileOutlinesGroup = new THREE.Group();
    this.scene.add(this.tileOutlinesGroup);

    this.previewGroup = new THREE.Group();
    this.previewRing = new THREE.Mesh(
      new THREE.RingGeometry(0.68, 0.9, 28),
      new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    this.previewRing.rotation.x = -Math.PI / 2;
    this.previewGroup.add(this.previewRing);
    this.previewArrow = new THREE.Mesh(
      createBeveledCone(0.18, 0.42, 4),
      new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      }),
    );
    this.previewArrow.rotation.x = Math.PI / 2;
    this.previewArrow.position.set(0, 0.08, 1.05);
    this.previewArrow.visible = false;
    this.previewGroup.add(this.previewArrow);
    this.previewGroup.visible = false;
    this.scene.add(this.previewGroup);

    this.buildSkyCloudsAndBirds();
    this.buildLighting();
    this.buildSeasonalParticles();
    this.buildDioramaWorld();
    this.scene.add(this.explorer.group);

    // Custom 4-character natural beach cast placed flush on dry shore sand
    const gz = this.metrics.shoreZ - 0.9;
    this.girlChar = createNaturalCharacter(
      { skin: 0xf6c7a6, hair: 0x6a3b28, shirt: 0xe8655c, pantsOrSkirt: 0x2f9e98, shoes: 0xf6f4f0, shorts: 0x1f2a44, belt: 0x6e4024, accent: 0xe4564f },
      true,
    );
    const gx = 2.6;
    this.girlChar.root.position.set(gx, this.effectiveGroundY(gx, gz) - 0.01, gz);
    this.girlChar.root.rotation.y = Math.PI * 0.15;
    this.scene.add(this.girlChar.root);

    this.girlChar2 = createNaturalCharacter(
      { skin: 0xf6c9a8, hair: 0x6e3f2a, shirt: 0xf8f5f0, pantsOrSkirt: 0xf27f68, shoes: 0xc79a64, shorts: 0x1f2a44, belt: 0x6e4024, accent: 0xef6f5f },
      true,
      { heartPrint: 0xef6f62, pleatedSkirt: true, sandals: true },
    );
    const g2x = -2.6;
    this.girlChar2.root.position.set(g2x, this.effectiveGroundY(g2x, gz) - 0.01, gz);
    this.girlChar2.root.rotation.y = -Math.PI * 0.15;
    this.scene.add(this.girlChar2.root);

    // Male character (Pria) & Friend (Sahabat) so the entire beach cast feels lively
    this.boyChar = createNaturalPreset('boyA');
    const bx = 0.85;
    const bz = this.metrics.shoreZ - 1.55;
    this.boyChar.root.position.set(bx, this.effectiveGroundY(bx, bz) - 0.01, bz);
    this.boyChar.root.rotation.y = -Math.PI * 0.08;
    this.scene.add(this.boyChar.root);

    this.friendChar = createNaturalPreset('boyB');
    const fx = -1.1;
    const fz = this.metrics.shoreZ - 1.45;
    this.friendChar.root.position.set(fx, this.effectiveGroundY(fx, fz) - 0.01, fz);
    this.friendChar.root.rotation.y = Math.PI * 0.1;
    this.scene.add(this.friendChar.root);

    // Attach icon interaction bubbles to each NPC rig (NO duplicate surfboards — NPCs share the real beach surfboard prop!)
    const castPairs: Array<[NaturalPresetId, NaturalCharacterRig | null]> = [
      ['girlA', this.girlChar],
      ['girlB', this.girlChar2],
      ['boyA', this.boyChar],
      ['boyB', this.friendChar],
    ];
    for (const [id, rig] of castPairs) {
      if (!rig) continue;
      // Floating subtle icon speech bubble sprite above character head
      const spMat = new THREE.SpriteMaterial({
        transparent: true,
        depthWrite: false,
        opacity: 0.94,
      });
      const sp = new THREE.Sprite(spMat);
      sp.position.set(0, 1.48, 0);
      sp.scale.set(0.42, 0.42, 1);
      sp.visible = false;
      sp.renderOrder = 25;
      rig.root.add(sp);
      this.npcBubbles.set(id, sp);
    }
    applyMicroDetail(this.scene);

    this.applyCameraBounds(true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private buildSkyCloudsAndBirds(): void {
    const skyGeo = new THREE.SphereGeometry(115, 28, 18);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: this.currentSkyTop.clone() },
        horizonColor: { value: this.currentSkyHorizon.clone() },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.18, 0.26, h);
          vec3 col = mix(horizonColor, topColor, t);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Removed studioPlane white outer circular disc artifact beneath seabed!

    // Stars
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.42;
      const r = 82 + Math.random() * 14;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 8;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsMat = new THREE.PointsMaterial({
      color: 0xfff8e6,
      size: 0.48,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.starsPoints = new THREE.Points(starGeo, this.starsMat);
    this.scene.add(this.starsPoints);

    // Drifting puffy sky clouds (cloud shadows are rendered STRICTLY clipped inside diorama shaders!)
    const cloudConfigs: Array<[number, number, number, number, number]> = [
      [-18, 15.5, -24, 1.35, 0.55],
      [14, 17.5, -28, 1.55, 0.42],
      [22, 13.8, -10, 1.05, 0.68],
      [-26, 14.5, -6, 1.15, 0.5],
      [0, 19.0, -34, 1.8, 0.36],
    ];
    cloudConfigs.forEach(([x, y, z, s, spd]) => {
      const c = createCloudMesh(this.mats, s);
      c.position.set(x, y, z);
      this.scene.add(c);
      this.clouds.push({ mesh: c, speed: spd, baseX: x });
    });

    // Wind-slanted 3D rain streaks for 'rain' & 'storm' weather modes
    const rainCount = 340;
    this.rainPositions = new Float32Array(rainCount * 6);
    this.rainSeeds = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      this.rainSeeds[i * 3] = (Math.random() - 0.5) * 34;
      this.rainSeeds[i * 3 + 1] = Math.random() * 19;
      this.rainSeeds[i * 3 + 2] = (Math.random() - 0.5) * 30;
    }
    this.rainGeo = new THREE.BufferGeometry();
    this.rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xd4e8fa,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.rainLines = new THREE.LineSegments(this.rainGeo, this.rainMat);
    this.rainLines.visible = false;
    this.rainLines.frustumCulled = false;
    this.scene.add(this.rainLines);

    // Visible horizontal wind streak lines / blowing sand wisps
    const windCount = 96;
    this.windPositions = new Float32Array(windCount * 6);
    this.windSeeds = new Float32Array(windCount * 3);
    for (let i = 0; i < windCount; i++) {
      this.windSeeds[i * 3] = (Math.random() - 0.5) * 32;
      this.windSeeds[i * 3 + 1] = 0.35 + Math.random() * 8.5;
      this.windSeeds[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    this.windGeo = new THREE.BufferGeometry();
    this.windGeo.setAttribute('position', new THREE.BufferAttribute(this.windPositions, 3));
    this.windMat = new THREE.LineBasicMaterial({
      color: 0xe8eff5,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.windLines = new THREE.LineSegments(this.windGeo, this.windMat);
    this.windLines.visible = false;
    this.windLines.frustumCulled = false;
    this.scene.add(this.windLines);

    // Flock of circling seagulls with articulated flapping wings
    for (let i = 0; i < 5; i++) {
      const gull = createSeagullMesh(this.mats);
      this.scene.add(gull.group);
      this.seagulls.push({
        group: gull.group,
        wingL: gull.wingL,
        wingR: gull.wingR,
        angle: (i / 5) * Math.PI * 2,
        radius: 8.5 + (i % 3) * 3.8,
        speed: 0.34 + (i % 2) * 0.08,
        altitude: 8.8 + (i % 3) * 1.6,
        flapPhase: i * 1.4,
      });
    }
  }

  private buildLighting(): void {
    const p = TIME_PALETTES.noon;
    this.sunLight = new THREE.DirectionalLight(p.sunColor, p.sunIntensity);
    this.sunLight.position.set(...p.sunPos);
    this.sunLight.castShadow = !this.isSoftwareGl && this.graphics.shadowQuality !== 'off';
    const shRes = this.graphics.shadowQuality === 'medium' ? 1024 : 2048;
    this.sunLight.shadow.mapSize.width = shRes;
    this.sunLight.shadow.mapSize.height = shRes;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 85;
    const d = 17;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.sunLight.shadow.radius = this.graphics.shadowQuality === 'medium' ? 2.8 : 3.6;
    this.sunLight.target.position.set(0, 0, 0);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(p.hemiSky, p.hemiGround, p.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(p.rimColor, p.rimIntensity);
    this.rimLight.position.set(-16, 12, -20);
    this.scene.add(this.rimLight);

    // Layered camera-facing Sun / Moon disc & feathered atmospheric corona (replaces harsh solid spheres!)
    this.sunGlowMat = new THREE.SpriteMaterial({
      map: this.textures.sunCoronaMap,
      color: 0xffd58a,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.sunGlowMesh = new THREE.Sprite(this.sunGlowMat);
    this.sunGlowMesh.scale.set(28, 28, 1);
    this.scene.add(this.sunGlowMesh);

    this.sunDiscMat = new THREE.SpriteMaterial({
      map: this.textures.sunCoreMap,
      color: 0xfff8e0,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      fog: false,
    });
    this.sunDiscMesh = new THREE.Sprite(this.sunDiscMat);
    this.sunDiscMesh.scale.set(12.5, 12.5, 1);
    this.scene.add(this.sunDiscMesh);
  }

  private buildSeasonalParticles(): void {
    const count = 170;
    const positions = new Float32Array(count * 3);
    this.seasonalVelocities = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 34;
      positions[i * 3 + 1] = Math.random() * 14 + 0.6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 28;
      this.seasonalVelocities[i * 3] = 0.35 + Math.random() * 0.55;
      this.seasonalVelocities[i * 3 + 1] = -(0.45 + Math.random() * 0.85);
      this.seasonalVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.32;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.seasonalMat = new THREE.PointsMaterial({
      color: SEASON_PALETTES.summer.particleColor,
      map: this.textures.softParticleMap,
      size: 0.36,
      transparent: true,
      alphaTest: 0.01,
      opacity: 0.72,
      depthWrite: false,
    });
    this.seasonalPoints = new THREE.Points(geo, this.seasonalMat);
    this.scene.add(this.seasonalPoints);
    this.buildAmbientMotes();
  }

  private buildAmbientMotes(): void {
    // Dedicated additive glowing motes: fireflies (night/dusk) & golden sunlit pollen motes (morning/sunset/spring/autumn)
    const count = 44;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    this.ambientMoteData = [];
    const m = this.metrics;
    for (let i = 0; i < count; i++) {
      const role: 0 | 1 = i < 24 ? 0 : 1;
      const x = (Math.random() - 0.5) * Math.max(14, m.width * 0.9);
      const z = m.minZ + 1.1 + Math.random() * Math.max(5.5, m.shoreZ - m.minZ - 0.9);
      const y = 0.6 + Math.random() * 2.8;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      colors[i * 3] = 0;
      colors[i * 3 + 1] = 0;
      colors[i * 3 + 2] = 0;
      this.ambientMoteData.push({
        role,
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 0.28,
        vz: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.1,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.ambientMoteMat = new THREE.PointsMaterial({
      size: 0.32,
      map: this.textures.warmGlowMap,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.ambientMotes = new THREE.Points(geo, this.ambientMoteMat);
    this.ambientMotes.renderOrder = 8;
    this.dioramaRoot.add(this.ambientMotes);
  }

  private resetFootprints(): void {
    for (let i = 0; i < this.footprints.length; i++) {
      this.footprints[i].active = false;
      this.footprints[i].mesh.visible = false;
      this.footprints[i].age = 0;
    }
  }

  private wetnessAt(wx: number, wz: number): number {
    const m = this.metrics;
    const ws = this.wetSize;
    const ix = THREE.MathUtils.clamp(Math.round(((wx + m.halfW) / m.width) * (ws - 1)), 0, ws - 1);
    const iz = THREE.MathUtils.clamp(Math.round(((wz - m.minZ) / m.depth) * (ws - 1)), 0, ws - 1);
    return this.wetBuffer[iz * ws + ix] || 0;
  }

  private stampSandFootprint(x: number, z: number, yaw: number): void {
    const m = this.metrics;
    if (Math.abs(x) > m.halfW - 0.3 || z < m.minZ + 0.3 || z > m.maxZ - 0.3) return;
    const gy = this.effectiveGroundY(x, z);
    const wy = this.waterHeightAt(x, z, this.elapsed);
    if (wy > gy + 0.04) return;
    const sideOffset = this.footprintSide * 0.11;
    this.footprintSide *= -1;
    const fx = x + Math.cos(yaw) * sideOffset;
    const fz = z - Math.sin(yaw) * sideOffset;
    const fgy = this.effectiveGroundY(fx, fz);
    if (this.waterHeightAt(fx, fz, this.elapsed) > fgy + 0.04) return;

    const eps = 0.2;
    const hx = this.effectiveGroundY(fx + eps, fz) - this.effectiveGroundY(fx - eps, fz);
    const hz = this.effectiveGroundY(fx, fz + eps) - this.effectiveGroundY(fx, fz - eps);
    this.fpNormal.set(-hx, eps * 2, -hz).normalize();

    const maxFootprints = 56;
    let fp: SandFootprint | undefined;
    for (let i = 0; i < this.footprints.length; i++) {
      if (!this.footprints[i].active) {
        fp = this.footprints[i];
        break;
      }
    }
    if (!fp) {
      if (this.footprints.length < maxFootprints) {
        const mat = new THREE.MeshBasicMaterial({
          color: 0x6b5842,
          alphaMap: this.textures.shadowBlobAlpha,
          transparent: true,
          opacity: 0.24,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -2,
          polygonOffsetUnits: -2,
        });
        const mesh = new THREE.Mesh(this.footprintGeo, mat);
        mesh.renderOrder = 2;
        this.dioramaRoot.add(mesh);
        fp = { mesh, mat, x: fx, z: fz, age: 0, maxAge: 14, active: true };
        this.footprints.push(fp);
      } else {
        fp = this.footprints[0];
        let oldestAge = fp.age;
        for (let i = 1; i < this.footprints.length; i++) {
          if (this.footprints[i].age > oldestAge) {
            oldestAge = this.footprints[i].age;
            fp = this.footprints[i];
          }
        }
      }
    }
    const isWet = this.wetnessAt(fx, fz) > 0.35;
    fp.x = fx;
    fp.z = fz;
    fp.age = 0;
    fp.maxAge = isWet ? 8.5 : 14.5;
    fp.active = true;
    fp.mat.color.setHex(SAND_PALETTES[this.sandPalette].particleHex).multiplyScalar(isWet ? 0.44 : 0.62);
    fp.mat.opacity = isWet ? 0.30 : 0.22;
    fp.mesh.position.set(fx, fgy + 0.024, fz);
    // Exact quaternion slope alignment: align local +Z plane normal to terrain normal, then spin yaw around normal
    this.fpQuat.setFromUnitVectors(this.fpUp, this.fpNormal);
    this.fpYawQuat.setFromAxisAngle(this.fpUp, -yaw);
    fp.mesh.quaternion.copy(this.fpQuat).multiply(this.fpYawQuat);
    fp.mesh.visible = true;
  }

  // Dynamic beach sand erosion heightfield (positive = meters carved down from baseline)
  private sandErosionAt(wx: number, wz: number): number {
    const m = this.metrics;
    const u = THREE.MathUtils.clamp((wx + m.halfW) / m.width, 0, 1) * (EROSION_GRID_SIZE - 1);
    const v = THREE.MathUtils.clamp((wz - m.minZ) / m.depth, 0, 1) * (EROSION_GRID_SIZE - 1);
    const x0 = Math.floor(u);
    const z0 = Math.floor(v);
    const x1 = Math.min(EROSION_GRID_SIZE - 1, x0 + 1);
    const z1 = Math.min(EROSION_GRID_SIZE - 1, z0 + 1);
    const fu = u - x0;
    const fv = v - z0;
    const a = this.sandErosion[z0 * EROSION_GRID_SIZE + x0];
    const b = this.sandErosion[z0 * EROSION_GRID_SIZE + x1];
    const c = this.sandErosion[z1 * EROSION_GRID_SIZE + x0];
    const d = this.sandErosion[z1 * EROSION_GRID_SIZE + x1];
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, fu), THREE.MathUtils.lerp(c, d, fu), fv);
  }

  private terrainOffsetAt(wx: number, wz: number): number {
    const m = this.metrics;
    const u = THREE.MathUtils.clamp((wx + m.halfW) / m.width, 0, 1) * (EROSION_GRID_SIZE - 1);
    const v = THREE.MathUtils.clamp((wz - m.minZ) / m.depth, 0, 1) * (EROSION_GRID_SIZE - 1);
    const x0 = Math.floor(u);
    const z0 = Math.floor(v);
    const x1 = Math.min(EROSION_GRID_SIZE - 1, x0 + 1);
    const z1 = Math.min(EROSION_GRID_SIZE - 1, z0 + 1);
    const fu = u - x0;
    const fv = v - z0;
    const a = this.terrainOffset[z0 * EROSION_GRID_SIZE + x0];
    const b = this.terrainOffset[z0 * EROSION_GRID_SIZE + x1];
    const c = this.terrainOffset[z1 * EROSION_GRID_SIZE + x0];
    const d = this.terrainOffset[z1 * EROSION_GRID_SIZE + x1];
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, fu), THREE.MathUtils.lerp(c, d, fu), fv);
  }

  private sculptTerrainCircle(wx: number, wz: number, radius: number, deltaY: number): void {
    const m = this.metrics;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = (wx - radius - minX) / m.width;
    const u1 = (wx + radius - minX) / m.width;
    const v0 = (wz - radius - minZ) / m.depth;
    const v1 = (wz + radius - minZ) / m.depth;
    const ix0 = Math.max(0, Math.floor(u0 * (EROSION_GRID_SIZE - 1)));
    const ix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(u1 * (EROSION_GRID_SIZE - 1)));
    const iz0 = Math.max(0, Math.floor(v0 * (EROSION_GRID_SIZE - 1)));
    const iz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(v1 * (EROSION_GRID_SIZE - 1)));
    const r2 = radius * radius;
    const outerR = radius * 1.48;
    const outerR2 = outerR * outerR;
    const oix0 = Math.max(0, Math.floor(((wx - outerR - minX) / m.width) * (EROSION_GRID_SIZE - 1)));
    const oix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(((wx + outerR - minX) / m.width) * (EROSION_GRID_SIZE - 1)));
    const oiz0 = Math.max(0, Math.floor(((wz - outerR - minZ) / m.depth) * (EROSION_GRID_SIZE - 1)));
    const oiz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(((wz + outerR - minZ) / m.depth) * (EROSION_GRID_SIZE - 1)));
    let changed = false;
    let displaced = 0;

    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const f = 1 - d2 / r2;
        const idx = row + ix;
        const prev = this.terrainOffset[idx];
        const next = THREE.MathUtils.clamp(prev + deltaY * f * f, -2.55, 2.35);
        if (Math.abs(next - prev) > 0.0005) {
          this.terrainOffset[idx] = next;
          if (next < prev) displaced += prev - next;
          changed = true;
        }
      }
    }

    // Mass-conserving sand physics: digging pushes a soft lip/berm around the rim!
    if (deltaY < 0 && displaced > 0.002) {
      let rimWeight = 0;
      for (let iz = oiz0; iz <= oiz1; iz++) {
        const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
        const dz = pz - wz;
        for (let ix = oix0; ix <= oix1; ix++) {
          const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
          const dx = px - wx;
          const d2 = dx * dx + dz * dz;
          if (d2 < r2 * 0.72 || d2 >= outerR2) continue;
          const t = (Math.sqrt(d2) - radius * 0.85) / (outerR - radius * 0.85);
          rimWeight += Math.sin(THREE.MathUtils.clamp(t, 0, 1) * Math.PI);
        }
      }
      if (rimWeight > 0.01) {
        const depositPerWeight = (displaced * 0.34) / rimWeight;
        for (let iz = oiz0; iz <= oiz1; iz++) {
          const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
          const dz = pz - wz;
          const row = iz * EROSION_GRID_SIZE;
          for (let ix = oix0; ix <= oix1; ix++) {
            const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
            const dx = px - wx;
            const d2 = dx * dx + dz * dz;
            if (d2 < r2 * 0.72 || d2 >= outerR2) continue;
            const t = (Math.sqrt(d2) - radius * 0.85) / (outerR - radius * 0.85);
            const w = Math.sin(THREE.MathUtils.clamp(t, 0, 1) * Math.PI);
            if (w <= 0.01) continue;
            const idx = row + ix;
            this.terrainOffset[idx] = THREE.MathUtils.clamp(
              this.terrainOffset[idx] + depositPerWeight * w,
              -2.55,
              2.35,
            );
          }
        }
      }
    }

    if (changed) {
      this.sandErosionDirty = true;
      this.sandPhysicsActive = Math.max(this.sandPhysicsActive, 2.8);
      this.supportCheckDirty = true;
      if (this.voxelSand?.isFullTerrain()) {
        this.voxelSand.applyFloorDeltaCircle(wx, wz, radius, deltaY, { depositBerm: deltaY < 0 });
      }

      // Sculpting sand physically buries (when raised) or uncovers (when dug) nearby objects & beach trash!
      if (Math.abs(deltaY) > 0.002) {
        const affectR = radius * 1.12;
        for (const fp of this.freeProps) {
          if (fp.isAirborne || fp.suspended || fp.kind === 'bird' || fp.kind === 'pelican' || fp.kind === 'butterfly') continue;
          const d = Math.hypot(fp.x - wx, fp.z - wz);
          if (d < affectR) {
            const w = 1 - d / affectR;
            fp.burial = THREE.MathUtils.clamp(fp.burial + deltaY * 1.45 * w, 0, 1);
          }
        }
        for (const cell of this.grid) {
          if (cell.kind === 'empty' || cell.isAirborne || cell.suspended) continue;
          const cx = cell.x + cell.permPushX;
          const cz = cell.z + cell.permPushZ;
          const d = Math.hypot(cx - wx, cz - wz);
          if (d < affectR) {
            const w = 1 - d / affectR;
            cell.burial = THREE.MathUtils.clamp((cell.burial ?? 0) + deltaY * 1.35 * w, 0, 1);
          }
        }
        for (const tr of this.beachTrash) {
          const d = Math.hypot(tr.x - wx, tr.z - wz);
          if (d < affectR) {
            const w = 1 - d / affectR;
            tr.burial = THREE.MathUtils.clamp(tr.burial + deltaY * 1.8 * w, 0, 1);
          }
        }
      }
    }
  }

  private sculptFlattenOrSmooth(
    wx: number,
    wz: number,
    radius: number,
    mode: 'flatten' | 'smooth',
    targetY: number,
    strength: number,
  ): void {
    const m = this.metrics;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = (wx - radius - minX) / m.width;
    const u1 = (wx + radius - minX) / m.width;
    const v0 = (wz - radius - minZ) / m.depth;
    const v1 = (wz + radius - minZ) / m.depth;
    const ix0 = Math.max(0, Math.floor(u0 * (EROSION_GRID_SIZE - 1)));
    const ix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(u1 * (EROSION_GRID_SIZE - 1)));
    const iz0 = Math.max(0, Math.floor(v0 * (EROSION_GRID_SIZE - 1)));
    const iz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(v1 * (EROSION_GRID_SIZE - 1)));
    const r2 = radius * radius;
    let copy: Float32Array | null = null;
    if (mode === 'smooth') {
      if (!this.terrainSmoothScratch || this.terrainSmoothScratch.length !== this.terrainOffset.length) {
        this.terrainSmoothScratch = new Float32Array(this.terrainOffset.length);
      }
      this.terrainSmoothScratch.set(this.terrainOffset);
      copy = this.terrainSmoothScratch;
    }
    const smoothStep = Math.max(1, Math.round(EROSION_GRID_SIZE / 48));
    let changed = false;

    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const f = Math.pow(1 - d2 / r2, 1.4) * Math.min(0.85, Math.max(0.08, strength * 0.42));
        const idx = row + ix;
        if (mode === 'flatten') {
          const base = groundHeightAt(px, pz, m, this.landscape) - this.sandErosionAt(px, pz);
          const curY = base + this.terrainOffset[idx];
          const desiredOff = THREE.MathUtils.clamp(targetY - base, -2.55, 2.35);
          const next = THREE.MathUtils.lerp(this.terrainOffset[idx], desiredOff, f);
          if (Math.abs(next - this.terrainOffset[idx]) > 0.0005 && Math.abs(targetY - curY) > 0.001) {
            this.terrainOffset[idx] = next;
            changed = true;
          }
        } else if (copy) {
          let sum = copy[idx];
          let cnt = 1;
          if (ix >= smoothStep) { sum += copy[idx - smoothStep]; cnt++; }
          if (ix < EROSION_GRID_SIZE - smoothStep) { sum += copy[idx + smoothStep]; cnt++; }
          if (iz >= smoothStep) { sum += copy[idx - smoothStep * EROSION_GRID_SIZE]; cnt++; }
          if (iz < EROSION_GRID_SIZE - smoothStep) { sum += copy[idx + smoothStep * EROSION_GRID_SIZE]; cnt++; }
          if (ix > 0) { sum += copy[idx - 1]; cnt++; }
          if (ix < EROSION_GRID_SIZE - 1) { sum += copy[idx + 1]; cnt++; }
          if (iz > 0) { sum += copy[idx - EROSION_GRID_SIZE]; cnt++; }
          if (iz < EROSION_GRID_SIZE - 1) { sum += copy[idx + EROSION_GRID_SIZE]; cnt++; }
          const next = THREE.MathUtils.clamp(THREE.MathUtils.lerp(copy[idx], sum / cnt, f * 1.4), -2.55, 2.35);
          if (Math.abs(next - copy[idx]) > 0.0005) {
            this.terrainOffset[idx] = next;
            changed = true;
          }
        }
      }
    }
    if (changed) {
      this.sandErosionDirty = true;
      this.sandPhysicsActive = Math.max(this.sandPhysicsActive, 1.8);
      this.supportCheckDirty = true;
    }
  }

  private isSculptTool(tool: InteractionTool): tool is 'dig' | 'raise' | 'flatten' | 'smooth' {
    return tool === 'dig' || tool === 'raise' || tool === 'flatten' || tool === 'smooth';
  }

  private captureHistoryState() {
    return {
      terrain: new Float32Array(this.terrainOffset),
      coins: this.coins,
      cells: this.grid.map((c) => ({
        id: c.id,
        kind: c.kind,
        hp: c.hp,
        maxHp: c.maxHp,
        stackLevel: c.stackLevel,
        collapsed: c.collapsed,
        erosion: c.erosion,
      })),
      freeProps: this.freeProps.map((fp) => ({
        kind: fp.kind,
        x: fp.x,
        z: fp.z,
        rotY: fp.rotY,
        scale: fp.scale,
      })),
      ...(this.voxelSand?.hasAnyEdits()
        ? { voxelSand: this.voxelSand.serializeSparse(32000) }
        : {}),
      ...(this.fineCastleStamps.size > 0
        ? { fineCastles: this.serializeFineCastleRecipes() }
        : {}),
      ...(this.deletedWorldObstacles.size > 0
        ? { deletedWorldObstacles: Array.from(this.deletedWorldObstacles) }
        : {}),
    };
  }

  private pushUndoState(): void {
    this.undoStack.push(this.captureHistoryState());
    if (this.undoStack.length > 24) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  private applyHistoryState(st: {
    terrain: Float32Array;
    coins: number;
    cells: Array<{
      id: string;
      kind: BuildableKind | 'empty';
      hp: number;
      maxHp: number;
      stackLevel: number;
      collapsed: boolean;
      erosion: number;
    }>;
    freeProps: Array<{ kind: BuildableKind; x: number; z: number; rotY: number; scale: number }>;
    voxelSand?: VoxelSandSparseData;
    fineCastles?: FineCastleRecipe[];
    deletedWorldObstacles?: string[];
  }): void {
    const nextDeleted = new Set(st.deletedWorldObstacles ?? []);
    let deletedChanged = nextDeleted.size !== this.deletedWorldObstacles.size;
    if (!deletedChanged) {
      for (const id of nextDeleted) {
        if (!this.deletedWorldObstacles.has(id)) {
          deletedChanged = true;
          break;
        }
      }
    }
    this.deletedWorldObstacles = nextDeleted;
    if (st.terrain.length === this.terrainOffset.length) {
      this.terrainOffset.set(st.terrain);
    }
    if (this.mode === 'defense') {
      this.coins = st.coins;
    }
    if (deletedChanged) {
      this.buildDioramaWorld();
    }
    this.sandErosionDirty = true;
    this.updateBeachGeometryFromErosion();

    for (const snap of st.cells) {
      const c = this.grid.find((g) => g.id === snap.id);
      if (!c) continue;
      c.kind = snap.kind;
      c.hp = snap.hp;
      c.maxHp = snap.maxHp;
      c.stackLevel = snap.stackLevel;
      c.collapsed = snap.collapsed;
      c.erosion = snap.erosion;
      c.wetness = 0;
      c.wetHeight = 0;
      c.waterStain = 0;
      c.tiltAngle = 0;
      c.tiltVel = 0;
      c.fallProgress = snap.collapsed ? 1 : 0;
      c.hitShake = 0;
    }
    this.clearFreeProps();
    for (const fp of st.freeProps) {
      this.spawnFreeProp(fp.kind, fp.x, fp.z, fp.rotY, fp.scale, false);
    }
    if (this.voxelSand) {
      this.clearVoxelChunkMeshes();
      if (st.voxelSand && this.voxelSand.loadSparse(st.voxelSand)) {
        this.rebuildAllVoxelChunks();
      } else {
        this.voxelSand.reset();
        if (this.voxelSand.isFullTerrain()) {
          this.rebuildAllVoxelChunks();
        }
      }
      this.updateBeachGeometryFromErosion();
    }
    if (st.fineCastles && st.fineCastles.length > 0) {
      this.loadFineCastleRecipes(st.fineCastles);
    } else {
      this.clearFineCastleStamps();
    }
    this.refreshAllCellVisuals();
    this.persistAutoSave();
    this.emitHud();
  }

  private propSoundMaterial(kind: BuildableKind): 'sand' | 'wood' | 'stone' | 'water' {
    if (
      kind === 'boat' ||
      kind === 'fishing_boat' ||
      kind === 'pier_deck' ||
      kind === 'boardwalk' ||
      kind === 'wood_wall' ||
      kind === 'wood_cabin' ||
      kind === 'lifeguard_tower' ||
      kind === 'dock_bollard' ||
      kind === 'beach_chair' ||
      kind === 'surfboard' ||
      kind === 'crates_barrels' ||
      kind === 'lifebuoy' ||
      kind === 'driftwood' ||
      kind === 'umbrella' ||
      kind === 'beach_towel'
    ) {
      return 'wood';
    }
    if (
      kind === 'rockprop' ||
      kind === 'reef_rock' ||
      kind === 'boulder_cluster' ||
      kind === 'mossy_arch' ||
      kind === 'brick_wall' ||
      kind === 'brick_house' ||
      kind === 'stone_wall' ||
      kind === 'stone_chapel' ||
      kind === 'ruin_column' ||
      kind === 'stepping_path' ||
      kind === 'mini_lighthouse' ||
      kind === 'breakwater' ||
      kind === 'shell' ||
      kind === 'starfish'
    ) {
      return 'stone';
    }
    if (kind === 'coral' || kind === 'kelp_cluster' || kind === 'fish_prop' || kind === 'bird') {
      return 'water';
    }
    return 'sand';
  }

  private effectiveGroundY(wx: number, wz: number): number {
    const m = this.metrics;
    let y: number;
    if (this.voxelSand?.isFullTerrain()) {
      y = Math.max(m.floorY + 0.3, Math.min(4.5, this.voxelSand.sampleSurfaceY(wx, wz)));
    } else {
      const base = groundHeightAt(wx, wz, m, this.landscape);
      const off = this.terrainOffsetAt(wx, wz);
      const e = this.sandErosionAt(wx, wz);
      y = Math.max(m.floorY + 0.3, Math.min(4.2, base + off - e));
    }
    if (this.fineCastleStamps.size > 0) {
      this.fineCastleStamps.forEach(({ stamp }) => {
        if (!stamp.intersectsXZ(wx, wz, 0)) return;
        const top = stamp.sampleTopSurfaceY(wx, wz);
        if (top !== null && top > y) y = Math.min(6.5, top);
      });
    }
    return y;
  }

  // Check how shielded a world sand coordinate is by solid structures lying immediately seaward (+Z)
  private getSandShieldFactor(px: number, pz: number): number {
    let shield = 1.0;
    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.collapsed) continue;
      if (cell.kind !== 'breakwater' && cell.kind !== 'wall' && cell.kind !== 'tower' && cell.kind !== 'rockprop') {
        continue;
      }
      const dz = cell.z - pz; // positive means obstacle sits seaward (+Z) of sand point
      if (dz > 0.15 && dz < 3.4 && Math.abs(px - cell.x) < 1.25) {
        const strength = cell.kind === 'breakwater' ? 0.78 : cell.kind === 'wall' ? 0.56 : 0.48;
        const distFall = 1 - (dz - 0.15) / 3.25;
        shield = Math.min(shield, 1 - strength * distFall);
      }
    }
    for (const obs of this.worldObstacles) {
      if (!obs.solid || obs.kind === 'keep') continue;
      const dz = obs.z - pz;
      if (dz > 0.1 && dz < obs.radius + 2.6 && Math.abs(px - obs.x) < obs.radius + 0.55) {
        const distFall = 1 - dz / (obs.radius + 2.6);
        shield = Math.min(shield, 1 - 0.62 * distFall);
      }
    }
    return Math.max(0.18, shield);
  }

  private erodeSandCircle(wx: number, wz: number, radius: number, depth: number): void {
    if (!this.erosionEnabled) return;
    const m = this.metrics;
    // Keep back bluff behind keep intact; concentrate carving on beach & active shore!
    if (wz < m.keepZ + 0.25) return;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = (wx - radius - minX) / m.width;
    const u1 = (wx + radius - minX) / m.width;
    const v0 = (wz - radius - minZ) / m.depth;
    const v1 = (wz + radius - minZ) / m.depth;
    const ix0 = Math.max(0, Math.floor(u0 * (EROSION_GRID_SIZE - 1)));
    const ix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(u1 * (EROSION_GRID_SIZE - 1)));
    const iz0 = Math.max(0, Math.floor(v0 * (EROSION_GRID_SIZE - 1)));
    const iz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(v1 * (EROSION_GRID_SIZE - 1)));
    const r2 = radius * radius;
    // Geography law: wind-driven longshore sediment drift direction & intensity
    const driftStrength = Math.min(1, Math.abs(this.windVecX) * 1.45);
    const driftStep = this.windVecX >= 0 ? 1 : -1;
    let changed = false;

    // Compute coastal shelter once per erosion circle instead of re-scanning all grid & obstacles per pixel
    const shield = this.getSandShieldFactor(wx, wz);
    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      if (pz < m.keepZ + 0.25) continue;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      // Deeper active swash/shore forms wave-cut berm scarps more deeply than upper terrace
      const zoneMaxCarve = pz > m.shoreZ - 1.6 ? 0.72 : pz > m.shoreZ - 4.0 ? 0.48 : 0.34;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const f = 1 - d2 / r2;
        const idx = row + ix;
        const prev = this.sandErosion[idx];
        const next = Math.min(zoneMaxCarve, prev + depth * f * f * shield);
        if (next > prev + 0.0005) {
          const moved = next - prev;
          this.sandErosion[idx] = next;
          // Mass-conserving coastal sediment budget scaled by physical grid resolution:
          // 1) Offshore submerged sandbar (cross-shore undertow transport)
          const gStep = Math.max(1, Math.round(EROSION_GRID_SIZE / 48));
          const off1 = 2 * gStep;
          const off2 = 3 * gStep;
          if (iz < EROSION_GRID_SIZE - off1 - 1) {
            const barIdx1 = (iz + off1) * EROSION_GRID_SIZE + ix;
            this.terrainOffset[barIdx1] = THREE.MathUtils.clamp(
              this.terrainOffset[barIdx1] + moved * 0.38,
              -2.55,
              2.35,
            );
            if (iz < EROSION_GRID_SIZE - off2 - 1) {
              const barIdx2 = (iz + off2) * EROSION_GRID_SIZE + ix;
              this.terrainOffset[barIdx2] = THREE.MathUtils.clamp(
                this.terrainOffset[barIdx2] + moved * 0.22,
                -2.55,
                2.35,
              );
            }
          }
          // 2) Longshore drift along wind/current axis (real geography tombolo/spit effect!)
          const lx = ix + driftStep * gStep;
          if (lx >= 1 && lx < EROSION_GRID_SIZE - 1 && iz < EROSION_GRID_SIZE - gStep - 1) {
            const longIdx = (iz + gStep) * EROSION_GRID_SIZE + lx;
            const driftShare = moved * (0.14 + 0.18 * driftStrength);
            this.terrainOffset[longIdx] = THREE.MathUtils.clamp(
              this.terrainOffset[longIdx] + driftShare,
              -2.55,
              2.35,
            );
          }
          changed = true;
        }
      }
    }
    if (changed) {
      this.sandErosionDirty = true;
      this.sandPhysicsActive = Math.max(this.sandPhysicsActive, 2.2);
      this.supportCheckDirty = true;
      if (this.voxelSand?.isFullTerrain()) {
        this.voxelSand.applyFloorDeltaCircle(wx, wz, radius, -Math.min(0.18, depth * 0.9), {
          shieldAt: (px, pz) => this.getSandShieldFactor(px, pz),
          offshoreShare: 0.42,
          longshoreDriftX: THREE.MathUtils.clamp(this.windVecX * 1.15, -1, 1),
          protectMinZ: m.keepZ + 0.25,
        });
      }
    }
  }

  // Physical granular sand angle-of-repose law (Coulomb friction & capillary cohesion):
  // - Dry beach quartz sand: tan(32°) ≈ 0.625 * cellStep
  // - Damp/wet coastal sand (capillary water bridges): tan(48°) ≈ 1.11 * cellStep
  // - Submerged seabed sand (buoyancy reduces normal force): tan(19°) ≈ 0.344 * cellStep
  private relaxSandAngleOfRepose(_maxDiff = 0.22, rate = 0.26): void {
    if (!this.erosionEnabled) return;
    const N = EROSION_GRID_SIZE;
    const m = this.metrics;
    const total = N * N;
    const h = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      h[i] = this.terrainOffset[i] - this.sandErosion[i];
    }
    const deltaBuf = new Float32Array(total);
    let changed = false;
    const offsets = [-1, 1, -N, N];
    const cellX = m.width / (N - 1);
    const cellZ = m.depth / (N - 1);
    const stepLens = [cellX, cellX, cellZ, cellZ];
    const ws = this.wetSize;
    const waterBase = m.waterLevel + this.seaLevelOffset;

    for (let iz = 1; iz < N - 1; iz++) {
      const pz = m.minZ + (iz / (N - 1)) * m.depth;
      const wv = Math.min(ws - 1, Math.max(0, Math.round((iz / (N - 1)) * (ws - 1))));
      const row = iz * N;
      for (let ix = 1; ix < N - 1; ix++) {
        const wx = -m.halfW + (ix / (N - 1)) * m.width;
        const wu = Math.min(ws - 1, Math.max(0, Math.round((ix / (N - 1)) * (ws - 1))));
        const wet = this.wetBuffer[wv * ws + wu] || 0;
        const idx = row + ix;
        const worldY = groundHeightAt(wx, pz, m, this.landscape) + h[idx];
        const isSubmerged = worldY < waterBase - 0.04;

        // Real tangent angles of repose scaled by physical grid spacing
        const tanRepose = isSubmerged
          ? 0.344 // ~19° submerged sand
          : THREE.MathUtils.lerp(0.625, 1.11, THREE.MathUtils.clamp(wet, 0, 1)); // ~32° dry -> ~48° damp
        const effRate = isSubmerged
          ? rate * 1.65
          : rate * THREE.MathUtils.lerp(1.15, 0.72, THREE.MathUtils.clamp(wet, 0, 1));

        const cur = h[idx];
        for (let k = 0; k < 4; k++) {
          const nbIdx = idx + offsets[k];
          const maxStepDiff = tanRepose * stepLens[k];
          const diff = cur - h[nbIdx];
          if (diff > maxStepDiff) {
            const transfer = (diff - maxStepDiff) * effRate * 0.14;
            deltaBuf[idx] -= transfer;
            deltaBuf[nbIdx] += transfer;
          }
        }
      }
    }

    for (let i = 0; i < total; i++) {
      const d = deltaBuf[i];
      if (Math.abs(d) > 0.0004) {
        this.terrainOffset[i] = THREE.MathUtils.clamp(this.terrainOffset[i] + d, -2.55, 2.35);
        changed = true;
      }
    }
    if (changed) {
      this.sandErosionDirty = true;
      this.supportCheckDirty = true;
    }
  }

  private rebuildGridIndex(): void {
    this.gridById.clear();
    this.gridByCoord.clear();
    for (let i = 0; i < this.grid.length; i++) {
      const c = this.grid[i];
      this.gridById.set(c.id, c);
      this.gridByCoord.set(`${c.gx}_${c.gz}`, c);
    }
  }

  private getTargetPixelRatio(): number {
    if (this.isSoftwareGl) return 1;
    const maxDpr = this.graphics.preset === 'low' ? 1.0 : this.graphics.preset === 'balanced' ? 1.5 : 2.0;
    const base = Math.min(window.devicePixelRatio || 1, maxDpr);
    return Math.max(this.graphics.preset === 'low' ? 0.85 : 1.0, Math.round(base * this.adaptiveDprScale * 100) / 100);
  }

  private getParticleCap(kind: 'splash' | 'burst'): number {
    const d = this.graphics.particleDensity;
    if (kind === 'splash') return d === 'low' ? 75 : d === 'medium' ? 120 : 165;
    return d === 'low' ? 44 : d === 'medium' ? 68 : 90;
  }

  private getSandErosionPercent(): number {
    if (!this.sandErosionPctDirty) return this.cachedSandErosionPct;
    if (this.voxelSand?.isFullTerrain()) {
      this.cachedSandErosionPct = Math.min(100, Math.round(this.voxelSand.estimateErosionRatio() * 100));
      this.sandErosionPctDirty = false;
      return this.cachedSandErosionPct;
    }
    let sum = 0;
    let count = 0;
    for (let i = 0; i < this.sandErosion.length; i++) {
      if (this.sandErosion[i] > 0.01) {
        sum += this.sandErosion[i];
        count++;
      }
    }
    this.cachedSandErosionPct = count === 0 ? 0 : Math.min(100, Math.round((sum / Math.max(18, count * 0.48)) * 100));
    this.sandErosionPctDirty = false;
    return this.cachedSandErosionPct;
  }

  // Real structural support & collapse-propagation physics:
  // 1) When sand beneath a building is dug/eroded deeply or undercut steeply, it loses footing and collapses!
  // 2) When a castle_bridge or high stacked structure loses adjacent supporting piers/walls, it immediately slumps/topples!
  private enforceStructuralSupport(): void {
    const m = this.metrics;
    const byCoord = new Map<string, GridCellState>();
    for (const c of this.grid) byCoord.set(`${c.gx}_${c.gz}`, c);

    const hasSolidNeighbor = (gx: number, gz: number): boolean => {
      const dirs: Array<[number, number]> = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ];
      for (const [dx, dz] of dirs) {
        const nb = byCoord.get(`${gx + dx}_${gz + dz}`);
        if (
          nb &&
          nb.kind !== 'empty' &&
          !nb.collapsed &&
          nb.fallProgress < 0.35 &&
          (nb.kind === 'wall' ||
            nb.kind === 'tower' ||
            nb.kind === 'castle_gate' ||
            nb.kind === 'castle_fort' ||
            nb.kind === 'breakwater' ||
            nb.kind === 'pier_deck')
        ) {
          return true;
        }
      }
      return false;
    };

    const collapsedNeighbors = new Set<string>();
    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.collapsed || cell.fallProgress > 0.01) continue;
      if (cell.kind === 'fish_prop' || cell.kind === 'bird' || cell.kind === 'boat' || cell.kind === 'fishing_boat' || cell.kind === 'coral') {
        continue;
      }

      const base = groundHeightAt(cell.x, cell.z, m, this.landscape);
      const curY = this.effectiveGroundY(cell.x, cell.z);
      const undercut = base - curY; // positive when sand was dug/eroded down under this structure

      // Check surrounding footing slope (4 corner samples around the structure base)
      const r = cell.kind === 'castle_fort' ? 1.05 : 0.72;
      const yN = this.effectiveGroundY(cell.x, cell.z - r);
      const yS = this.effectiveGroundY(cell.x, cell.z + r);
      const yE = this.effectiveGroundY(cell.x + r, cell.z);
      const yW = this.effectiveGroundY(cell.x - r, cell.z);
      const slopeSpan = Math.max(yN, yS, yE, yW) - Math.min(yN, yS, yE, yW);

      const isBridge = cell.kind === 'castle_bridge';
      const isHeavySand =
        cell.kind === 'wall' ||
        cell.kind === 'tower' ||
        cell.kind === 'castle_gate' ||
        cell.kind === 'castle_fort' ||
        isBridge;

      // Case A: Deeply undercut foundation or steep sand collapse right under the asset
      const undercutLimit = isHeavySand ? 0.56 : 0.72;
      const slopeLimit = isHeavySand ? 0.68 : 0.92;
      const lostBridgeSupport = isBridge && !hasSolidNeighbor(cell.gx, cell.gz) && undercut > 0.14;

      if (lostBridgeSupport || undercut > undercutLimit || slopeSpan > slopeLimit) {
        // Trigger realistic topple/slump immediately with physical rubble chunks!
        cell.erosion = Math.max(cell.erosion, 0.92);
        cell.fallProgress = Math.max(cell.fallProgress, 0.08);
        cell.collapseStyle = slopeSpan > slopeLimit ? 'topple' : 'slump';
        cell.collapseDirX = yE < yW ? 1.0 : yW < yE ? -1.0 : cell.collapseDirX;
        cell.hitShake = 1.0;
        const sandCol = SAND_PALETTES[this.sandPalette].particleHex;
        this.spawnSandClumps(cell.x, curY + 0.48, cell.z, 7, 3.0);
        this.spawnBurst(cell.x, curY + 0.42, cell.z, sandCol, 10);
        this.audio.playSandCollapse(cell.collapseStyle === 'topple');
        this.getNeighborIds(cell).forEach((id) => collapsedNeighbors.add(id));
      } else if (isHeavySand && (undercut > 0.28 || slopeSpan > 0.42)) {
        // Partial localized instability: structure visibly cracks/leans slightly when sand shifts under one side
        cell.erosion = Math.max(cell.erosion, Math.min(0.75, (undercut - 0.15) * 0.95));
        cell.hitShake = Math.max(cell.hitShake, 0.45);
        // If stacked high (Lv.2-3), upper tier shears off first when support weakens!
        if (cell.stackLevel > 1 && undercut > 0.42) {
          cell.stackLevel -= 1;
          cell.maxHp = getMaxHpForKind(cell.kind, this.tools.shovel, cell.stackLevel);
          cell.hp = Math.min(cell.hp, cell.maxHp);
          this.spawnSandClumps(cell.x, curY + 1.35, cell.z, 8, 3.4);
          this.audio.playSandCollapse(true);
          collapsedNeighbors.add(cell.id);
        }
      }
    }

    // Subtle wetness & erosion sharing across fused neighbor buildings so joined walls look unified!
    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.collapsed) continue;
      if (cell.mask === 0) continue;
      const nbs: GridCellState[] = [];
      const dirs: Array<[number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      for (const [dx, dz] of dirs) {
        const nb = byCoord.get(`${cell.gx + dx}_${cell.gz + dz}`);
        if (nb && nb.kind !== 'empty' && !nb.collapsed && nb.mask !== 0) nbs.push(nb);
      }
      if (nbs.length > 0) {
        let sumW = cell.wetness;
        let sumE = cell.erosion;
        for (const nb of nbs) {
          sumW += nb.wetness;
          sumE += nb.erosion;
        }
        const avgW = sumW / (nbs.length + 1);
        const avgE = sumE / (nbs.length + 1);
        cell.wetness = THREE.MathUtils.lerp(cell.wetness, avgW, 0.22);
        if (avgE > cell.erosion) {
          cell.erosion = THREE.MathUtils.lerp(cell.erosion, avgE, 0.08);
        }
      }
    }

    if (collapsedNeighbors.size > 0) {
      this.refreshCellsVisual(Array.from(collapsedNeighbors));
    }
  }

  private updateBeachGeometryFromErosion(): void {
    if (!this.beachGeo) return;
    this.sandErosionPctDirty = true;
    const m = this.metrics;
    const pos = this.beachGeo.attributes.position as THREE.BufferAttribute;
    const col = this.beachGeo.attributes.color as THREE.BufferAttribute;
    const useFullVoxel = Boolean(this.voxelSand?.isFullTerrain());
    if (!useFullVoxel) {
      if (!this.beachBaseYCache || this.beachBaseYCache.length !== pos.count) {
        this.beachBaseYCache = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) {
          this.beachBaseYCache[i] = groundHeightAt(pos.getX(i), pos.getZ(i), m, this.landscape);
        }
      }
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const baseY = this.beachBaseYCache[i];
        const off = this.terrainOffsetAt(x, z);
        const er = this.sandErosionAt(x, z);
        const y = Math.max(m.floorY + 0.3, Math.min(4.2, baseY + off - er));
        pos.setY(i, y);

        // Richer underwater depth darkening + gentle natural damp subsoil inside wave-carved troughs
        const deep = 1 - THREE.MathUtils.smoothstep(y, -2.05, m.waterLevel - 0.05);
        const erodeDark = Math.min(1, er / 0.45) * 0.16;
        const r = THREE.MathUtils.lerp(1.0, 0.34, deep) * (1 - erodeDark * 0.90);
        const g = THREE.MathUtils.lerp(1.0, 0.56, deep) * (1 - erodeDark * 0.95);
        const b = THREE.MathUtils.lerp(1.0, 0.72, deep) * (1 - erodeDark * 1.0);
        col.setXYZ(i, r, g, b);
      }
      pos.needsUpdate = true;
      col.needsUpdate = true;
      this.beachGeo.computeVertexNormals();
    }

    // Refresh cached seabed heights under waterTopGeo vertices so the render loop avoids recalculating noise every frame
    if (this.waterTopGeo && this.waterTopBasePos) {
      const wCount = this.waterTopGeo.attributes.position.count;
      if (!this.oceanGroundYCache || this.oceanGroundYCache.length !== wCount) {
        this.oceanGroundYCache = new Float32Array(wCount);
      }
      for (let i = 0; i < wCount; i++) {
        this.oceanGroundYCache[i] = this.effectiveGroundY(
          this.waterTopBasePos[i * 3],
          this.waterTopBasePos[i * 3 + 2],
        );
      }
      this.fluidObstacleDirty = true;
    }

    // Keep all 4 earth cutaway strata walls 100% locked to the active terrain perimeter (full-voxel SDF or legacy beachGeo)
    for (const sw of this.strataWalls) {
      const wPos = sw.geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sw.pts.length; i++) {
        const vIdx = sw.beachVertIndices ? sw.beachVertIndices[i] : -1;
        const topY = !useFullVoxel && vIdx >= 0
          ? pos.getY(vIdx)
          : this.effectiveGroundY(sw.pts[i][0], sw.pts[i][1]);
        wPos.setY(i * 2, topY);
      }
      wPos.needsUpdate = true;
      sw.geo.computeVertexNormals();
    }

    // Keep underwater caustics overlay hugging the eroded/sculpted seabed across entire diorama footprint
    if (this.causticsGeo) {
      const cauPos = this.causticsGeo.attributes.position as THREE.BufferAttribute;
      const cauDepth = this.causticsGeo.attributes.aCausticDepth as THREE.BufferAttribute | undefined;
      for (let i = 0; i < cauPos.count; i++) {
        const cx = cauPos.getX(i);
        const cz = cauPos.getZ(i) + this.causticsCenterZ;
        const gy = this.effectiveGroundY(cx, cz);
        const wy = this.calmWaterHeightAt(cx, cz, this.elapsed);
        const d = Math.max(0, wy - gy);
        cauPos.setY(i, gy + 0.048);
        if (cauDepth) cauDepth.setX(i, d);
      }
      cauPos.needsUpdate = true;
      if (cauDepth) cauDepth.needsUpdate = true;
      this.causticsGeo.computeVertexNormals();
    }

    // Keep grid tile outlines, wild grass, underwater kelp & shoreline pebbles hugging eroded sand (O(1) lookup!)
    this.tileMeshes.forEach((mesh, id) => {
      const cell = this.gridById.get(id);
      if (cell) {
        mesh.position.y = this.effectiveGroundY(cell.x, cell.z) + 0.035;
      }
    });
    for (let i = 0; i < this.grassData.length; i++) {
      const g = this.grassData[i];
      g.y = this.effectiveGroundY(g.x, g.z) - 0.06;
    }
    for (let i = 0; i < this.seaweedData.length; i++) {
      const sw = this.seaweedData[i];
      sw.y = this.effectiveGroundY(sw.x, sw.z) - 0.05;
    }
    if (this.pebInstanced && this.pebData.length > 0) {
      const eps = 0.22;
      for (let i = 0; i < this.pebData.length; i++) {
        const pd = this.pebData[i];
        const py = this.effectiveGroundY(pd.x, pd.z);
        const hx = this.effectiveGroundY(pd.x + eps, pd.z) - this.effectiveGroundY(pd.x - eps, pd.z);
        const hz = this.effectiveGroundY(pd.x, pd.z + eps) - this.effectiveGroundY(pd.x, pd.z - eps);
        const slopeMag = Math.hypot(hx, hz) / (eps * 2);
        const overHollow = Boolean(this.voxelSand?.isOverhangAt(pd.x, pd.z));
        // Hide pebbles on steep sculpted walls, mushroom sides, or hollow cave shelves
        if (slopeMag > 0.72 || overHollow) {
          _dummy.position.set(pd.x, py - 2.0, pd.z);
          _dummy.scale.set(0.0001, 0.0001, 0.0001);
          _dummy.updateMatrix();
          this.pebInstanced.setMatrixAt(i, _dummy.matrix);
          continue;
        }
        const slopeX = THREE.MathUtils.clamp(Math.atan2(hz, eps * 2), -0.38, 0.38);
        const slopeZ = THREE.MathUtils.clamp(-Math.atan2(hx, eps * 2), -0.38, 0.38);
        _dummy.position.set(pd.x, py + 0.015, pd.z);
        _dummy.rotation.set(pd.rotX + slopeX * 0.72, pd.rotY, pd.rotZ + slopeZ * 0.72);
        _dummy.scale.set(pd.scale * pd.elongX, pd.scale * pd.flatY, pd.scale);
        _dummy.updateMatrix();
        this.pebInstanced.setMatrixAt(i, _dummy.matrix);
      }
      this.pebInstanced.instanceMatrix.needsUpdate = true;
    }

    this.causticsDirty = true;
    this.sandErosionDirty = false;
  }

  private applyMeltAttachments(
    attachments: MeltAttachment[] | undefined,
    erosion: number,
    meltMode: boolean,
    dirX = 0,
    dirZ = 1,
  ): void {
    if (!attachments) return;
    const meltAmt = meltMode ? Math.min(1.45, Math.max(0, erosion)) : 0;
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const ix = dirX / dLen;
    const iz = dirZ / dLen;
    for (let ai = 0; ai < attachments.length; ai++) {
      const att = attachments[ai];
      if (att.obj.userData.baseX === undefined) att.obj.userData.baseX = att.obj.position.x;
      if (att.obj.userData.baseZ === undefined) att.obj.userData.baseZ = att.obj.position.z;
      if (att.obj.userData.baseRotX === undefined) att.obj.userData.baseRotX = att.obj.rotation.x;
      if (att.obj.userData.baseRotZ === undefined) att.obj.userData.baseRotZ = att.obj.rotation.z;
      if (meltAmt <= 0.001) {
        att.obj.visible = true;
        att.obj.position.x = att.obj.userData.baseX as number;
        att.obj.position.y = att.baseY;
        att.obj.position.z = att.obj.userData.baseZ as number;
        att.obj.rotation.x = att.obj.userData.baseRotX as number;
        att.obj.rotation.z = att.obj.userData.baseRotZ as number;
        continue;
      }
      const bx = att.obj.userData.baseX as number;
      const bz = att.obj.userData.baseZ as number;
      const hNorm = THREE.MathUtils.clamp(att.baseY / Math.max(att.maxLocalY, 0.5), 0, 1);
      const rLen = Math.hypot(bx, bz) || 1;
      const faceDot = (bx / rLen) * ix + (bz / rLen) * iz;
      const faceHit = THREE.MathUtils.smoothstep(faceDot, -0.35, 0.9);
      // Matches wet-sand-melt-v15 vertex shader closely so roofs/merlons/bars sag toward the hit face!
      const avgMeltFactor = meltAmt * (0.34 + faceHit * 0.66) * 0.84;
      const yScale = Math.max(0.18, 1 - avgMeltFactor * (0.28 + hNorm * 0.62));
      att.obj.position.y = Math.max(0.05, att.baseY * yScale);
      const sag = meltAmt * hNorm * (0.08 + faceHit * 0.14);
      att.obj.position.x = bx - ix * sag * 0.65;
      att.obj.position.z = bz - iz * sag * 0.65;
      att.obj.rotation.z = (att.obj.userData.baseRotZ as number) + ix * meltAmt * (att.weight - 0.35) * 0.24;
      att.obj.rotation.x = (att.obj.userData.baseRotX as number) - iz * meltAmt * (att.weight - 0.35) * 0.22;
      // Progressive mid-stage chipping: exposed high battlements/merlons on the hit face break off first!
      const isHighChip = att.weight >= 0.88 && hNorm >= 0.72 && (ai % 2 === 0 || faceHit > 0.55);
      att.obj.visible = !(isHighChip && meltAmt > 0.48 + (ai % 3) * 0.14);
    }
  }

  private applyDestructibleParts(
    parts: DestructiblePart[] | undefined,
    erosion: number,
    fallProgress: number,
    dirX: number,
    dirZ: number,
    group: THREE.Group,
    matClass: ReturnType<typeof getAssetMaterialClass>,
    wx: number,
    wy: number,
    wz: number,
    allowFx = true,
  ): void {
    if (!parts || parts.length === 0) return;
    const progress = Math.max(erosion, fallProgress * 1.15);
    const dLen = Math.hypot(dirX, dirZ) || 1;
    const ix = dirX / dLen;
    const iz = dirZ / dLen;
    let detachedMask = (group.userData.detachedMask as number) ?? 0;
    let nextMask = detachedMask;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (progress <= 0.005) {
        p.obj.position.copy(p.basePos);
        p.obj.rotation.copy(p.baseRot);
        p.obj.scale.copy(p.baseScale);
        continue;
      }
      if (progress < p.threshold) {
        // Subtle pre-failure structural shudder/lean on stressed piece
        const stress = progress / Math.max(0.05, p.threshold);
        const lean = stress * stress * 0.045 * Math.sign(p.tiltAmount || 1);
        p.obj.position.copy(p.basePos);
        p.obj.rotation.set(
          p.baseRot.x + (p.tiltAxis === 'x' ? lean : 0),
          p.baseRot.y,
          p.baseRot.z + (p.tiltAxis === 'z' ? lean : 0),
        );
        p.obj.scale.copy(p.baseScale);
        continue;
      }
      // Detached: smoothly slide, tilt, and drop onto the sand with gravity easing!
      const bit = 1 << (i % 30);
      if (allowFx && i < 30 && (detachedMask & bit) === 0 && progress < 1.12) {
        nextMask |= bit;
        this.spawnBeachTrash(
          wx + p.basePos.x,
          wy + p.basePos.y + 0.12,
          wz + p.basePos.z,
          this.getTrashMaterialForClass(matClass),
          p.kind === 'roof' ? 3 : 2,
          2.2,
        );
      }
      const rawT = THREE.MathUtils.clamp((progress - p.threshold) / Math.max(0.18, 1.0 - p.threshold * 0.72), 0, 1);
      const dropEase = rawT * rawT; // gravity acceleration curve
      const settle = rawT * rawT * (3 - 2 * rawT);
      const pushMag = (p.kind === 'roof' ? 0.34 : p.kind === 'plank' ? 0.12 : 0.22) * settle;
      const outX = (p.fallDirX * 0.6 + ix * 0.4) * pushMag;
      const outZ = (p.fallDirZ * 0.6 + iz * 0.4) * pushMag;
      p.obj.position.set(
        p.basePos.x + outX,
        p.basePos.y - p.fallDist * dropEase,
        p.basePos.z + outZ,
      );
      const tilt = p.tiltAmount * settle;
      p.obj.rotation.set(
        p.baseRot.x + (p.tiltAxis === 'x' ? tilt : tilt * 0.25),
        p.baseRot.y + (p.seed % 1 > 0.5 ? 1 : -1) * 0.18 * settle,
        p.baseRot.z + (p.tiltAxis === 'z' ? tilt : tilt * 0.25),
      );
      p.obj.scale.copy(p.baseScale);
    }
    group.userData.detachedMask = nextMask;
  }

  private applySnowWash(meshes: THREE.Mesh[] | undefined, snowWash: number): void {
    if (!meshes) return;
    const stay = Math.max(0, 1 - snowWash);
    for (const sm of meshes) {
      sm.visible = stay > 0.04;
      sm.scale.y = sm.userData.baseScaleY !== undefined ? (sm.userData.baseScaleY as number) * stay : stay;
    }
  }

  // Computes unified ocean surface lift, orbital velocity roll (dxShift/dzShift) & breaking/impact foam from FluidGrid2D!
  private getWaveSurfaceState(wx: number, wz: number): { lift: number; foam: number; dxShift: number; dzShift: number } {
    if (this.fluidGrid) {
      const f = this.fluidGrid.sampleInto(wx, wz, _fluidSample);
      let lift = f.depth > 0.004 ? f.lift : -0.05;
      let foam = f.foam;
      let dxShift = THREE.MathUtils.clamp(f.vx * 0.085, -0.32, 0.32);
      let dzShift = THREE.MathUtils.clamp(f.vz * 0.095, -0.58, 0.58);
      if (this.quakeTimer > 0 && this.quakeIntensity > 0.02) {
        const dist = Math.hypot(wx, wz);
        const qWave = Math.sin(dist * 2.4 - this.elapsed * 18.0);
        lift += qWave * 0.16 * this.quakeIntensity;
        foam = Math.min(1, foam + Math.max(0, qWave) * 0.28 * this.quakeIntensity);
      }
      return { lift, foam: Math.min(1.0, foam), dxShift, dzShift };
    }
    let lift = 0;
    let foam = 0;
    let dxShift = 0;
    let dzShift = 0;
    for (let i = 0; i < this.waves.length; i++) {
      const w = this.waves[i];
      const birth = Math.min(1, w.birthAge / 0.65);
      if (birth <= 0.01) continue;
      const t = (wx + w.width * 0.5) / Math.max(w.width, 0.01);
      if (t < -0.05 || t > 1.05) continue;
      const maxC = w.cols - 1;
      const fc = THREE.MathUtils.clamp(t * maxC, 0, maxC - 0.001);
      const c0 = Math.floor(fc);
      const frac = fc - c0;
      // Cubic smoothstep eliminates angular/boxy ridges between adjacent wave columns
      const sFrac = frac * frac * (3 - 2 * frac);
      const c1 = Math.min(maxC, c0 + 1);
      if (w.colDone[c0] && w.colDone[c1]) continue;
      // Low-frequency smooth coastal arc along X so rollers curve gracefully without zig-zag kinks
      const arcOffset =
        Math.sin(wx * 0.17 + w.id * 1.7 + this.elapsed * 0.24) * (w.isTsunami ? 0.62 : 0.42) +
        Math.cos(wx * 0.31 - w.id * 0.9 + this.elapsed * 0.14) * (w.isTsunami ? 0.18 : 0.11);
      const colZ = THREE.MathUtils.lerp(w.colZ[c0], w.colZ[c1], sFrac) + arcOffset;
      const energy = THREE.MathUtils.lerp(w.colEnergy[c0], w.colEnergy[c1], sFrac);
      const blocked = THREE.MathUtils.lerp(w.colBlocked[c0], w.colBlocked[c1], sFrac);
      const bw = THREE.MathUtils.lerp(w.colBackwash[c0], w.colBackwash[c1], sFrac);
      // Soft feathering fade as wave energy drains or retreats in backwash
      const energyEnv = THREE.MathUtils.smoothstep(energy, 0.04, 0.42);
      const bwFade = bw > 0 ? Math.max(0, 1 - bw * bw * 0.96) : 1;
      const fade = bwFade * birth * Math.min(w.isTsunami ? 2.25 : 1.45, energy * 0.95 + energyEnv * 0.25);
      if (fade <= 0.01) continue;

      const dz = wz - colZ;
      const waveHeight = (w.isTsunami ? 2.08 : 0.94) * w.scaleH;
      // Gentle smooth drawback trough ahead of crest (-Z)
      if (dz > -3.4 && dz < 0.25) {
        const u = (dz + 3.4) / 3.65;
        const troughEase = Math.sin(u * Math.PI);
        lift -= troughEase * troughEase * 0.21 * waveHeight * fade;
      }
      // Silky rounded rolling wave swell with broad soft shoulder (no pointy wedges or boxy edges!)
      const spanBack = w.isTsunami ? 9.4 : 6.4;
      if (dz >= -0.95 && dz < spanBack) {
        const u = (dz + 0.95) / (spanBack + 0.95);
        const swellRaw = Math.sin(Math.pow(1 - u, 0.68) * Math.PI);
        const swellShape = Math.pow(Math.max(0, swellRaw), 1.32);
        const curlWidth = w.isTsunami ? 1.55 : 1.12;
        const curlPeak = Math.exp(-Math.pow((dz - 0.52) / curlWidth, 2));
        const blockLift = blocked * Math.exp(-Math.pow(dz / 1.4, 2)) * 0.42 * w.scaleH;
        lift += (swellShape * 0.72 + curlPeak * 0.36) * waveHeight * fade + blockLift;
        // Soft orbital roll forward & gently lateral
        dzShift -= (curlPeak * 0.46 + swellShape * 0.18) * waveHeight * fade * 0.38;
        dxShift += Math.cos(wx * 0.28 + w.id * 1.1) * curlPeak * waveHeight * fade * 0.12;
        foam += (curlPeak * 0.78 + blocked * Math.exp(-Math.pow(dz / 1.25, 2)) * 0.58) * fade;
      }
    }
    // Gentle ambient horizontal orbital swirl even on calm sea
    dxShift += Math.sin(wz * 0.32 + this.elapsed * 0.88) * (0.045 + this.oceanChop * 0.045 + this.afterWaveEnergy * 0.03);
    // Earthquake radial surface shockwaves
    if (this.quakeTimer > 0 && this.quakeIntensity > 0.02) {
      const dist = Math.hypot(wx, wz);
      const qWave = Math.sin(dist * 2.4 - this.elapsed * 18.0);
      lift += qWave * 0.16 * this.quakeIntensity;
      foam += Math.max(0, qWave) * 0.28 * this.quakeIntensity;
    }
    return {
      lift,
      foam: Math.min(1.0, foam),
      dxShift: THREE.MathUtils.clamp(dxShift, -0.35, 0.35),
      dzShift: THREE.MathUtils.clamp(dzShift, -0.68, 0.68),
    };
  }

  private getWaveSurfaceLift(wx: number, wz: number): number {
    return this.getWaveSurfaceState(wx, wz).lift;
  }

  // Calm ocean base height WITHOUT incoming wave lift (smooth rhythmic harmonic swells + residual after-wave agitation!)
  private calmWaterHeightAt(wx: number, wz: number, t: number): number {
    const afterE = this.afterWaveEnergy;
    const chopBoost = 1 + Math.min(0.88, this.oceanChop * 0.46 + afterE * 0.42);
    const tempo = Math.min(1.26, this.seaSpeedScale * 0.88 + this.oceanChop * 0.08 + afterE * 0.14);
    const tt = t * tempo;
    // Single source of truth: reuse the live lunar M2 + solar S2 tide computed in updateLivingWorld()
    const breathEnv = computeAmbientWaveSetEnvelope(tt, this.oceanChop + afterE * 0.3);
    // Layered smooth rolling swells + post-surge residual cross-swells
    const swell =
      (Math.sin(wx * 0.24 + wz * 0.12 + tt * 0.62) * 0.058 +
        Math.cos(wz * 0.31 - wx * 0.08 - tt * 0.74) * 0.052 +
        Math.sin(wx * 0.15 + wz * 0.22 + tt * 0.88) * 0.026 +
        Math.sin(wz * 0.42 + wx * 0.18 - tt * 1.15) * (afterE * 0.055)) *
      chopBoost *
      breathEnv;
    return this.metrics.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset + swell;
  }

  // Real-time unified 2D coastal flow field (diffraction, reflections, wave shadows & downhill backwash!)
  private getWaterFlowAt(wx: number, wz: number): {
    fx: number;
    fz: number;
    phase: 'swash' | 'backwash' | 'calm';
    strength: number;
  } {
    if (this.fluidGrid) {
      const f = this.fluidGrid.sampleInto(wx, wz, _fluidSample);
      const fx = f.vx;
      const fz = f.vz;
      const phase: 'swash' | 'backwash' | 'calm' =
        fz > 0.18 ? 'backwash' : fz < -0.18 ? 'swash' : 'calm';
      return {
        fx,
        fz,
        phase,
        strength: Math.hypot(fx, fz),
      };
    }
    let fx = Math.sin(this.elapsed * 0.28 + wz * 0.22) * (0.14 + this.oceanChop * 0.18);
    // Base tide ebb/flow: negative tideVelocity = air surut (pulls seaward +Z), positive = pasang (-Z)
    let fz = -this.tideVelocity * 2.8;
    let phase: 'swash' | 'backwash' | 'calm' =
      this.tideVelocity < -0.025 ? 'backwash' : this.tideVelocity > 0.025 ? 'swash' : 'calm';

    // Active wave surge swash vs backwash columns
    for (let i = 0; i < this.waves.length; i++) {
      const w = this.waves[i];
      const ci = Math.floor(
        THREE.MathUtils.clamp(((wx + w.width * 0.5) / Math.max(w.width, 0.01)) * (w.cols - 1), 0, w.cols - 1),
      );
      if (w.colDone[ci]) continue;
      const distZ = wz - w.colZ[ci];
      const reach = w.isTsunami ? 6.2 : 3.8;
      if (Math.abs(distZ) > reach) continue;
      const falloff = 1 - Math.abs(distZ) / reach;
      const p = (w.isTsunami ? 2.4 : 1.0) * w.power * Math.min(1.5, w.colEnergy[ci] + 0.35);
      if (w.colBackwash[ci] > 0) {
        // Strong SURUT / backwash pull back out toward the sea (+Z)
        const bwPow = Math.sin(Math.min(1, w.colBackwash[ci]) * Math.PI) * 1.45 + 0.35;
        fz += 2.6 * p * bwPow * falloff;
        fx += Math.sin(wx * 0.7 + w.id) * 0.55 * p * falloff;
        phase = 'backwash';
      } else {
        // Advancing swash push landward (-Z)
        fz -= 1.85 * p * falloff;
        fx += Math.cos(wx * 0.55 + w.id) * 0.35 * p * falloff;
        if (phase !== 'backwash') phase = 'swash';
      }
    }

    // Tsunami recede pulls everything vigorously out to sea!
    if (this.tsunamiPhase === 'drawback' || this.tsunamiPhase === 'recede') {
      fz += this.tsunamiPhase === 'recede' ? 4.2 : 2.5;
      phase = 'backwash';
    }

    return {
      fx,
      fz,
      phase,
      strength: Math.hypot(fx, fz),
    };
  }

  // Unified ocean surface height shared by water top, all 4 glass walls, foam, sailboat, characters & wetness!
  private waterHeightAt(wx: number, wz: number, t: number): number {
    if (this.fluidGrid) {
      return this.fluidGrid.sampleSurfaceY(wx, wz);
    }
    return this.calmWaterHeightAt(wx, wz, t) + this.getWaveSurfaceLift(wx, wz);
  }

  // Exact Z coordinate where ocean surface intersects the (eroded!) sloped beach sand
  private shorelineZAt(wx: number, t: number): number {
    const m = this.metrics;
    let lo = m.shoreZ - 4.2;
    let hi = m.shoreZ + 3.2;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) * 0.5;
      if (this.waterHeightAt(wx, mid, t) > this.effectiveGroundY(wx, mid)) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    return (lo + hi) * 0.5;
  }

  private paintWetnessCircle(wx: number, wz: number, radius: number, amount: number): void {
    const m = this.metrics;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = (wx - radius - minX) / m.width;
    const u1 = (wx + radius - minX) / m.width;
    const v0 = (wz - radius - minZ) / m.depth;
    const v1 = (wz + radius - minZ) / m.depth;

    const wetMax = this.wetSize - 1;
    const ix0 = Math.max(0, Math.floor(u0 * wetMax));
    const ix1 = Math.min(wetMax, Math.ceil(u1 * wetMax));
    const iz0 = Math.max(0, Math.floor(v0 * wetMax));
    const iz1 = Math.min(wetMax, Math.ceil(v1 * wetMax));
    const r2 = radius * radius;

    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (this.wetSize - 1)) * m.depth;
      const dz = pz - wz;
      const row = iz * this.wetSize;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (this.wetSize - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const falloff = 1 - d2 / r2;
        const val = this.wetBuffer[row + ix] + amount * falloff * falloff;
        this.wetBuffer[row + ix] = val > 1 ? 1 : val;
      }
    }
    this.wetActive = true;
  }

  private sampleSandWetness(wx: number, wz: number): number {
    return this.wetnessAt(wx, wz);
  }

  private paintWetnessSwash(zLine: number, halfBand: number, amount: number): void {
    const m = this.metrics;
    const wetMax = this.wetSize - 1;
    const iz0 = Math.max(0, Math.floor(((zLine - halfBand - m.minZ) / m.depth) * wetMax));
    const iz1 = Math.min(wetMax, Math.ceil(((zLine + halfBand - m.minZ) / m.depth) * wetMax));
    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = m.minZ + (iz / (this.wetSize - 1)) * m.depth;
      const falloff = Math.max(0, 1 - Math.abs(pz - zLine) / halfBand);
      const row = iz * this.wetSize;
      for (let ix = 0; ix < this.wetSize; ix++) {
        const add = amount * falloff;
        const nv = this.wetBuffer[row + ix] + add;
        this.wetBuffer[row + ix] = nv > 1 ? 1 : nv;
      }
    }
    this.wetActive = true;
  }

  private updateWetnessTexture(dt: number): void {
    const m = this.metrics;
    // Real sun-driven + humidity-aware evaporation:
    // Midday clear sun dries damp sand noticeably faster than night, overcast sky, or humid air!
    const sunHeat = Math.max(0, Math.min(1, this.sunLight.position.y / 22));
    const clearSky = Math.max(0.22, 1 - this.weatherDarken * 0.78);
    const solarDryMult = 0.42 + sunHeat * clearSky * 1.48;
    const wetDryFactor = Math.max(0.22, 1 - this.humidity * 0.68);
    const decay = Math.exp(-dt * 0.068 * wetDryFactor * solarDryMult);
    const rainSandAdd = this.rainIntensity * WEATHER_PRESETS[this.weatherMode].sandWetRate * dt * 0.85;
    const data = this.wetImgData.data;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const fg = this.fluidGrid;
    // Compute analytic fallback wave terms only when FluidGrid2D is unavailable
    let chopBoost = 0;
    let tt = 0;
    let baseLevel = 0;
    if (!fg) {
      chopBoost = 1 + Math.min(0.85, this.oceanChop * 0.65);
      const speedBoost = Math.min(1.35, this.seaSpeedScale + this.oceanChop * 0.14);
      tt = this.elapsed * speedBoost;
      const tide =
        Math.sin(tt * 0.78) * (this.seaTideAmp + this.oceanChop * 0.03) +
        Math.sin(this.elapsed * 0.36) * (0.02 + this.seaTideAmp * 0.12);
      baseLevel = m.waterLevel + this.seaLevelOffset + tide;
    }

    const wetSize = this.wetSize;
    const invWetMax = 1 / (wetSize - 1);
    const wetBuf = this.wetBuffer;
    const cloudOp = this.beachUniforms.uCloudOpacity.value;
    const cloudTime = this.beachUniforms.uCloudTime.value;
    const sunOffX = this.beachUniforms.uSunOffset.value.x;
    const sunOffZ = this.beachUniforms.uSunOffset.value.y;
    const decayExp = -dt * 0.068 * wetDryFactor * solarDryMult;
    let maxWet = 0;
    for (let iz = 0; iz < wetSize; iz++) {
      const pz = minZ + iz * invWetMax * m.depth;
      const row = iz * wetSize;
      for (let ix = 0; ix < wetSize; ix++) {
        const px = minX + ix * invWetMax * m.width;
        const idx = row + ix;
        // Slow drying locally underneath drifting clouds & umbrellas/canopies
        let localShade = 0;
        if (cloudOp > 0.01) {
          const cpx = (px + sunOffX) * 0.13 + cloudTime * 0.022;
          const cpz = (pz + sunOffZ) * 0.13 + cloudTime * 0.007;
          const c1 = Math.sin(cpx * 1.45 + Math.sin(cpz * 1.15) * 1.1) * 0.5 + 0.5;
          const c2 = Math.cos(cpx * 0.85 - cpz * 1.75 + 1.4) * 0.5 + 0.5;
          const prod = c1 * c2 * 1.15;
          if (prod > 0.52) {
            localShade = Math.min(1, (prod - 0.52) / 0.36) * cloudOp;
          }
        }
        const localDecay = localShade > 0.02 ? Math.exp(decayExp * (1 - Math.min(0.8, localShade * 0.8))) : decay;
        let w = wetBuf[idx] * localDecay;
        if (fg) {
          // Sample FluidGrid2D directly (zero heap allocation!).
          const fs = fg.sampleInto(px, pz, _fluidSample);
          if (fs.depth > 0.004) {
            const sat = Math.min(1, 0.78 + fs.depth * 2.4);
            w = Math.max(w, sat);
          } else if (fs.runup > 0.05 || fs.foam > 0.06) {
            const shadowDamp = 1 - fs.shadow * 0.62;
            const splashWet = Math.min(0.95, Math.max(fs.runup * 0.85, fs.foam * 0.68) * shadowDamp);
            w = Math.max(w, splashWet);
          }
        } else {
          const gy = this.effectiveGroundY(px, pz);
          const swell =
            (Math.sin(px * 0.28 + tt * 0.92) * 0.062 +
              Math.cos(pz * 0.38 - tt * 1.08) * 0.058 +
              Math.sin(px * 0.18 + pz * 0.26 + tt * 1.25) * 0.028) *
            chopBoost;
          const wy = baseLevel + swell + this.getWaveSurfaceLift(px, pz);
          const submerge = wy - gy;
          if (submerge >= 0.002) {
            w = Math.max(w, 0.96);
          } else if (submerge > -0.18) {
            const edge = 1 + submerge / 0.18;
            w = Math.max(w, edge * edge * 0.72);
          }
        }
        if (rainSandAdd > 0.0001) {
          w = Math.min(1, w + rainSandAdd);
        }
        if (w < 0.001) w = 0;
        if (w > maxWet) maxWet = w;
        wetBuf[idx] = w;
      }
    }
    // Skip expensive Gaussian pass & GPU texture upload when the whole beach is dry & already cleared
    if (maxWet === 0 && !this.wetActive) {
      return;
    }
    this.wetActive = maxWet > 0;
    // Smooth Gaussian 2-ring capillary falloff (no sharp outer shelf!)
    for (let iz = 0; iz < wetSize; iz++) {
      const row = iz * wetSize;
      const upOff = iz > 0 ? -wetSize : 0;
      const dnOff = iz < wetSize - 1 ? wetSize : 0;
      const up2 = iz > 1 ? -wetSize * 2 : upOff;
      const dn2 = iz < wetSize - 2 ? wetSize * 2 : dnOff;
      for (let ix = 0; ix < wetSize; ix++) {
        const idx = row + ix;
        const c = wetBuf[idx];
        const l = ix > 0 ? wetBuf[idx - 1] : c;
        const r = ix < wetSize - 1 ? wetBuf[idx + 1] : c;
        const u = wetBuf[idx + upOff];
        const d = wetBuf[idx + dnOff];
        const l2 = ix > 1 ? wetBuf[idx - 2] : l;
        const r2 = ix < wetSize - 2 ? wetBuf[idx + 2] : r;
        const u2 = wetBuf[idx + up2];
        const d2 = wetBuf[idx + dn2];
        const avg1 = (l + r + u + d) * 0.25;
        const avg2 = (l2 + r2 + u2 + d2) * 0.25;
        const smoothW = c * 0.42 + avg1 * 0.36 + avg2 * 0.22;
        const byte = Math.round((smoothW > 1 ? 1 : smoothW) * 255);
        const p = idx * 4;
        data[p] = byte;
        data[p + 1] = byte;
        data[p + 2] = byte;
        data[p + 3] = 255;
      }
    }
    this.wetCtx.putImageData(this.wetImgData, 0, 0);
    this.wetTexture.needsUpdate = true;
  }

  private registerSharedResources(): void {
    this.sharedMatSet.clear();
    this.sharedGeoSet.clear();
    Object.values(this.mats).forEach((val) => {
      if (val instanceof THREE.Material) this.sharedMatSet.add(val);
    });
    [
      this.beachMat,
      this.strataMat,
      this.waterTopMat,
      this.waterGlassMat,
      this.foamMat,
      this.foamBackMat,
      this.causticsMat,
      this.projMat,
    ].forEach((m) => this.sharedMatSet.add(m));
    [this.clumpGeo, this.rippleGeo, this.puddleGeo, this.foamCollarGeo, this.projGeo].forEach((g) =>
      this.sharedGeoSet.add(g),
    );
    this.sedimentMatCache.forEach((m) => this.sharedMatSet.add(m));
    if (this.grassTuftGeo) this.sharedGeoSet.add(this.grassTuftGeo);
  }

  private buildDioramaGoldPlaque(m: DioramaMetrics): void {
    const hw = m.halfW;
    const floorY = m.floorY;

    // Fit plaque generously on the dry sandy section of the front-right (+X) cutaway wall
    const maxDrySpan = Math.max(4.6, (m.shoreZ - m.minZ) - 2.8);
    const plaqueW = Math.min(maxDrySpan, THREE.MathUtils.clamp(m.depth * 0.36, 5.2, 8.4));
    const minCenterZ = m.minZ + plaqueW * 0.5 + 1.2;
    const maxCenterZ = Math.max(minCenterZ, m.shoreZ - plaqueW * 0.5 - 1.3);
    const plaqueZ = THREE.MathUtils.clamp(minCenterZ + (maxCenterZ - minCenterZ) * 0.62, minCenterZ, maxCenterZ);

    // Measure minimum sand height across the plaque span so it never pokes through the beach top
    let minGroundY = Infinity;
    for (let i = 0; i <= 12; i++) {
      const sz = plaqueZ - plaqueW * 0.48 + (i / 12) * plaqueW * 0.96;
      const gy = this.effectiveGroundY(hw, sz);
      if (gy < minGroundY) minGroundY = gy;
    }
    const bottomSafeY = floorY + 0.24;
    const topSafeY = Math.max(bottomSafeY + 1.35, minGroundY - 0.16);
    const availH = topSafeY - bottomSafeY;
    const plaqueH = Math.min(availH, plaqueW * 0.295);
    const plaqueY = bottomSafeY + availH * 0.5;

    // High-DPI brushed metallic gold color, bump, and roughness textures
    const cw = 1600;
    const ch = Math.round(cw * (plaqueH / plaqueW));

    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = cw;
    colorCanvas.height = ch;
    const ctx = colorCanvas.getContext('2d');

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = cw;
    bumpCanvas.height = ch;
    const bCtx = bumpCanvas.getContext('2d');

    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = cw;
    roughCanvas.height = ch;
    const rCtx = roughCanvas.getContext('2d');

    if (!ctx || !bCtx || !rCtx) return;

    // 1. Rich warm 24k brushed gold base gradient (high contrast under bright noon sunlight)
    const grad = ctx.createLinearGradient(0, 0, cw, ch);
    grad.addColorStop(0.0, '#b97e1c');
    grad.addColorStop(0.22, '#edc452');
    grad.addColorStop(0.45, '#d1982a');
    grad.addColorStop(0.68, '#f3cf68');
    grad.addColorStop(1.0, '#a66d14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    // Subtle horizontal brushed-metal hairline sheen
    for (let y = 0; y < ch; y += 2) {
      const n = Math.sin(y * 1.73) * 0.5 + Math.cos(y * 0.41) * 0.5;
      const alpha = 0.02 + Math.abs(n) * 0.04;
      ctx.fillStyle = n > 0 ? `rgba(255,250,224,${alpha})` : `rgba(120,80,14,${alpha})`;
      ctx.fillRect(0, y, cw, 1);
    }
    // Soft diagonal luster band
    const sheen = ctx.createLinearGradient(cw * 0.15, 0, cw * 0.65, ch);
    sheen.addColorStop(0, 'rgba(255,252,230,0)');
    sheen.addColorStop(0.46, 'rgba(255,252,230,0.22)');
    sheen.addColorStop(0.54, 'rgba(255,252,230,0.06)');
    sheen.addColorStop(1, 'rgba(255,252,230,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, cw, ch);

    // Bump & roughness flat base (polished brushed gold)
    bCtx.fillStyle = '#e8e8e8';
    bCtx.fillRect(0, 0, cw, ch);
    rCtx.fillStyle = '#4e4e4e';
    rCtx.fillRect(0, 0, cw, ch);

    // 2. Outer dark-bronze groove & inner embossed double hairline border
    const padOuter = Math.round(ch * 0.065);
    const padInner = Math.round(ch * 0.105);
    ctx.strokeStyle = 'rgba(54, 34, 8, 0.78)';
    ctx.lineWidth = Math.max(4, Math.round(ch * 0.012));
    ctx.strokeRect(padOuter, padOuter, cw - padOuter * 2, ch - padOuter * 2);

    ctx.strokeStyle = 'rgba(255, 245, 198, 0.62)';
    ctx.lineWidth = Math.max(2, Math.round(ch * 0.006));
    ctx.strokeRect(padInner, padInner, cw - padInner * 2, ch - padInner * 2);

    bCtx.strokeStyle = '#383838';
    bCtx.lineWidth = Math.max(5, Math.round(ch * 0.014));
    bCtx.strokeRect(padOuter, padOuter, cw - padOuter * 2, ch - padOuter * 2);

    rCtx.strokeStyle = '#a8a8a8';
    rCtx.lineWidth = Math.max(5, Math.round(ch * 0.014));
    rCtx.strokeRect(padOuter, padOuter, cw - padOuter * 2, ch - padOuter * 2);

    // Tiny corner diamond accents
    const drawDiamond = (targetCtx: CanvasRenderingContext2D, dx: number, dy: number, r: number, color: string) => {
      targetCtx.fillStyle = color;
      targetCtx.beginPath();
      targetCtx.moveTo(dx, dy - r);
      targetCtx.lineTo(dx + r, dy);
      targetCtx.lineTo(dx, dy + r);
      targetCtx.lineTo(dx - r, dy);
      targetCtx.closePath();
      targetCtx.fill();
    };
    const cornerOff = padInner + Math.round(ch * 0.055);
    const dr = Math.max(6, Math.round(ch * 0.022));
    for (const [cx, cy] of [
      [cornerOff, cornerOff],
      [cw - cornerOff, cornerOff],
      [cornerOff, ch - cornerOff],
      [cw - cornerOff, ch - cornerOff],
    ]) {
      drawDiamond(ctx, cx, cy, dr, 'rgba(60, 36, 8, 0.72)');
      drawDiamond(bCtx, cx, cy, dr, '#4a4a4a');
    }

    // 3. Helper to render engraved dark-bronze text with embossed lower highlight
    const drawEngravedLine = (
      text: string,
      y: number,
      font: string,
      fillDark: string,
      shadowAlpha = 0.6,
    ) => {
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgba(255, 248, 212, ${shadowAlpha})`;
      ctx.fillText(text, cw / 2, y + 3);
      ctx.fillStyle = fillDark;
      ctx.fillText(text, cw / 2, y);

      bCtx.font = font;
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillStyle = '#202020';
      bCtx.fillText(text, cw / 2, y);

      rCtx.font = font;
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      rCtx.fillStyle = '#b4b4b4';
      rCtx.fillText(text, cw / 2, y);
    };

    // Ornamental divider line with center diamond
    const divY = ch * 0.56;
    const divHalf = cw * 0.30;
    const divGap = cw * 0.024;
    ctx.strokeStyle = 'rgba(62, 38, 9, 0.68)';
    ctx.lineWidth = Math.max(2, Math.round(ch * 0.008));
    ctx.beginPath();
    ctx.moveTo(cw / 2 - divHalf, divY);
    ctx.lineTo(cw / 2 - divGap, divY);
    ctx.moveTo(cw / 2 + divGap, divY);
    ctx.lineTo(cw / 2 + divHalf, divY);
    ctx.stroke();
    drawDiamond(ctx, cw / 2, divY, Math.max(8, Math.round(ch * 0.026)), 'rgba(62, 38, 9, 0.85)');
    drawDiamond(bCtx, cw / 2, divY, Math.max(8, Math.round(ch * 0.026)), '#222222');

    // Main title, creator credit, congratulatory motto, keepsake line
    drawEngravedLine(
      'DIORAMA CASTILBOX',
      ch * 0.27,
      `700 ${Math.round(ch * 0.17)}px Georgia, "Times New Roman", serif`,
      '#241403',
      0.58,
    );
    drawEngravedLine(
      'Dibuat oleh Ariyanto',
      ch * 0.45,
      `italic 700 ${Math.round(ch * 0.12)}px Georgia, "Times New Roman", serif`,
      '#2e1a04',
      0.52,
    );
    drawEngravedLine(
      'Selamat Berkarya & Terus Berimajinasi',
      ch * 0.695,
      `800 ${Math.round(ch * 0.088)}px "Nunito", Arial, sans-serif`,
      '#2b1804',
      0.48,
    );
    drawEngravedLine(
      'Edisi Pantai · Semoga Selalu Menginspirasi',
      ch * 0.84,
      `700 ${Math.round(ch * 0.068)}px "Nunito", Arial, sans-serif`,
      'rgba(48, 28, 6, 0.92)',
      0.4,
    );

    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.anisotropy = 8;
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.anisotropy = 4;
    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.anisotropy = 4;
    this.plaqueTextures.push(colorMap, bumpMap, roughnessMap);

    const plaqueGroup = new THREE.Group();
    plaqueGroup.name = 'diorama_gold_plaque';
    plaqueGroup.position.set(hw + 0.025, plaqueY, plaqueZ);
    plaqueGroup.rotation.y = Math.PI / 2;

    // Dark walnut mounting backplate anchored flush onto the cutaway earth wall
    const backing = new THREE.Mesh(
      createBeveledBox(plaqueW + 0.34, plaqueH + 0.32, 0.11),
      new THREE.MeshStandardMaterial({ color: 0x3b2617, roughness: 0.82, metalness: 0.06 }),
    );
    backing.position.z = 0.035;
    backing.castShadow = true;
    backing.receiveShadow = true;
    plaqueGroup.add(backing);

    // Solid beveled gold outer frame
    const goldFrameMat = new THREE.MeshStandardMaterial({
      color: 0xd49c2a,
      emissive: 0x3b2504,
      emissiveIntensity: 0.14,
      roughness: 0.26,
      metalness: 0.78,
      envMapIntensity: 1.2,
    });
    const goldFrame = new THREE.Mesh(
      createBeveledBox(plaqueW + 0.18, plaqueH + 0.18, 0.085),
      goldFrameMat,
    );
    goldFrame.position.z = 0.075;
    goldFrame.castShadow = true;
    goldFrame.receiveShadow = true;
    plaqueGroup.add(goldFrame);

    // Engraved brushed gold face plate
    const faceMat = new THREE.MeshStandardMaterial({
      map: colorMap,
      bumpMap,
      bumpScale: 0.022,
      roughnessMap,
      roughness: 0.36,
      metalness: 0.62,
      emissive: 0x3f2904,
      emissiveIntensity: 0.14,
      envMapIntensity: 1.12,
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(plaqueW, plaqueH), faceMat);
    face.position.z = 0.121;
    face.receiveShadow = true;
    plaqueGroup.add(face);

    // Four polished dome brass corner rivets
    const rivetGeo = new THREE.SphereGeometry(0.055, 14, 10);
    const rivetMat = new THREE.MeshStandardMaterial({
      color: 0xfae18e,
      emissive: 0x4d3408,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.85,
    });
    const rx = plaqueW * 0.5 - 0.16;
    const ry = plaqueH * 0.5 - 0.15;
    for (const [x, y] of [
      [-rx, ry],
      [rx, ry],
      [-rx, -ry],
      [rx, -ry],
    ]) {
      const rivet = new THREE.Mesh(rivetGeo, rivetMat);
      rivet.scale.set(1, 1, 0.55);
      rivet.position.set(x, y, 0.124);
      plaqueGroup.add(rivet);
    }

    this.worldRoot.add(plaqueGroup);
  }

  private disposeSubtree(root: THREE.Object3D): void {
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    root.traverse((obj) => {
      const anyObj = obj as {
        geometry?: THREE.BufferGeometry;
        material?: THREE.Material | THREE.Material[];
      };
      if (anyObj.geometry && !this.sharedGeoSet.has(anyObj.geometry)) {
        geos.add(anyObj.geometry);
      }
      if (anyObj.material) {
        if (Array.isArray(anyObj.material)) {
          anyObj.material.forEach((mat) => {
            if (!this.sharedMatSet.has(mat)) mats.add(mat);
          });
        } else if (!this.sharedMatSet.has(anyObj.material)) {
          mats.add(anyObj.material);
        }
      }
    });
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => m.dispose());
  }

  // Completely rebuild the volumetric cutaway diorama box to match `this.dioramaSize` & `this.lushness`
  private buildDioramaWorld(): void {
    this.disposeSubtree(this.worldRoot);
    for (const tex of this.plaqueTextures) tex.dispose();
    this.plaqueTextures = [];
    while (this.worldRoot.children.length > 0) {
      this.worldRoot.remove(this.worldRoot.children[0]);
    }
    this.palms = [];
    this.coastalShrubs = [];
    this.worldObstacles = [];
    this.looseProps = [];
    this.strataWalls = [];
    this.waterWalls = [];
    this.fluidGrid = null;
    this.fluidObstacleDirty = true;
    this.causticsGeo = null;
    this.causticsDirty = true;
    this.lastCausticsWaterY = Number.NaN;
    this.rimLineMat?.dispose();
    this.rimLineMat = null;
    this.grassInstanced = null;
    this.grassData = [];
    this.pebInstanced = null;
    this.pebMat?.dispose();
    this.pebMat = null;
    this.pebData = [];
    this.pebBaseDirty = false;
    this.lastPebStructHash = -1;
    this.seaweedInstanced = null;
    this.seaweedData = [];
    this.seabedCoralMat?.dispose();
    this.seabedCoralMat = null;
    this.seabedCoralInstanced = null;
    this.subRockMat?.dispose();
    this.subRockMat = null;
    this.subRockInstanced = null;
    this.sailboatWetMaterials = [];
    this.sailboatSailMesh = null;
    this.sailboatPennantMesh = null;
    this.sailboat = null;
    this.lighthouseBeam = null;
    this.lighthouseLight = null;
    this.lighthouseSpot = null;
    this.keepFlags = [];
    this.keepLanternLight = null;
    this.sandErosion.fill(0);
    this.sandErosionDirty = false;
    this.fishes = [];
    this.ambientFauna = [];
    this.boatShadowMesh = null;
    this.clearFreeProps();
    this.clearBucketAnims();
    this.clearPuddles();
    this.clearVoxelChunkMeshes();
    this.voxelSand = null;
    this.foamBackStrip = null;
    this.foamBackGeo = null;
    this.foamBackBasePos = null;
    this.oceanChop = SEA_STATE_PRESETS[this.activeSeaState].chop;

    const m = this.metrics;
    const hw = m.halfW;
    const minZ = m.minZ;
    const maxZ = m.maxZ;
    const floorY = m.floorY;

    // Update wetness, shoreline profile & wave clip shader world bounds + scale sand texture uniformly per diorama size
    this.beachUniforms.uBoxMin.value.set(-hw, minZ);
    this.beachUniforms.uBoxSize.value.set(m.width, m.depth);
    this.waterUniforms.uBoxMin.value.set(-hw, minZ);
    this.waterUniforms.uBoxSize.value.set(m.width, m.depth);
    this.waterUniforms.uMaxZ.value = maxZ - 0.012;
    const repX = m.width / 5.4;
    const repY = m.depth / 5.4;
    this.textures.sandColor.repeat.set(repX, repY);
    this.textures.sandNormal.repeat.set(repX, repY);
    this.textures.sandRoughness.repeat.set(repX, repY);
    this.textures.sandBump.repeat.set(repX, repY);
    this.wetBuffer.fill(0);
    this.updateWetnessTexture(0.016);

    // Tighten directional sun shadow frustum to fit active diorama size crisply!
    if (this.sunLight) {
      const sd = Math.max(m.width, m.depth) * 0.64;
      this.sunLight.shadow.camera.left = -sd;
      this.sunLight.shadow.camera.right = sd;
      this.sunLight.shadow.camera.top = sd;
      this.sunLight.shadow.camera.bottom = -sd;
      this.sunLight.shadow.camera.far = Math.max(85, sd * 4.2);
      this.sunLight.shadow.camera.updateProjectionMatrix();
    }

    // 1. Dark walnut wooden display plinth beneath the diorama slab
    const plinth = new THREE.Mesh(
      createBeveledBox(m.width + 0.65, 0.56, m.depth + 0.65),
      this.mats.wood,
    );
    plinth.position.y = floorY - 0.28;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.worldRoot.add(plinth);

    const trim = new THREE.Mesh(
      createBeveledBox(m.width + 0.32, 0.14, m.depth + 0.32),
      this.mats.brass,
    );
    trim.position.y = floorY + 0.02;
    this.worldRoot.add(trim);

    // 2. High-Res Sculpted 3D Beach + Deep Underwater Seabed Terrain Surface (96x96 matching EROSION_GRID_SIZE!)
    const segX = EROSION_GRID_SIZE;
    const segZ = EROSION_GRID_SIZE;
    const sandGeo = new THREE.PlaneGeometry(m.width, m.depth, segX, segZ);
    sandGeo.rotateX(-Math.PI / 2);
    const pos = sandGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    sandGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.beachGeo = sandGeo;
    this.beachBaseYCache = null;
    this.oceanGroundYCache = null;
    this.updateBeachGeometryFromErosion();
    const sandMesh = new THREE.Mesh(sandGeo, this.beachMat);
    // Full Voxel 3D mode: hide legacy 2D beach floor completely so only ONE unified voxel sand mesh is rendered!
    sandMesh.visible = false;
    sandMesh.receiveShadow = false;
    sandMesh.castShadow = false;
    this.beachMesh = sandMesh;
    this.worldRoot.add(sandMesh);
    this.initVoxelSandField();
    if (this.mats.sandWorldUniforms?.uWaterLevel) {
      this.mats.sandWorldUniforms.uWaterLevel.value = m.waterLevel + this.seaLevelOffset;
    }

    // 3. Four Solid Cutaway Earth Strata Walls locked 1:1 to EXACT beachGeo boundary vertices (ZERO gaps!)
    const rowStride = segX + 1;
    const frontIndices: number[] = [];
    const backIndices: number[] = [];
    const leftIndices: number[] = [];
    const rightIndices: number[] = [];
    const ptsFront: Array<[number, number]> = [];
    const ptsBack: Array<[number, number]> = [];
    const ptsLeft: Array<[number, number]> = [];
    const ptsRight: Array<[number, number]> = [];
    for (let ix = 0; ix <= segX; ix++) {
      const fi = segZ * rowStride + ix;
      frontIndices.push(fi);
      ptsFront.push([pos.getX(fi), pos.getZ(fi)]);
    }
    for (let ix = segX; ix >= 0; ix--) {
      const bi = ix;
      backIndices.push(bi);
      ptsBack.push([pos.getX(bi), pos.getZ(bi)]);
    }
    for (let iz = 0; iz <= segZ; iz++) {
      const li = iz * rowStride;
      leftIndices.push(li);
      ptsLeft.push([pos.getX(li), pos.getZ(li)]);
    }
    for (let iz = segZ; iz >= 0; iz--) {
      const ri = iz * rowStride + segX;
      rightIndices.push(ri);
      ptsRight.push([pos.getX(ri), pos.getZ(ri)]);
    }
    const groundFn = (x: number, z: number) => this.effectiveGroundY(x, z);
    const botFn = () => floorY;

    const wallDefs: Array<{ pts: Array<[number, number]>; idxs: number[] }> = [
      { pts: ptsFront, idxs: frontIndices },
      { pts: ptsBack, idxs: backIndices },
      { pts: ptsLeft, idxs: leftIndices },
      { pts: ptsRight, idxs: rightIndices },
    ];
    wallDefs.forEach(({ pts, idxs }) => {
      const geo = buildContourWallGeo(pts, groundFn, botFn, 2.5);
      // Sync top row strictly to active terrain perimeter (full-voxel heightCache or legacy beachGeo)
      const wPos = geo.attributes.position as THREE.BufferAttribute;
      const useFullVox = Boolean(this.voxelSand?.isFullTerrain());
      for (let i = 0; i < idxs.length; i++) {
        const yTop = useFullVox ? groundFn(pts[i][0], pts[i][1]) : pos.getY(idxs[i]);
        wPos.setY(i * 2, yTop);
      }
      wPos.needsUpdate = true;
      geo.computeVertexNormals();
      const wall = new THREE.Mesh(geo, this.strataMat);
      wall.receiveShadow = true;
      wall.castShadow = true;
      this.worldRoot.add(wall);
      this.strataWalls.push({ geo, pts, beachVertIndices: idxs });
    });

    // Solid packed-subsoil bedrock slab sealing the diorama interior above the brass trim (prevents hollow metal tray look!)
    const bedrockTop = floorY + 0.27;
    const bedrockBot = floorY + 0.08;
    const bedrockH = Math.max(0.08, bedrockTop - bedrockBot);
    const bedrockSlab = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(0.2, m.width - 0.04), bedrockH, Math.max(0.2, m.depth - 0.04)),
      this.strataMat,
    );
    bedrockSlab.position.y = bedrockBot + bedrockH * 0.5;
    bedrockSlab.receiveShadow = true;
    this.worldRoot.add(bedrockSlab);

    // 3b. Engraved Brushed Gold Plaque mounted cleanly on the front-right (+X) sandy cutaway wall
    this.buildDioramaGoldPlaque(m);

    // 4. Unified Full-Footprint Volumetric Aquarium Glass Ocean (fills bays, trenches, channels & dug pits!)
    const waterDepth = m.depth - 0.02;
    this.waterTopCenterZ = 0;
    const waterSegX = this.isSoftwareGl
      ? Math.max(58, Math.min(78, Math.round(m.width * 2.8)))
      : Math.max(84, Math.min(120, Math.round(m.width * 4.0)));
    const waterSegZ = this.isSoftwareGl
      ? Math.max(48, Math.min(64, Math.round(waterDepth * 2.8)))
      : Math.max(70, Math.min(100, Math.round(waterDepth * 4.0)));
    this.waterTopGeo = new THREE.PlaneGeometry(m.width - 0.02, waterDepth, waterSegX, waterSegZ);
    this.waterTopGeo.rotateX(-Math.PI / 2);
    this.waterTopBasePos = new Float32Array(this.waterTopGeo.attributes.position.array);
    const depthArr = new Float32Array(this.waterTopGeo.attributes.position.count);
    const crestFoamArr = new Float32Array(this.waterTopGeo.attributes.position.count);
    const flowVelArr = new Float32Array(this.waterTopGeo.attributes.position.count * 2);
    const sedimentArr = new Float32Array(this.waterTopGeo.attributes.position.count);
    this.oceanGroundYCache = new Float32Array(depthArr.length);
    for (let i = 0; i < depthArr.length; i++) {
      const bx = this.waterTopBasePos[i * 3];
      const bz = this.waterTopBasePos[i * 3 + 2];
      const gy = this.effectiveGroundY(bx, bz);
      this.oceanGroundYCache[i] = gy;
      depthArr[i] = Math.max(0, this.waterHeightAt(bx, bz, this.elapsed) - gy);
    }
    this.waterTopGeo.setAttribute('aDepth', new THREE.BufferAttribute(depthArr, 1));
    this.waterTopGeo.setAttribute('aCrestFoam', new THREE.BufferAttribute(crestFoamArr, 1));
    this.waterTopGeo.setAttribute('aFlowVel', new THREE.BufferAttribute(flowVelArr, 2));
    this.waterTopGeo.setAttribute('aSediment', new THREE.BufferAttribute(sedimentArr, 1));
    const waterTopMesh = new THREE.Mesh(this.waterTopGeo, this.waterTopMat);
    waterTopMesh.position.set(0, 0, 0);
    waterTopMesh.receiveShadow = !this.isSoftwareGl;
    waterTopMesh.frustumCulled = false;
    waterTopMesh.renderOrder = 3;
    this.worldRoot.add(waterTopMesh);

    // All FOUR volumetric ocean cutaway side walls (front, back, left, right) locked 1:1 to waterTopGeo edges!
    const wStride = waterSegX + 1;
    const wFrontIdxs: number[] = [];
    const wBackIdxs: number[] = [];
    const wLeftIdxs: number[] = [];
    const wRightIdxs: number[] = [];
    const wFront: Array<[number, number]> = [];
    const wBack: Array<[number, number]> = [];
    const wLeft: Array<[number, number]> = [];
    const wRight: Array<[number, number]> = [];
    for (let ix = 0; ix <= waterSegX; ix++) {
      const fi = waterSegZ * wStride + ix;
      wFrontIdxs.push(fi);
      wFront.push([this.waterTopBasePos[fi * 3], this.waterTopBasePos[fi * 3 + 2]]);
    }
    for (let ix = waterSegX; ix >= 0; ix--) {
      const bi = ix;
      wBackIdxs.push(bi);
      wBack.push([this.waterTopBasePos[bi * 3], this.waterTopBasePos[bi * 3 + 2]]);
    }
    for (let iz = 0; iz <= waterSegZ; iz++) {
      const li = iz * wStride;
      wLeftIdxs.push(li);
      wLeft.push([this.waterTopBasePos[li * 3], this.waterTopBasePos[li * 3 + 2]]);
    }
    for (let iz = waterSegZ; iz >= 0; iz--) {
      const ri = iz * wStride + waterSegX;
      wRightIdxs.push(ri);
      wRight.push([this.waterTopBasePos[ri * 3], this.waterTopBasePos[ri * 3 + 2]]);
    }

    const rimLineMat = new THREE.LineBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.62,
    });
    this.rimLineMat = rimLineMat;
    const waterTopFn = (x: number, z: number) => this.waterHeightAt(x, z, this.elapsed);
    const waterBotFn = (x: number, z: number) =>
      Math.min(this.effectiveGroundY(x, z), this.waterHeightAt(x, z, this.elapsed));
    const waterWallDefs: Array<{
      pts: Array<[number, number]>;
      idxs: number[];
      nx: number;
      nz: number;
    }> = [
      { pts: wFront, idxs: wFrontIdxs, nx: 0, nz: 1 },
      { pts: wBack, idxs: wBackIdxs, nx: 0, nz: -1 },
      { pts: wLeft, idxs: wLeftIdxs, nx: -1, nz: 0 },
      { pts: wRight, idxs: wRightIdxs, nx: 1, nz: 0 },
    ];
    waterWallDefs.forEach(({ pts, idxs, nx, nz }) => {
      const gGeo = buildContourWallGeo(pts, waterTopFn, waterBotFn, 1.0);
      const wdArr = new Float32Array(pts.length * 2);
      const spanArr = new Float32Array(pts.length * 2);
      const nAttr = gGeo.attributes.normal as THREE.BufferAttribute;
      for (let i = 0; i < pts.length; i++) {
        const span = Math.max(0, waterTopFn(pts[i][0], pts[i][1]) - waterBotFn(pts[i][0], pts[i][1]));
        wdArr[i * 2] = 0;
        wdArr[i * 2 + 1] = Math.min(1, span / 2.4);
        spanArr[i * 2] = span;
        spanArr[i * 2 + 1] = span;
        nAttr.setXYZ(i * 2, nx, 0, nz);
        nAttr.setXYZ(i * 2 + 1, nx, 0, nz);
      }
      nAttr.needsUpdate = true;
      gGeo.setAttribute('aWallDepth', new THREE.BufferAttribute(wdArr, 1));
      gGeo.setAttribute('aColSpan', new THREE.BufferAttribute(spanArr, 1));
      const gm = new THREE.Mesh(gGeo, this.waterGlassMat);
      gm.renderOrder = 5;
      this.worldRoot.add(gm);

      const linePos = new Float32Array(pts.length * 3);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
      const rimLine = new THREE.Line(lineGeo, rimLineMat);
      rimLine.renderOrder = 5;
      this.worldRoot.add(rimLine);

      this.waterWalls.push({ geo: gGeo, pts, rimLine, topVertIndices: idxs, normalX: nx, normalZ: nz });
    });

    // Unified shader-driven shoreline foam replaces legacy straight foamStrip/foamBackStrip (no dry-land cutting!)
    // Full-footprint depth-masked underwater caustics overlay (fills bays, trenches & player-dug canals cleanly!)
    const cauGeo = new THREE.PlaneGeometry(m.width - 0.08, waterDepth - 0.08, 56, 44);
    cauGeo.rotateX(-Math.PI / 2);
    const cauPos = cauGeo.attributes.position as THREE.BufferAttribute;
    const cauDepthArr = new Float32Array(cauPos.count);
    this.causticsCenterZ = 0;
    this.causticsGeo = cauGeo;
    for (let i = 0; i < cauPos.count; i++) {
      const cx = cauPos.getX(i);
      const cz = cauPos.getZ(i);
      const gy = this.effectiveGroundY(cx, cz);
      const wy = this.calmWaterHeightAt(cx, cz, this.elapsed);
      cauPos.setY(i, gy + 0.048);
      cauDepthArr[i] = Math.max(0, wy - gy);
    }
    cauGeo.setAttribute('aCausticDepth', new THREE.BufferAttribute(cauDepthArr, 1));
    cauPos.needsUpdate = true;
    cauGeo.computeVertexNormals();
    this.causticsPlane = new THREE.Mesh(cauGeo, this.causticsMat);
    this.causticsPlane.position.set(0, 0, 0);
    this.causticsPlane.renderOrder = 2;
    this.worldRoot.add(this.causticsPlane);

    // On 'blank' preset, give a true empty flat sand canvas (no stranded sailboat/lighthouse/keep)!
    if (this.landscape === 'blank') {
      this.rebuildGridOutlines();
      this.initOrResetFluidGrid();
      return;
    }

    // 5. Main Sandcastle Keep (registered as wettable, erodible solid wave obstacle!)
    if (!this.deletedWorldObstacles.has('default_keep')) {
      const keepData = createMainKeepMesh(this.mats);
      const keepY = groundHeightAt(m.keepX, m.keepZ, m, this.landscape);
      keepData.group.position.set(m.keepX, keepY - 0.08, m.keepZ);
      this.keepFlags = keepData.flags;
      this.keepLanternLight = keepData.lanternLight;
      this.worldRoot.add(keepData.group);
      for (const sm of keepData.snowMeshes) sm.userData.baseScaleY = sm.scale.y;
      this.worldObstacles.push({
        id: 'default_keep',
        kind: 'keep',
        homeX: m.keepX,
        homeZ: m.keepZ,
        x: m.keepX,
        z: m.keepZ,
        driftX: 0,
        driftZ: 0,
        vx: 0,
        vz: 0,
        restTiltX: 0,
        restTiltZ: 0,
        restRotY: 0,
        toppled: false,
        mass: 8.2,
        radius: 3.55,
        halfW: 3.55,
        halfD: 2.35,
        solid: true,
        mesh: keepData.group,
        baseY: keepY - 0.08,
        baseScaleY: 1,
        wetness: 0,
        wetHeight: 0.4,
        waterStain: 0,
        erosion: 0,
        damage: 0,
        snowWash: 0,
        tiltAngle: 0,
        tiltVel: 0,
        hitShake: 0,
        wetSandMat: keepData.wetSandMat,
        wetSandDarkMat: keepData.wetSandDarkMat,
        wetUniforms: keepData.wetUniforms,
        wetBaseRing: keepData.wetBaseRing,
        meltAttachments: keepData.meltAttachments,
        snowMeshes: keepData.snowMeshes,
      });
    }

    // 6. Natural Perimeter Smooth Boulders, Palms, Coastal Shrubs, Lighthouse & Sailboat
    const rockCount = this.lushness === 'lush' ? 12 : 7;
    for (let i = 0; i < rockCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const isBack = i < 4;
      const rx = isBack
        ? THREE.MathUtils.lerp(-hw + 1.8, hw - 1.8, i / 3)
        : side * (hw - 1.25 - Math.random() * 1.1);
      const rz = isBack
        ? minZ + 1.1 + Math.random() * 1.2
        : THREE.MathUtils.lerp(minZ + 3.0, m.shoreZ - 0.4, Math.random());
      const r = 0.72 + Math.random() * 0.92;
      const hs = 0.6 + Math.random() * 0.42;
      if (this.deletedWorldObstacles.has(`default_rock_${i}`)) continue;
      const rockMat = this.mats.rock.clone();
      const rockDamageUniform = { value: 0 };
      this.applyRockCrackShader(rockMat, rockDamageUniform, i * 1.37 + 2.1);
      const baseHex = rockMat.color.getHex();
      const wetHex = rockMat.color.clone().multiplyScalar(0.46).getHex();
      const rockGroup = new THREE.Group();
      const gy = groundHeightAt(rx, rz, m, this.landscape);
      const baseRockY = gy + r * hs * 0.22 - 0.18;
      rockGroup.position.set(rx, baseRockY, rz);

      const rock = new THREE.Mesh(createSmoothRockGeo(r, i * 3 + 11), rockMat);
      rock.scale.set(1.22, hs, 1.0);
      rock.rotation.set(i * 0.16, i * 1.25, 0.08);
      rock.castShadow = true;
      rock.receiveShadow = true;
      rockGroup.add(rock);

      // Attach snow cap as a child of rockGroup so it moves/sinks seamlessly with the boulder!
      const snow = new THREE.Mesh(
        new THREE.SphereGeometry(r * 0.8, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.4),
        this.mats.snowCap,
      );
      snow.position.set(0, r * hs * 0.52, 0);
      snow.scale.set(1.16, 0.55, 0.96);
      snow.userData.baseScaleY = snow.scale.y;
      rockGroup.add(snow);
      this.worldRoot.add(rockGroup);

      this.worldObstacles.push({
        id: `default_rock_${i}`,
        kind: 'rock',
        homeX: rx,
        homeZ: rz,
        x: rx,
        z: rz,
        driftX: 0,
        driftZ: 0,
        vx: 0,
        vz: 0,
        restTiltX: 0,
        restTiltZ: 0,
        restRotY: 0,
        toppled: false,
        mass: 2.8 + r * 0.9,
        radius: r * 1.05,
        solid: true,
        mesh: rockGroup,
        baseY: baseRockY,
        baseScaleY: hs,
        wetness: 0,
        wetHeight: 0.5,
        waterStain: 0,
        erosion: 0,
        damage: 0,
        damageUniform: rockDamageUniform,
        snowWash: 0,
        tiltAngle: 0,
        tiltVel: 0,
        hitShake: 0,
        wetMat: rockMat,
        snowMeshes: [snow],
        baseHex,
        wetHex,
        baseRoughness: rockMat.roughness,
        wetRoughness: 0.78,
      });
    }

    // Palm Trees framing back & side dunes with arched alpha-cutout feathered fronds
    const palmSpots: Array<[number, number, number, number, boolean]> = [
      [-hw + 2.0, minZ + 2.3, 0.95, 0.5, false],
      [-hw + 1.6, m.keepZ + 1.6, 0.8, 1.1, true],
      [hw - 2.0, minZ + 2.4, 0.92, -0.8, false],
      [hw - 1.6, m.keepZ + 2.1, 0.76, -1.5, true],
    ];
    if (this.lushness === 'lush' && this.dioramaSize !== 'mini') {
      palmSpots.push([-hw + 3.8, minZ + 1.6, 0.72, 0.9, true]);
      palmSpots.push([hw - 3.9, minZ + 1.7, 0.78, -0.6, false]);
    }
    palmSpots.forEach(([x, z, s, rot, blossom], idx) => {
      if (this.deletedWorldObstacles.has(`default_palm_${idx}`)) return;
      const p = createPalmTree(this.mats, s, blossom, idx + 1);
      const py = groundHeightAt(x, z, m, this.landscape) - 0.08;
      p.group.position.set(x, py, z);
      p.group.rotation.y = rot;
      this.worldRoot.add(p.group);
      this.palms.push(p);
      this.worldObstacles.push({
        id: `default_palm_${idx}`,
        kind: 'palm',
        homeX: x,
        homeZ: z,
        x,
        z,
        driftX: 0,
        driftZ: 0,
        vx: 0,
        vz: 0,
        restTiltX: 0,
        restTiltZ: 0,
        restRotY: 0,
        toppled: false,
        mass: 1.5,
        radius: 0.62,
        solid: false,
        mesh: p.group,
        baseY: py,
        baseScaleY: s,
        baseRotY: rot,
        wetness: 0,
        wetHeight: 0.4,
        waterStain: 0,
        erosion: 0,
        damage: 0,
        tiltAngle: 0,
        tiltVel: 0,
        hitShake: 0,
        wetMaterials: p.wetMaterials,
        palmFronds: p.fronds,
        palmCrown: p.crown,
      });
    });

    // Organic Coastal Shrubs behind dunes & beside boulders
    const shrubCount = this.lushness === 'lush' ? (this.dioramaSize === 'large' || this.dioramaSize === 'custom' ? 10 : 8) : 4;
    for (let i = 0; i < shrubCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx =
        i < 4
          ? THREE.MathUtils.lerp(-hw + 2.2, hw - 2.2, i / 3)
          : side * (hw - 1.35 - Math.random() * 1.45);
      const sz =
        i < 4
          ? minZ + 2.2 + Math.random() * 1.1
          : THREE.MathUtils.lerp(minZ + 3.6, m.shoreZ - 1.8, Math.random());
      if (Math.abs(sx) < 4.2 && Math.abs(sz - m.keepZ) < 3.2) continue;
      const sc = 0.72 + Math.random() * 0.45;
      const sRotY = Math.random() * Math.PI * 2;
      if (this.deletedWorldObstacles.has(`default_shrub_${i}`)) continue;
      const shrubObj = createCoastalShrubMesh(this.mats, sc, i + 1);
      const sy = groundHeightAt(sx, sz, m, this.landscape) - 0.06;
      shrubObj.group.position.set(sx, sy, sz);
      shrubObj.group.rotation.y = sRotY;
      for (const sm of shrubObj.snowMeshes) sm.userData.baseScaleY = sm.scale.y;
      this.worldRoot.add(shrubObj.group);
      this.coastalShrubs.push(shrubObj.group);
      this.worldObstacles.push({
        id: `default_shrub_${i}`,
        kind: 'shrub',
        homeX: sx,
        homeZ: sz,
        x: sx,
        z: sz,
        driftX: 0,
        driftZ: 0,
        vx: 0,
        vz: 0,
        restTiltX: 0,
        restTiltZ: 0,
        restRotY: 0,
        toppled: false,
        mass: 1.15,
        radius: 0.72,
        solid: false,
        mesh: shrubObj.group,
        baseY: sy,
        baseScaleY: sc,
        baseRotY: sRotY,
        wetness: 0,
        wetHeight: 0.4,
        waterStain: 0,
        erosion: 0,
        damage: 0,
        snowWash: 0,
        tiltAngle: 0,
        tiltVel: 0,
        hitShake: 0,
        wetMaterials: shrubObj.wetMaterials,
        snowMeshes: shrubObj.snowMeshes,
      });
    }

    // Mini Lighthouse perched on right rocky bluff edge (solid wettable wave breaker!)
    if (!this.deletedWorldObstacles.has('default_lighthouse')) {
      const lh = createLighthouse(this.mats, this.isSoftwareGl);
      const lhx = hw - 1.95;
      const lhz = m.shoreZ - 1.4;
      const lhy = groundHeightAt(lhx, lhz, m, this.landscape) - 0.12;
      lh.group.position.set(lhx, lhy, lhz);
      lh.group.rotation.y = -0.65;
      lh.group.scale.setScalar(0.88);
      this.worldRoot.add(lh.group);
      this.lighthouseBeam = lh.beamPivot;
      this.lighthouseLight = lh.beaconLight;
      this.lighthouseSpot = lh.spotLight;
      const lhDamageUniform = { value: 0 };
      this.applyRockCrackShader(lh.baseRockMat, lhDamageUniform, 9.7);
      this.worldObstacles.push({
        id: 'default_lighthouse',
        kind: 'lighthouse',
        homeX: lhx,
        homeZ: lhz,
        x: lhx,
        z: lhz,
        driftX: 0,
        driftZ: 0,
        vx: 0,
        vz: 0,
        restTiltX: 0,
        restTiltZ: 0,
        restRotY: 0,
        toppled: false,
        mass: 6.2,
        radius: 1.78,
        solid: true,
        mesh: lh.group,
        baseY: lhy,
        baseScaleY: 0.88,
        baseRotY: -0.65,
        wetness: 0,
        wetHeight: 0.5,
        waterStain: 0,
        erosion: 0,
        damage: 0,
        damageUniform: lhDamageUniform,
        tiltAngle: 0,
        tiltVel: 0,
        hitShake: 0,
        wetMat: lh.baseRockMat,
        wetMaterials: lh.wetMaterials,
        baseHex: lh.baseRockMat.color.getHex(),
        wetHex: lh.baseRockMat.color.clone().multiplyScalar(0.45).getHex(),
        baseRoughness: lh.baseRockMat.roughness,
        wetRoughness: 0.8,
      });
    }
    for (const obs of this.worldObstacles) {
      this.attachFoamCollar(obs);
    }

    // Mini wooden sailboat with live wave push, roll/pitch, hull/deck/mast/sail wetness & wake!
    if (!this.deletedWorldObstacles.has('default_sailboat')) {
      const sb = createSailboat(this.mats);
      this.sailboat = sb.group;
      this.sailboatHullMat = sb.hullMat;
      this.sailboatWetMaterials = sb.wetMaterials;
      this.sailboatSailMesh = sb.sailMesh;
      this.sailboatPennantMesh = sb.pennantMesh;
      this.boatWakeTimer = 0;
      this.boatHomeX = -hw * 0.42;
      this.boatHomeZ = maxZ - Math.min(2.6, waterDepth * 0.24);
      this.boatX = this.boatHomeX;
      this.boatZ = this.boatHomeZ;
      this.boatVx = 0;
      this.boatVz = 0;
      this.boatRollVel = 0;
      this.boatPitchVel = 0;
      this.boatWetness = 0;
      this.boatYaw = 0.78;
      this.sailboat.position.set(this.boatX, m.waterLevel + 0.02, this.boatZ);
      this.sailboat.rotation.y = this.boatYaw;
      this.worldRoot.add(this.sailboat);

      // Sun-projected shallow seabed shadow disc under floating sailboat!
      const boatShMat = new THREE.MeshBasicMaterial({
        alphaMap: this.textures.shadowBlobAlpha,
        color: 0x091d2f,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      this.boatShadowMesh = new THREE.Mesh(this.shadowBlobGeo, boatShMat);
      this.boatShadowMesh.scale.set(2.1, 1, 3.0);
      this.boatShadowMesh.renderOrder = 2;
      this.worldRoot.add(this.boatShadowMesh);
    }

    // Swimming colorful underwater fish school inside the coastal water volume!
    const fishPalette = [0xf28b3d, 0xf2c94c, 0x56b9d0, 0xe86b66, 0x84c96b];
    const fishCount = this.lushness === 'lush' ? 8 : 5;
    for (let i = 0; i < fishCount; i++) {
      const f = createFishMesh(fishPalette[i % fishPalette.length]);
      const fx = (Math.random() - 0.5) * (m.width - 3.6);
      const fz = THREE.MathUtils.lerp(m.shoreZ + 1.2, maxZ - 1.1, Math.random());
      const gy = this.effectiveGroundY(fx, fz);
      const fy = Math.max(gy + 0.28, m.waterLevel - 0.35 - Math.random() * 0.45);
      f.group.position.set(fx, fy, fz);
      f.group.scale.setScalar(0.85 + Math.random() * 0.55);
      this.worldRoot.add(f.group);

      const fShMat = new THREE.MeshBasicMaterial({
        alphaMap: this.textures.shadowBlobAlpha,
        color: 0x081a28,
        transparent: true,
        opacity: this.isSoftwareGl ? 0.36 : 0.16,
        depthWrite: false,
      });
      const fShadow = new THREE.Mesh(this.shadowBlobGeo, fShMat);
      fShadow.scale.set(0.45, 1, 0.78);
      fShadow.renderOrder = 2;
      this.worldRoot.add(fShadow);

      this.fishes.push({
        group: f.group,
        tailPivot: f.tailPivot,
        shadowMesh: fShadow,
        x: fx,
        z: fz,
        y: fy,
        angle: Math.random() * Math.PI * 2,
        speed: 0.65 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 1.5 + Math.random() * 2.5,
      });
    }

    // 7. Instanced Living Flora: Curved Alpha-Cutout Grass Tufts, Underwater Kelp, Loose Physics Props & Ambient Fauna!
    this.buildLivingInstancedFlora(m);
    this.buildLooseShoreProps(m);
    this.buildAmbientLivingFauna(m);

    // 8. Build Tile Grid Outlines matching `this.grid`
    this.rebuildGridOutlines();
    // 9. Initialize unified 2D shallow-water fluid grid with all obstacles & seabed heights
    this.initOrResetFluidGrid();
  }

  private initOrResetFluidGrid(): void {
    const m = this.metrics;
    const nx = this.isSoftwareGl ? 56 : 80;
    const nz = this.isSoftwareGl ? 48 : 68;
    this.fluidGrid = new FluidGrid2D({
      minX: -m.halfW,
      maxX: m.halfW,
      minZ: m.minZ,
      maxZ: m.maxZ,
      nx,
      nz,
    });
    this.syncFluidObstacles();
    this.fluidGrid.resetToSeaLevel(m.waterLevel + this.seaLevelOffset);
    this.fluidObstacleDirty = false;
  }

  private syncFluidObstacles(): void {
    const fg = this.fluidGrid;
    if (!fg) return;
    const m = this.metrics;
    const liveWaterY = m.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset;
    fg.beginObstacleSync((x, z) => {
      // Allow waves & currents to pass beneath hollow 3D sand arches/tunnels instead of treating them as solid dams!
      if (this.voxelSand?.isFullTerrain() && this.voxelSand.isArchHollowAt(x, z, liveWaterY)) {
        return Math.min(liveWaterY - 0.14, groundHeightAt(x, z, m, this.landscape));
      }
      return this.effectiveGroundY(x, z);
    });

    // World obstacles: solid rocks/keep/lighthouse create dry wave shadows & reflect; foliage applies permeable drag!
    for (const obs of this.worldObstacles) {
      if (obs.kind === 'keep' && obs.solid) {
        fg.stampSolidBox(obs.x, obs.z, (obs.halfW ?? obs.radius) * 0.92, (obs.halfD ?? obs.radius) * 0.92);
      } else if (obs.solid) {
        fg.stampSolidCircle(obs.x, obs.z, Math.max(0.45, obs.radius * 0.88));
      } else {
        fg.stampPermeableCircle(obs.x, obs.z, Math.max(0.4, obs.radius * 0.95), 0.48);
      }
    }

    const solidKinds = new Set<BuildableKind>([
      'wall',
      'breakwater',
      'tower',
      'castle_gate',
      'castle_bridge',
      'castle_fort',
      'turret',
      'rockprop',
      'reef_rock',
    ]);
    const permeableKinds = new Set<BuildableKind>([
      'tree',
      'coastal_pine',
      'bush',
      'hibiscus_bush',
      'sea_oat',
      'grass',
      'driftwood',
    ]);

    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.collapsed) continue;
      const cx = cell.x + cell.permPushX;
      const cz = cell.z + cell.permPushZ;
      if (solidKinds.has(cell.kind)) {
        fg.stampSolidBox(cx, cz, m.cellSize * 0.48, m.cellSize * 0.48);
      } else if (cell.kind === 'sluice_gate' && !this.sluiceOpenIds.has(cell.id)) {
        // Closed sluice gate dams water cleanly until clicked open!
        fg.stampSolidBox(cx, cz, m.cellSize * 0.48, m.cellSize * 0.28);
      } else if (permeableKinds.has(cell.kind)) {
        fg.stampPermeableCircle(cx, cz, m.cellSize * 0.56, 0.46);
      }
      if (cell.kind === 'umbrella' || cell.kind === 'beach_cabana') {
        fg.stampShadeCircle(cx, cz, cell.kind === 'beach_cabana' ? 2.2 : 1.75, 0.85);
      }
    }

    for (const fp of this.freeProps) {
      if (fp.suspended || fp.isAirborne || fp.hp <= 0) continue;
      if (solidKinds.has(fp.kind)) {
        fg.stampSolidCircle(fp.x, fp.z, Math.max(0.38, 0.55 * fp.scale));
      } else if (fp.kind === 'sluice_gate' && !this.sluiceOpenIds.has(fp.id)) {
        fg.stampSolidBox(fp.x, fp.z, 0.65 * fp.scale, 0.35 * fp.scale);
      } else if (permeableKinds.has(fp.kind)) {
        fg.stampPermeableCircle(fp.x, fp.z, Math.max(0.4, 0.62 * fp.scale), 0.42);
      }
      if (fp.kind === 'umbrella' || fp.kind === 'beach_cabana') {
        fg.stampShadeCircle(fp.x, fp.z, (fp.kind === 'beach_cabana' ? 2.2 : 1.75) * fp.scale, 0.85);
      }
    }

    fg.endObstacleSync();
    this.fluidObstacleDirty = false;

    // Rebuild multi-zone micro-pebbles when any base-framed structure/obstacle changes
    let pebHash = this.worldObstacles.length * 31 + this.landscape.length * 13;
    for (const cell of this.grid) {
      if (cell.kind !== 'empty' && !cell.collapsed && this.baseStructKinds.has(cell.kind)) {
        pebHash = (pebHash * 31 + Math.round((cell.x + cell.permPushX) * 10) + Math.round((cell.z + cell.permPushZ) * 17)) | 0;
      }
    }
    for (const fp of this.freeProps) {
      if (!fp.suspended && !fp.isAirborne && fp.hp > 0 && this.baseStructKinds.has(fp.kind)) {
        pebHash = (pebHash * 31 + Math.round(fp.x * 10) + Math.round(fp.z * 17) + Math.round(fp.scale * 13)) | 0;
      }
    }
    if (this.pebBaseDirty || pebHash !== this.lastPebStructHash) {
      this.lastPebStructHash = pebHash;
      this.rebuildMicroPebbles();
    }
  }

  private getPebblePalettes(): { matte: number[]; seabed: number[] } {
    switch (this.sandPalette) {
      case 'volcanic':
        return {
          matte: [0x1c1b1a, 0x2a2826, 0x3b3937, 0x524f4b, 0x6f6b64],
          seabed: [0x181919, 0x242626, 0x333534, 0x464847, 0x5a5c5a],
        };
      case 'coral':
        return {
          matte: [0x6e6459, 0x8d8376, 0xb2a99c, 0xd4ccc0, 0xe8e2d7],
          seabed: [0x534e49, 0x6b655d, 0x8a8277, 0xa89f92, 0xc3bab0],
        };
      case 'golden':
        return {
          matte: [0x52402d, 0x6e563b, 0x8f724d, 0xb29368, 0xcfb68e],
          seabed: [0x3b3126, 0x504131, 0x67543f, 0x816a50, 0x9b8366],
        };
      case 'pebble':
        return {
          matte: [0x363330, 0x4e4a45, 0x6c665d, 0x918a7f, 0xbab2a5],
          seabed: [0x2e2c2a, 0x423f3b, 0x5a5650, 0x736d65, 0x8e887e],
        };
      default:
        return {
          matte: [0x3d342b, 0x524538, 0x6d5c48, 0x8a7459, 0xb8a384],
          seabed: [0x302e28, 0x413e36, 0x555146, 0x6b6659, 0x867e6d],
        };
    }
  }

  private rebuildMicroPebbles(): void {
    const mesh = this.pebInstanced;
    if (!mesh) return;
    const m = this.metrics;
    const hw = m.halfW;
    const maxCount = mesh.instanceMatrix.count;
    this.pebData = [];

    // Deterministic mulberry32 PRNG so pebbles stay stable across structure updates
    let seed = (this.dioramaSize.charCodeAt(0) * 7919 + this.landscape.charCodeAt(0) * 104729 + Math.round(m.halfW * 131)) >>> 0;
    const rand = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const { matte: mattePalette, seabed: seabedPalette } = this.getPebblePalettes();
    const heavyStructKinds = new Set<BuildableKind>([
      'stone_chapel',
      'brick_house',
      'mini_lighthouse',
      'castle_fort',
      'castle_gate',
      'tower',
      'breakwater',
      'boulder_cluster',
      'reef_rock',
      'mossy_arch',
    ]);
    const fineStructKinds = new Set<BuildableKind>([
      'sand_stairs',
      'stone_lantern',
      'tiki_torch',
      'wind_chime',
      'stepping_path',
      'sea_anchor',
    ]);

    let idx = 0;
    const slopeEps = 0.22;
    _dummy.rotation.order = 'YXZ';
    const pushPebble = (
      px: number,
      pz: number,
      scale: number,
      palette: number[],
      elevOffset = 0.015,
    ): boolean => {
      if (idx >= maxCount) return false;
      if (Math.abs(px) > hw - 0.35 || pz < m.minZ + 0.35 || pz > m.maxZ - 0.35) return false;
      const py = this.effectiveGroundY(px, pz);
      const hx = this.effectiveGroundY(px + slopeEps, pz) - this.effectiveGroundY(px - slopeEps, pz);
      const hz = this.effectiveGroundY(px, pz + slopeEps) - this.effectiveGroundY(px, pz - slopeEps);
      if (Math.hypot(hx, hz) / (slopeEps * 2) > 0.72 || this.voxelSand?.isOverhangAt(px, pz)) {
        return false;
      }
      const slopeX = THREE.MathUtils.clamp(Math.atan2(hz, slopeEps * 2), -0.38, 0.38);
      const slopeZ = THREE.MathUtils.clamp(-Math.atan2(hx, slopeEps * 2), -0.38, 0.38);
      const rotX = (rand() - 0.5) * 0.28;
      const rotY = rand() * Math.PI * 2;
      const rotZ = (rand() - 0.5) * 0.28;
      const elongX = 1.08 + rand() * 0.42;
      const flatY = 0.34 + rand() * 0.22;
      _dummy.position.set(px, py + elevOffset, pz);
      _dummy.rotation.set(rotX + slopeX * 0.72, rotY, rotZ + slopeZ * 0.72);
      _dummy.scale.set(scale * elongX, scale * flatY, scale);
      _dummy.updateMatrix();
      mesh.setMatrixAt(idx, _dummy.matrix);
      _color.setHex(palette[Math.floor(rand() * palette.length)]);
      const shade = 0.88 + rand() * 0.22;
      _color.multiplyScalar(shade);
      mesh.setColorAt(idx, _color);
      this.pebData.push({ x: px, z: pz, rotX, rotY, rotZ, scale, elongX, flatY });
      idx++;
      return true;
    };

    // Zone 1: Mass-proportional pebble framing around bases of placed buildings & coastal props
    const maxStructPebbles = Math.floor(maxCount * 0.56);
    for (const cell of this.grid) {
      if (idx >= maxStructPebbles) break;
      if (cell.kind === 'empty' || cell.collapsed || !this.baseStructKinds.has(cell.kind)) continue;
      const cx = cell.x + cell.permPushX;
      const cz = cell.z + cell.permPushZ;
      const isHeavy = heavyStructKinds.has(cell.kind);
      const isFine = fineStructKinds.has(cell.kind);
      const count = isHeavy ? 6 + Math.floor(rand() * 2) : isFine ? 3 + Math.floor(rand() * 2) : 4 + Math.floor(rand() * 2);
      const sizeBase = isHeavy ? 0.42 : isFine ? 0.25 : 0.32;
      const sizeSpan = isHeavy ? 0.54 : isFine ? 0.32 : 0.46;
      const radMin = isHeavy ? 0.54 : isFine ? 0.36 : 0.46;
      for (let k = 0; k < count && idx < maxStructPebbles; k++) {
        const ang = (k / count) * Math.PI * 2 + (rand() - 0.5) * 0.9;
        const rad = m.cellSize * (radMin + rand() * 0.28);
        const s = sizeBase + rand() * sizeSpan;
        pushPebble(cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad, s, mattePalette, 0.012);
      }
    }
    for (const fp of this.freeProps) {
      if (idx >= maxStructPebbles) break;
      if (fp.suspended || fp.isAirborne || fp.hp <= 0 || !this.baseStructKinds.has(fp.kind)) continue;
      const isHeavy = heavyStructKinds.has(fp.kind);
      const isFine = fineStructKinds.has(fp.kind);
      const count = isHeavy ? 5 : isFine ? 3 : 4;
      const sizeBase = isHeavy ? 0.40 : isFine ? 0.25 : 0.32;
      const sizeSpan = isHeavy ? 0.52 : isFine ? 0.30 : 0.44;
      for (let k = 0; k < count && idx < maxStructPebbles; k++) {
        const ang = rand() * Math.PI * 2;
        const rad = fp.scale * ((isHeavy ? 0.52 : isFine ? 0.34 : 0.44) + rand() * 0.34);
        const s = sizeBase + rand() * sizeSpan;
        pushPebble(fp.x + Math.cos(ang) * rad, fp.z + Math.sin(ang) * rad, s, mattePalette, 0.012);
      }
    }

    // Zone 2: Ring around world obstacles (keep, lighthouse, coastal rocks)
    for (const obs of this.worldObstacles) {
      if (idx >= maxCount) break;
      const baseR = obs.kind === 'keep' ? Math.max(obs.halfW ?? obs.radius, obs.halfD ?? obs.radius) : obs.radius;
      const count = obs.kind === 'keep' ? 12 : obs.solid ? 6 : 3;
      for (let k = 0; k < count && idx < maxCount; k++) {
        const ang = (k / count) * Math.PI * 2 + (rand() - 0.5) * 0.65;
        const rad = baseR + 0.14 + rand() * 0.62;
        const s = 0.40 + rand() * 0.56;
        pushPebble(obs.x + Math.cos(ang) * rad, obs.z + Math.sin(ang) * rad, s, mattePalette, 0.016);
      }
    }

    // Zone 3: Natural curved shoreline & swash wrack-line pebbles hugging shorelineZAt(x)!
    const wrackTarget = Math.floor(maxCount * 0.72);
    let tries = 0;
    while (idx < wrackTarget && tries < maxCount * 5) {
      tries++;
      const px = (rand() - 0.5) * (hw * 2 - 1.0);
      const curveZ = this.shorelineZAt(px, 0);
      // Tightly hug the curved wave/swash edge with natural organic spread
      const offset = (rand() - 0.55) * 1.15 + (rand() - 0.5) * 0.45;
      const pz = curveZ + offset;
      if (pz < m.minZ + 0.45 || pz > m.maxZ - 0.45) continue;
      const insideSolidObs = this.worldObstacles.some((obs) => {
        if (!obs.solid) return false;
        if (obs.kind === 'keep') {
          return (
            Math.abs(px - obs.x) < (obs.halfW ?? obs.radius) + 0.35 &&
            Math.abs(pz - obs.z) < (obs.halfD ?? obs.radius) + 0.35
          );
        }
        return Math.hypot(px - obs.x, pz - obs.z) < obs.radius + 0.28;
      });
      if (insideSolidObs) continue;
      // Slightly smaller crisp granules right along the swash line, occasional medium rounded pebbles
      const s = rand() < 0.72 ? 0.20 + rand() * 0.30 : 0.44 + rand() * 0.48;
      pushPebble(px, pz, s, pz > curveZ + 0.08 ? seabedPalette : mattePalette, 0.011);
    }

    // Zone 3b: Organic dry beach micro-pebble & sand granule clusters (matches sunlit beach realism)
    const dryTarget = Math.floor(maxCount * 0.88);
    tries = 0;
    while (idx < dryTarget && tries < maxCount * 4) {
      tries++;
      const cx = (rand() - 0.5) * (hw * 2 - 1.6);
      const curveZ = this.shorelineZAt(cx, 0);
      const cz = THREE.MathUtils.lerp(m.minZ + 1.0, Math.max(m.minZ + 1.6, curveZ - 0.7), rand());
      const clusterCount = 2 + Math.floor(rand() * 4);
      for (let c = 0; c < clusterCount && idx < dryTarget; c++) {
        const ang = rand() * Math.PI * 2;
        const rad = 0.08 + rand() * 0.58;
        const px = cx + Math.cos(ang) * rad;
        const pz = cz + Math.sin(ang) * rad;
        const insideSolidObs = this.worldObstacles.some((obs) => {
          if (!obs.solid) return false;
          if (obs.kind === 'keep') {
            return (
              Math.abs(px - obs.x) < (obs.halfW ?? obs.radius) + 0.35 &&
              Math.abs(pz - obs.z) < (obs.halfD ?? obs.radius) + 0.35
            );
          }
          return Math.hypot(px - obs.x, pz - obs.z) < obs.radius + 0.28;
        });
        if (insideSolidObs) continue;
        const s = rand() < 0.78 ? 0.16 + rand() * 0.24 : 0.36 + rand() * 0.40;
        pushPebble(px, pz, s, mattePalette, 0.009);
      }
    }

    // Zone 4: Shallow underwater seabed pebbles visible through crystal-clear lagoon glass
    tries = 0;
    while (idx < maxCount && tries < maxCount * 4) {
      tries++;
      const px = (rand() - 0.5) * (hw * 2 - 1.1);
      const curveZ = this.shorelineZAt(px, 0);
      const span = Math.max(1.2, m.maxZ - curveZ - 0.8);
      const pz = curveZ + 0.35 + rand() * Math.min(span, 6.8);
      if (pz > m.maxZ - 0.55) continue;
      const s = 0.34 + rand() * 0.62;
      pushPebble(px, pz, s, seabedPalette, 0.011);
    }

    mesh.count = idx;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    this.pebBaseDirty = false;
  }

  private buildAmbientLivingFauna(m: DioramaMetrics): void {
    const hw = m.halfW;
    const minZ = m.minZ;
    const maxZ = m.maxZ;
    const isLush = this.lushness === 'lush';
    const makeShadow = (sx: number, sz: number, opacity = 0.34) => {
      const shMat = new THREE.MeshBasicMaterial({
        alphaMap: this.textures.shadowBlobAlpha,
        color: 0x0a1c28,
        transparent: true,
        opacity: this.isSoftwareGl ? opacity : opacity * 0.44,
        depthWrite: false,
      });
      const sh = new THREE.Mesh(this.shadowBlobGeo, shMat);
      sh.scale.set(sx, 1, sz);
      sh.renderOrder = 2;
      this.worldRoot.add(sh);
      return sh;
    };

    // 1. Sea Turtles (adult swimming) & Baby Hatchlings (crawling toward surf!)
    const turtleCount = isLush ? 2 : 1;
    for (let i = 0; i < turtleCount; i++) {
      const isHatchling = i === 1 && isLush;
      const built = createSeaTurtleMesh(this.mats, isHatchling);
      const tx = (i % 2 === 0 ? -1 : 1) * (hw * 0.32 + Math.random() * 1.4);
      const tz = isHatchling
        ? m.shoreZ - 0.85 - Math.random() * 0.8
        : THREE.MathUtils.lerp(m.shoreZ + 1.8, maxZ - 1.4, 0.4 + Math.random() * 0.45);
      const gy = this.effectiveGroundY(tx, tz);
      const ty = isHatchling ? gy + 0.03 : Math.max(gy + 0.25, m.waterLevel - 0.32);
      built.group.position.set(tx, ty, tz);
      this.worldRoot.add(built.group);
      this.ambientFauna.push({
        kind: 'sea_turtle',
        group: built.group,
        shadowMesh: makeShadow(isHatchling ? 0.55 : 1.05, isHatchling ? 0.72 : 1.25, 0.34),
        homeX: tx,
        homeZ: tz,
        x: tx,
        z: tz,
        y: ty,
        angle: isHatchling ? 0 : Math.random() * Math.PI * 2,
        speed: isHatchling ? 0.22 : 0.45,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 2 + Math.random() * 3,
        startleTimer: 0,
        isHatchling,
        turtleFlippers: built.flippers,
      });
    }

    // 2. Friendly Coastal Hermit Crabs scurrying along the wet swash line
    const hermitCount = isLush ? 4 : 2;
    for (let i = 0; i < hermitCount; i++) {
      const built = createHermitCrabMesh(this.mats);
      const hx = THREE.MathUtils.lerp(-hw + 2.2, hw - 2.2, (i + 0.5) / hermitCount) + (Math.random() - 0.5) * 0.8;
      const hz = m.shoreZ - 0.65 - Math.random() * 1.1;
      const hy = this.effectiveGroundY(hx, hz) + 0.02;
      built.group.position.set(hx, hy, hz);
      this.worldRoot.add(built.group);
      this.ambientFauna.push({
        kind: 'hermit_crab',
        group: built.group,
        shadowMesh: makeShadow(0.58, 0.62, 0.28),
        homeX: hx,
        homeZ: hz,
        x: hx,
        z: hz,
        y: hy,
        angle: Math.random() * Math.PI * 2,
        speed: 0.26 + Math.random() * 0.14,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 1.5 + Math.random() * 2.5,
        startleTimer: 0,
        hermitBody: built.bodyGroup,
        hermitClaws: built.claws,
      });
    }

    // 3. Butterflies & Dragonflies fluttering around coastal palms & shrubs (daytime!)
    const flyHosts = this.worldObstacles.filter((o) => o.kind === 'palm' || o.kind === 'shrub');
    const flyCount = Math.min(isLush ? 6 : 3, Math.max(2, flyHosts.length));
    for (let i = 0; i < flyCount; i++) {
      const host = flyHosts[i % Math.max(1, flyHosts.length)];
      const isDragonfly = i % 3 === 2;
      const built = createButterflyOrDragonflyMesh(this.mats, isDragonfly);
      const bx = host ? host.x : (Math.random() - 0.5) * (m.width * 0.6);
      const bz = host ? host.z : THREE.MathUtils.lerp(minZ + 2.2, m.shoreZ - 1.5, Math.random());
      const by = this.effectiveGroundY(bx, bz) + (isDragonfly ? 1.15 : 1.55);
      built.group.position.set(bx, by, bz);
      this.worldRoot.add(built.group);
      this.ambientFauna.push({
        kind: isDragonfly ? 'dragonfly' : 'butterfly',
        group: built.group,
        shadowMesh: makeShadow(0.32, 0.32, 0.18),
        homeX: bx,
        homeZ: bz,
        x: bx,
        z: bz,
        y: by,
        angle: Math.random() * Math.PI * 2,
        speed: isDragonfly ? 1.35 : 0.72,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 2,
        startleTimer: 0,
        insectWings: built.wings,
      });
    }

    // 4. Deep-water Bioluminescent Jellyfish & Gliding Manta Ray
    const jellyPalette = [0x7fd6f5, 0xf29ad4, 0xa6a8ff];
    const jellyCount = isLush ? 3 : 2;
    for (let i = 0; i < jellyCount; i++) {
      const built = createJellyfishMesh(jellyPalette[i % jellyPalette.length]);
      const jx = (Math.random() - 0.5) * (m.width - 4.0);
      const jz = THREE.MathUtils.lerp(m.shoreZ + 2.2, maxZ - 1.3, 0.35 + Math.random() * 0.6);
      const gy = this.effectiveGroundY(jx, jz);
      const jy = Math.max(gy + 0.55, m.waterLevel - 0.45);
      built.group.position.set(jx, jy, jz);
      this.worldRoot.add(built.group);
      this.ambientFauna.push({
        kind: 'jellyfish',
        group: built.group,
        homeX: jx,
        homeZ: jz,
        x: jx,
        z: jz,
        y: jy,
        angle: Math.random() * Math.PI * 2,
        speed: 0.16,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 3,
        startleTimer: 0,
        jellyBell: built.bell,
        jellyTentacles: built.tentacles,
        jellyMat: built.glowMat,
      });
    }

    const rayBuilt = createMantaRayMesh();
    const rx = (Math.random() - 0.5) * (m.width * 0.5);
    const rz = THREE.MathUtils.lerp(m.shoreZ + 2.5, maxZ - 1.6, 0.65);
    const ry = Math.max(this.effectiveGroundY(rx, rz) + 0.32, m.waterLevel - 0.55);
    rayBuilt.group.position.set(rx, ry, rz);
    this.worldRoot.add(rayBuilt.group);
    this.ambientFauna.push({
      kind: 'manta_ray',
      group: rayBuilt.group,
      shadowMesh: makeShadow(1.6, 1.25, 0.34),
      homeX: rx,
      homeZ: rz,
      x: rx,
      z: rz,
      y: ry,
      angle: Math.random() * Math.PI * 2,
      speed: 0.52,
      phase: Math.random() * Math.PI * 2,
      turnTimer: 2.5,
      startleTimer: 0,
      rayWings: rayBuilt.wings,
    });

    // 5. Living Opening/Closing Bivalve Clams & Slow-Creeping Starfish in the wet zone
    const clamCount = isLush ? 4 : 2;
    for (let i = 0; i < clamCount; i++) {
      const built = createLivingClamMesh(this.mats);
      const cx = (Math.random() - 0.5) * (m.width - 3.6);
      const cz = m.shoreZ + (Math.random() - 0.35) * 1.4;
      const cy = this.effectiveGroundY(cx, cz) + 0.01;
      built.group.position.set(cx, cy, cz);
      built.group.rotation.y = Math.random() * Math.PI * 2;
      this.worldRoot.add(built.group);
      this.ambientFauna.push({
        kind: 'living_clam',
        group: built.group,
        homeX: cx,
        homeZ: cz,
        x: cx,
        z: cz,
        y: cy,
        angle: built.group.rotation.y,
        speed: 0,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 0,
        startleTimer: 0,
        clamLid: built.topLid,
      });
    }

    const starCount = isLush ? 3 : 2;
    for (let i = 0; i < starCount; i++) {
      const sg = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0xf27d52 : 0xe9b44c,
        roughness: 0.56,
      });
      for (let a = 0; a < 5; a++) {
        const ang = (a / 5) * Math.PI * 2;
        const arm = new THREE.Mesh(createBeveledCone(0.085, 0.34, 7), sMat);
        arm.rotation.x = Math.PI / 2;
        arm.rotation.z = -ang;
        arm.position.set(Math.sin(ang) * 0.14, 0.04, Math.cos(ang) * 0.14);
        arm.castShadow = true;
        sg.add(arm);
      }
      const center = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), sMat);
      center.scale.set(1, 0.55, 1);
      center.position.y = 0.045;
      sg.add(center);
      const sx = (Math.random() - 0.5) * (m.width - 3.6);
      const sz = m.shoreZ + (Math.random() - 0.45) * 1.4;
      const sy = this.effectiveGroundY(sx, sz) + 0.01;
      sg.position.set(sx, sy, sz);
      this.worldRoot.add(sg);
      this.ambientFauna.push({
        kind: 'starfish',
        group: sg,
        homeX: sx,
        homeZ: sz,
        x: sx,
        z: sz,
        y: sy,
        angle: Math.random() * Math.PI * 2,
        speed: 0.032,
        phase: Math.random() * Math.PI * 2,
        turnTimer: 3 + Math.random() * 4,
        startleTimer: 0,
      });
    }
  }

  private buildLooseShoreProps(m: DioramaMetrics): void {
    const count = this.lushness === 'lush' ? 28 : 16;
    const kinds: Array<'pebble' | 'driftwood' | 'shell'> = ['pebble', 'driftwood', 'shell'];
    for (let i = 0; i < count; i++) {
      const kind = kinds[i % 3];
      const px = (Math.random() - 0.5) * (m.width - 2.0);
      const pz = THREE.MathUtils.lerp(m.shoreZ - 2.4, m.shoreZ + 1.4, Math.random());
      const built = createLooseShorePropMesh(kind, this.mats, i + 1);
      const rotY = Math.random() * Math.PI * 2;
      const sinkOffset = kind === 'pebble' ? -0.032 : kind === 'driftwood' ? -0.024 : -0.018;
      built.group.position.set(px, this.effectiveGroundY(px, pz) + sinkOffset, pz);
      built.group.rotation.y = rotY;
      this.worldRoot.add(built.group);

      // Distinct physical profiles: heavy stone pebbles vs tumbling shells vs buoyant driftwood
      const phys =
        kind === 'pebble'
          ? { size: 0.22, mass: 2.6, buoyancy: 0.0, drag: 5.5, erodeRate: 0.03 }
          : kind === 'driftwood'
            ? { size: 0.38, mass: 0.65, buoyancy: 1.0, drag: 2.1, erodeRate: 0.08 }
            : { size: 0.2, mass: 0.85, buoyancy: 0.55, drag: 2.8, erodeRate: 0.14 };

      this.looseProps.push({
        kind,
        x: px,
        z: pz,
        vx: 0,
        vz: 0,
        rotY,
        vRot: 0,
        size: phys.size,
        mass: phys.mass,
        buoyancy: phys.buoyancy,
        drag: phys.drag,
        erodeRate: phys.erodeRate,
        rollAngle: 0,
        pitchAngle: 0,
        wetness: 0,
        erosion: 0,
        baseScale: 1,
        mesh: built.group,
        mat: built.mat,
        baseHex: built.baseHex,
        wetHex: built.wetHex,
        baseRoughness: built.baseRoughness,
        wetRoughness: built.wetRoughness,
      });
    }
  }

  private buildLivingInstancedFlora(m: DioramaMetrics): void {
    const grassCount = this.lushness === 'lush' ? 88 : 50;
    if (!this.grassTuftGeo) {
      this.grassTuftGeo = createCurvedGrassTuftGeo();
      this.sharedGeoSet.add(this.grassTuftGeo);
    }
    this.grassInstanced = new THREE.InstancedMesh(
      this.grassTuftGeo,
      this.mats.grassTuftMat,
      grassCount,
    );
    this.grassInstanced.castShadow = !this.isSoftwareGl;
    this.grassInstanced.frustumCulled = false;

    const edgeX = (m.cols * m.cellSize) / 2 + 0.25;
    let placed = 0;
    let tries = 0;
    while (placed < grassCount && tries < grassCount * 8) {
      tries++;
      const gx = (Math.random() - 0.5) * (m.width - 1.2);
      const gz = THREE.MathUtils.lerp(m.minZ + 0.8, m.shoreZ - 1.25, Math.random());
      const insideGrid =
        Math.abs(gx) < edgeX &&
        gz > m.gridStartZ - 0.9 &&
        gz < m.gridStartZ + (m.rows - 1) * m.cellSize + 0.9;
      const insideKeep = Math.abs(gx) < 3.9 && Math.abs(gz - m.keepZ) < 2.9;
      if (insideGrid || insideKeep) continue;

      const gy = groundHeightAt(gx, gz, m, this.landscape);
      if (gy < m.waterLevel + 0.28) continue;
      this.grassData.push({
        x: gx,
        y: gy - 0.06,
        z: gz,
        rotY: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.58,
        phase: Math.random() * Math.PI * 2,
        bend: 0,
        bendVel: 0,
      });
      placed++;
    }
    this.grassInstanced.count = this.grassData.length;
    this.worldRoot.add(this.grassInstanced);

    // Multi-zone matte coastal micro-pebbles (curved wave/wrack line, dry beach clusters, seabed & castle bases)
    const maxPebbles = this.isSoftwareGl
      ? this.lushness === 'lush'
        ? 560
        : 380
      : this.lushness === 'lush'
        ? 860
        : 520;
    const pebGeo = createSmoothRockGeo(0.11, 5);
    const pebMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.94,
      metalness: 0.02,
    });
    const pebMesh = new THREE.InstancedMesh(pebGeo, pebMat, maxPebbles);
    pebMesh.castShadow = !this.isSoftwareGl;
    pebMesh.receiveShadow = true;
    pebMesh.frustumCulled = false;
    this.pebMat = pebMat;
    this.pebInstanced = pebMesh;
    this.pebData = [];
    this.pebBaseDirty = true;
    this.rebuildMicroPebbles();
    this.worldRoot.add(pebMesh);

    // Underwater Multi-Blade Olive Seagrass Beds (sparse clumps in shallows, dense deeper out!)
    const oceanBoost = Math.max(1.0, this.oceanScale * 0.85);
    const grassBedCap = this.isSoftwareGl ? 96 : 155;
    const seagrassCount = Math.min(
      grassBedCap,
      Math.round((this.lushness === 'lush' ? 115 : 68) * oceanBoost),
    );
    if (!this.seagrassTuftGeo) {
      this.seagrassTuftGeo = createSeagrassTuftGeo();
      this.sharedGeoSet.add(this.seagrassTuftGeo);
    }
    this.seaweedInstanced = new THREE.InstancedMesh(
      this.seagrassTuftGeo,
      this.mats.seaweed,
      seagrassCount,
    );
    this.seaweedInstanced.frustumCulled = false;
    const sgPalette = [0x335e37, 0x3f6e3c, 0x4c7944, 0x2a5130, 0x5c7f43];
    let sgPlaced = 0;
    let sgTries = 0;
    while (sgPlaced < seagrassCount && sgTries < seagrassCount * 8) {
      sgTries++;
      const kx = (Math.random() - 0.5) * (m.width - 1.1);
      const curveZ = this.shorelineZAt(kx, 0);
      // Bias slightly deeper for denser underwater beds while leaving scattered clumps in bright shallows
      const depthBias = Math.pow(Math.random(), 0.72);
      const kz = THREE.MathUtils.lerp(curveZ + 0.32, m.maxZ - 0.42, depthBias);
      if (kz <= curveZ + 0.18 || kz >= m.maxZ - 0.32) continue;
      const ky = groundHeightAt(kx, kz, m, this.landscape);
      if (ky > m.waterLevel - 0.08) continue;
      const scaleMul = THREE.MathUtils.lerp(0.68, 1.38, depthBias) * (0.78 + Math.random() * 0.52);
      this.seaweedData.push({
        x: kx,
        y: ky - 0.04,
        z: kz,
        rotY: Math.random() * Math.PI * 2,
        scale: scaleMul,
        phase: Math.random() * Math.PI * 2,
        bend: 0,
        bendVel: 0,
      });
      _color.setHex(sgPalette[Math.floor(Math.random() * sgPalette.length)]);
      _color.multiplyScalar(0.88 + Math.random() * 0.24);
      this.seaweedInstanced.setColorAt(sgPlaced, _color);
      sgPlaced++;
    }
    this.seaweedInstanced.count = this.seaweedData.length;
    if (this.seaweedInstanced.instanceColor) {
      this.seaweedInstanced.instanceColor.needsUpdate = true;
    }
    this.worldRoot.add(this.seaweedInstanced);

    // Underwater Muted Coral Reef Clusters visible through turquoise shallows
    const coralCount = this.isSoftwareGl ? 18 : this.lushness === 'lush' ? 34 : 22;
    if (!this.seabedCoralGeo) {
      this.seabedCoralGeo = createSubmergedCoralClusterGeo();
      this.sharedGeoSet.add(this.seabedCoralGeo);
    }
    this.seabedCoralMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.02,
    });
    this.seabedCoralInstanced = new THREE.InstancedMesh(
      this.seabedCoralGeo,
      this.seabedCoralMat,
      coralCount,
    );
    this.seabedCoralInstanced.receiveShadow = !this.isSoftwareGl;
    const coralPalette = [0xc78f7c, 0xb87f74, 0xd1a48a, 0xa58b76, 0xc29990];
    let cPlaced = 0;
    let cTries = 0;
    while (cPlaced < coralCount && cTries < coralCount * 8) {
      cTries++;
      const cx = (Math.random() - 0.5) * (m.width - 1.8);
      const curveZ = this.shorelineZAt(cx, 0);
      const cz = THREE.MathUtils.lerp(curveZ + 0.85, m.maxZ - 0.85, Math.random());
      const cy = groundHeightAt(cx, cz, m, this.landscape);
      if (cy > m.waterLevel - 0.18) continue;
      const sc = 0.85 + Math.random() * 0.95;
      _dummy.position.set(cx, cy - 0.03, cz);
      _dummy.rotation.set((Math.random() - 0.5) * 0.12, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.12);
      _dummy.scale.set(sc * (0.9 + Math.random() * 0.3), sc * (0.75 + Math.random() * 0.4), sc * (0.9 + Math.random() * 0.3));
      _dummy.updateMatrix();
      this.seabedCoralInstanced.setMatrixAt(cPlaced, _dummy.matrix);
      _color.setHex(coralPalette[Math.floor(Math.random() * coralPalette.length)]);
      this.seabedCoralInstanced.setColorAt(cPlaced, _color);
      cPlaced++;
    }
    this.seabedCoralInstanced.count = cPlaced;
    this.seabedCoralInstanced.instanceMatrix.needsUpdate = true;
    if (this.seabedCoralInstanced.instanceColor) {
      this.seabedCoralInstanced.instanceColor.needsUpdate = true;
    }
    this.worldRoot.add(this.seabedCoralInstanced);

    // Smooth Submerged Reef Rocks framing seagrass & coral clusters
    const subRockCount = this.isSoftwareGl ? 14 : 26;
    if (!this.subRockGeo) {
      this.subRockGeo = createSmoothRockGeo(0.28, 3);
      this.sharedGeoSet.add(this.subRockGeo);
    }
    this.subRockMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.03,
    });
    this.subRockInstanced = new THREE.InstancedMesh(this.subRockGeo, this.subRockMat, subRockCount);
    this.subRockInstanced.receiveShadow = !this.isSoftwareGl;
    const subRockPalette = [0x4c524b, 0x5c6158, 0x676359, 0x3f453e];
    let rPlaced = 0;
    let rTries = 0;
    while (rPlaced < subRockCount && rTries < subRockCount * 8) {
      rTries++;
      const rx = (Math.random() - 0.5) * (m.width - 1.6);
      const curveZ = this.shorelineZAt(rx, 0);
      const rz = THREE.MathUtils.lerp(curveZ + 0.55, m.maxZ - 0.75, Math.random());
      const ry = groundHeightAt(rx, rz, m, this.landscape);
      if (ry > m.waterLevel - 0.12) continue;
      const rs = 0.75 + Math.random() * 1.15;
      _dummy.position.set(rx, ry + 0.04, rz);
      _dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.25);
      _dummy.scale.set(rs * (1.0 + Math.random() * 0.4), rs * (0.48 + Math.random() * 0.26), rs * (0.9 + Math.random() * 0.35));
      _dummy.updateMatrix();
      this.subRockInstanced.setMatrixAt(rPlaced, _dummy.matrix);
      _color.setHex(subRockPalette[Math.floor(Math.random() * subRockPalette.length)]);
      this.subRockInstanced.setColorAt(rPlaced, _color);
      rPlaced++;
    }
    this.subRockInstanced.count = rPlaced;
    this.subRockInstanced.instanceMatrix.needsUpdate = true;
    if (this.subRockInstanced.instanceColor) {
      this.subRockInstanced.instanceColor.needsUpdate = true;
    }
    this.worldRoot.add(this.subRockInstanced);
  }

  private rebuildGridOutlines(): void {
    this.disposeSubtree(this.tileOutlinesGroup);
    while (this.tileOutlinesGroup.children.length > 0) {
      this.tileOutlinesGroup.remove(this.tileOutlinesGroup.children[0]);
    }
    this.tileMeshes.clear();

    const tileGeo = new THREE.PlaneGeometry(this.metrics.cellSize * 0.92, this.metrics.cellSize * 0.92);
    tileGeo.rotateX(-Math.PI / 2);

    for (const cell of this.grid) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfff8e1,
        transparent: true,
        opacity: 0.045,
        colorWrite: false,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const mesh = new THREE.Mesh(tileGeo, mat);
      const y = groundHeightAt(cell.x, cell.z, this.metrics, this.landscape);
      mesh.position.set(cell.x, y + 0.035, cell.z);
      mesh.userData.cellId = cell.id;
      this.tileOutlinesGroup.add(mesh);
      this.tileMeshes.set(cell.id, mesh);
    }
  }

  // Strict Anti-Clipping Camera Bounds derived dynamically from diorama bounding box
  private applyCameraBounds(resetView = false): void {
    const m = this.metrics;
    const radius = Math.max(m.width, m.depth) * 0.5;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = radius * 2.65;
    // Scale camera far plane dynamically for large custom dioramas
    this.camera.far = Math.max(240, radius * 9);
    this.camera.updateProjectionMatrix();
    // Keep polar angle strictly above ground plane so user never clips beneath the slab!
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI * 0.455;

    if (resetView) {
      this.camera.position.set(radius * 1.15, radius * 0.92, radius * 1.38);
      this.controls.target.set(0, 0.45, 0.6);
      this.controls.update();
    }
  }

  private getNpcList(): Array<{ id: NaturalPresetId; rig: NaturalCharacterRig; idx: 0 | 1 | 2 | 3 }> {
    const out: Array<{ id: NaturalPresetId; rig: NaturalCharacterRig; idx: 0 | 1 | 2 | 3 }> = [];
    if (this.girlChar) out.push({ id: 'girlA', rig: this.girlChar, idx: 0 });
    if (this.girlChar2) out.push({ id: 'girlB', rig: this.girlChar2, idx: 1 });
    if (this.boyChar) out.push({ id: 'boyA', rig: this.boyChar, idx: 2 });
    if (this.friendChar) out.push({ id: 'boyB', rig: this.friendChar, idx: 3 });
    return out;
  }

  private isBadWeatherNow(): boolean {
    return this.rainIntensity > 0.22 || this.weatherMode === 'rain' || this.weatherMode === 'storm';
  }

  private isDangerSeaNow(): boolean {
    if (
      this.scenario === 'flood' ||
      this.scenario === 'tsunami' ||
      this.tsunamiPhase === 'drawback' ||
      this.tsunamiPhase === 'surge' ||
      this.seaLevelOffset >= 0.40
    ) {
      return true;
    }
    for (const w of this.waves) {
      if (w.isTrailing) continue;
      if (!(w.isBig || w.isTsunami || w.powerKey === 'strong' || w.powerKey === 'storm')) continue;
      for (let c = 0; c < w.cols; c++) {
        if (!w.colDone[c] && w.colBackwash[c] < 0.72) return true;
      }
    }
    return false;
  }

  private getBubbleTexture(kind: string): THREE.CanvasTexture {
    const cached = this.bubbleTextures.get(kind);
    if (cached) return cached;
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);

    // Soft cream rounded speech bubble with tiny bottom tail
    ctx.save();
    ctx.fillStyle = 'rgba(255, 251, 243, 0.96)';
    ctx.strokeStyle = 'rgba(48, 38, 28, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(16, 16, 96, 82, 34);
    ctx.moveTo(52, 96);
    ctx.lineTo(64, 114);
    ctx.lineTo(76, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Clean icon glyph (minimal, crisp, universal)
    ctx.font = '46px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const glyph =
      kind === 'chat'
        ? '💬'
        : kind === 'wave'
          ? '👋'
          : kind === 'heart'
            ? '💛'
            : kind === 'shell'
              ? '🐚'
              : kind === 'rain'
                ? '🌧'
                : kind === 'danger'
                  ? '⚠️'
                  : kind === 'shelter'
                    ? '🏰'
                    : kind === 'surf'
                      ? '🌊'
                      : kind === 'dive'
                        ? '🫧'
                        : '✨';
    ctx.fillText(glyph, 64, 59);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.bubbleTextures.set(kind, tex);
    return tex;
  }

  private setNpcBubble(id: NaturalPresetId, kind: string | null, bobPhase = 0): void {
    const sp = this.npcBubbles.get(id);
    if (!sp) return;
    if (!kind) {
      sp.visible = false;
      this.npcBubbleKind.delete(id);
      return;
    }
    if (this.npcBubbleKind.get(id) !== kind) {
      (sp.material as THREE.SpriteMaterial).map = this.getBubbleTexture(kind);
      (sp.material as THREE.SpriteMaterial).needsUpdate = true;
      this.npcBubbleKind.set(id, kind);
    }
    sp.visible = true;
    sp.position.y = 1.48 + Math.sin(this.elapsed * 3.8 + bobPhase) * 0.045;
  }

  // Reuse ONLY the single real 'surfboard' prop placed on the beach (promotes a grid surfboard once if needed; never creates a second board!)
  private findOrPromoteSurfboard(): FreePropEntity | null {
    const existing = this.freeProps.find(
      (fp) =>
        fp.kind === 'surfboard' &&
        !fp.suspended &&
        !fp.isAirborne &&
        fp.hp > 0 &&
        !(this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id),
    );
    if (existing) return existing;
    const gridCell = this.grid.find(
      (c) =>
        c.kind === 'surfboard' &&
        !c.collapsed &&
        !c.suspended &&
        !c.isAirborne &&
        !(this.selectedObjRef?.source === 'cell' && this.selectedObjRef.id === c.id),
    );
    if (!gridCell) return null;
    const fp = this.spawnFreeProp(
      'surfboard',
      gridCell.x + gridCell.permPushX,
      gridCell.z + gridCell.permPushZ,
      gridCell.permRotY,
      gridCell.scale ?? 1,
      false,
    );
    if (!fp) return null;
    const nids = this.getNeighborIds(gridCell);
    gridCell.kind = 'empty';
    gridCell.hp = 0;
    gridCell.maxHp = 0;
    gridCell.collapsed = false;
    gridCell.erosion = 0;
    gridCell.burial = 0;
    gridCell.offsetY = 0;
    gridCell.suspended = false;
    gridCell.isAirborne = false;
    this.refreshCellsVisual(nids);
    this.supportCheckDirty = true;
    return fp;
  }

  private pickDrySandPoint(baseX: number, baseZ: number, spreadX: number, spreadZ: number): { x: number; z: number } {
    const m = this.metrics;
    for (let i = 0; i < 12; i++) {
      const rx = THREE.MathUtils.clamp(baseX + (Math.random() - 0.5) * 2 * spreadX, -m.halfW + 1.1, m.halfW - 1.1);
      const rz = THREE.MathUtils.clamp(baseZ + (Math.random() - 0.5) * 2 * spreadZ, m.minZ + 1.1, m.maxZ - 1.1);
      const dry = this.findDryLandPos(rx, rz, 0.16);
      if (
        Math.abs(dry.x) < m.halfW - 1.0 &&
        dry.z > m.minZ + 1.0 &&
        dry.z < m.maxZ - 1.0 &&
        !this.explorerSolidAt(dry.x, dry.z, 0.55)
      ) {
        return dry;
      }
    }
    return this.findDryLandPos(baseX, baseZ, 0.14);
  }

  private pickFloraPoint(): { x: number; y: number; z: number } | null {
    const floraSet = new Set<BuildableKind>([
      'tree',
      'coastal_pine',
      'bush',
      'hibiscus_bush',
      'sea_oat',
      'grass',
    ]);
    const candidates: Array<{ x: number; y: number; z: number }> = [];
    for (const c of this.grid) {
      if (c.kind === 'empty' || c.collapsed || !floraSet.has(c.kind)) continue;
      const px = c.x + c.permPushX;
      const pz = c.z + c.permPushZ;
      const h = c.kind === 'tree' || c.kind === 'coastal_pine' ? 1.8 : c.kind === 'hibiscus_bush' || c.kind === 'bush' ? 0.72 : 0.45;
      candidates.push({ x: px, y: this.effectiveGroundY(px, pz) + h, z: pz });
    }
    for (const fp of this.freeProps) {
      if (!floraSet.has(fp.kind)) continue;
      const h = fp.kind === 'tree' || fp.kind === 'coastal_pine' ? 1.75 : fp.kind === 'hibiscus_bush' || fp.kind === 'bush' ? 0.68 : 0.42;
      candidates.push({ x: fp.x, y: this.effectiveGroundY(fp.x, fp.z) + h * fp.scale, z: fp.z });
    }
    if (candidates.length === 0) return null;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  private pickBirdShelterPerch(curX: number, curZ: number, seed: number): { x: number; y: number; z: number; yaw: number } {
    const m = this.metrics;
    const perches: Array<{ x: number; y: number; z: number; yaw: number }> = [];
    for (const obs of this.worldObstacles) {
      if (obs.kind === 'keep') {
        const py = this.effectiveGroundY(obs.x, obs.z) + 2.48;
        perches.push({ x: obs.x + ((seed % 2 === 0 ? -1 : 1) * 1.45), y: py, z: obs.z + (obs.halfD ?? 2.0) * 0.45, yaw: 0 });
      } else if (obs.kind === 'lighthouse') {
        perches.push({ x: obs.x + 0.55, y: this.effectiveGroundY(obs.x, obs.z) + 2.85, z: obs.z + 0.2, yaw: 0.4 });
      } else if (obs.kind === 'palm') {
        perches.push({ x: obs.x, y: this.effectiveGroundY(obs.x, obs.z) + 2.35, z: obs.z, yaw: Math.atan2(-obs.x, -obs.z) });
      } else if (obs.kind === 'rock') {
        perches.push({ x: obs.x, y: this.effectiveGroundY(obs.x, obs.z) + 0.92, z: obs.z, yaw: 0.2 });
      }
    }
    for (const c of this.grid) {
      if ((c.kind === 'tree' || c.kind === 'coastal_pine' || c.kind === 'mini_lighthouse' || c.kind === 'lifeguard_tower') && !c.collapsed) {
        const px = c.x + c.permPushX;
        const pz = c.z + c.permPushZ;
        const h = c.kind === 'mini_lighthouse' ? 2.1 : c.kind === 'lifeguard_tower' ? 1.85 : 1.7;
        perches.push({ x: px, y: this.effectiveGroundY(px, pz) + h, z: pz, yaw: Math.atan2(curX - px, curZ - pz) });
      }
    }
    if (perches.length > 0) {
      return perches[Math.abs(Math.round(seed)) % perches.length];
    }
    const dry = this.findDryLandPos(curX, m.shoreZ - 2.6, 0.2);
    return { x: dry.x, y: this.effectiveGroundY(dry.x, dry.z) + 0.08, z: dry.z, yaw: 0 };
  }

  // Living beach NPC: committed grounded routines (no floating/sliding/abrupt stand-up), single shared real surfboard, greeting & chatting, rain-shelter jog
  private animateBeachNpc(
    id: NaturalPresetId,
    rig: NaturalCharacterRig,
    npcIdx: 0 | 1 | 2 | 3,
    xMin: number,
    xMax: number,
    phase: number,
    dt: number,
  ): void {
    const controlledByPlayer = this.explorer.active && this.explorer.getPresetId() === id;
    if (controlledByPlayer) {
      this.npcInCastle.delete(id);
      rig.root.visible = false;
      this.setNpcBubble(id, null);
      if (this.surfboardRider?.presetId === id) {
        const b = this.freeProps.find((fp) => fp.id === this.surfboardRider?.boardId);
        if (b) {
          const d = this.findDryLandPos(this.surfboardRider.homeX, this.surfboardRider.homeZ, 0.14);
          b.x = d.x;
          b.z = d.z;
          b.homeX = d.x;
          b.homeZ = d.z;
          b.y = this.effectiveGroundY(d.x, d.z) - 0.02;
          b.tiltX = 0;
          b.tiltZ = 0;
          b.visual.group.position.set(b.x, b.y, b.z);
          b.visual.group.rotation.set(0, b.rotY, 0);
        }
        this.surfboardRider = null;
      }
      return;
    }

    const m = this.metrics;
    const badWeather = this.isBadWeatherNow();
    const dangerSea = this.isDangerSeaNow() || this.dangerCalmTimer > 0;
    const sched = getNpcScheduleForClock(this.timeCycleClock, npcIdx, badWeather || dangerSea);
    const curX = rig.root.position.x;
    const curZ = rig.root.position.z;
    const curGroundY = this.effectiveGroundY(curX, curZ);
    const curWaterY = this.waterHeightAt(curX, curZ, this.elapsed);
    const curDepth = curWaterY - curGroundY;

    let rt = this.npcRoutine.get(id);
    if (!rt) {
      rt = {
        phase: 'holding',
        mood: 'idle',
        activity: sched.activity,
        holdTimer: 2.5 + npcIdx * 1.1,
        targetX: curX,
        targetZ: curZ,
        targetYaw: rig.root.rotation.y,
        cooldown: 0,
        lastSched: sched.activity,
        chatPhase: 'wave',
        stuckTimer: 0,
        stuckCheckX: curX,
        stuckCheckZ: curZ,
      };
      this.npcRoutine.set(id, rt);
    }
    rt.cooldown = Math.max(0, rt.cooldown - dt);

    // Helper: validate shared surfboard still exists & isn't grabbed by player
    let activeRider = this.surfboardRider?.presetId === id ? this.surfboardRider : null;
    let sharedBoard: FreePropEntity | null = null;
    if (activeRider) {
      sharedBoard =
        this.freeProps.find(
          (fp) =>
            fp.id === activeRider!.boardId &&
            !fp.suspended &&
            !fp.isAirborne &&
            fp.hp > 0 &&
            !(this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id),
        ) ?? null;
      if (!sharedBoard) {
        this.surfboardRider = null;
        activeRider = null;
      }
    }

    const dropBoardAtShore = (rider: NonNullable<typeof this.surfboardRider>, board: FreePropEntity) => {
      const dry = this.findDryLandPos(rider.homeX, rider.homeZ, 0.14);
      board.x = dry.x;
      board.z = dry.z;
      board.homeX = dry.x;
      board.homeZ = dry.z;
      board.y = this.effectiveGroundY(dry.x, dry.z) - 0.02;
      board.tiltX = 0;
      board.tiltZ = 0;
      board.vx = 0;
      board.vz = 0;
      board.visual.group.position.set(board.x, board.y, board.z);
      board.visual.group.rotation.set(0, board.rotY, 0);
      this.surfboardRider = null;
    };

    let moveSpeed = 0;
    let maxStepSpeed = 0.92;
    let targetX = curX;
    let desiredZ = curZ;
    let targetYaw = rt.targetYaw;
    let mood: NaturalCharacterMood = rt.mood;
    let isWaterActivity = false;
    let isSurfing = false;
    let isDiving = false;
    let carryingBoard = false;
    let bubble: string | null = null;

    const keepObs = this.worldObstacles.find((o) => o.kind === 'keep' && o.solid);
    const keepX = keepObs ? keepObs.x : m.keepX;
    const keepZ = keepObs ? keepObs.z : m.keepZ;
    const keepHalfD = keepObs ? (keepObs.halfD ?? keepObs.radius) : 2.35;

    if (dangerSea) {
      // Drop/leave surfboard safely on shore immediately — never linger in rising flood/tsunami/big surf!
      if (activeRider && sharedBoard) {
        dropBoardAtShore(activeRider, sharedBoard);
        activeRider = null;
        sharedBoard = null;
      } else if (activeRider) {
        this.surfboardRider = null;
        activeRider = null;
      }
      if (!this.castleEvacNotified) {
        this.castleEvacNotified = true;
        this.showToast('Gelombang besar! Karakter berlindung di dalam kastil.');
      }
      if (this.npcInCastle.has(id)) {
        rig.root.visible = false;
        this.setNpcBubble(id, null);
        return;
      }
      rig.root.visible = true;
      const doorX = keepX + (npcIdx - 1.5) * 0.24;
      const doorZ = keepZ + keepHalfD + 0.56;
      const distDoor = Math.hypot(doorX - curX, doorZ - curZ);
      mood = curDepth >= 0.42 ? 'swim' : 'shelter';
      if (distDoor > 0.92 && !(Math.abs(curX - keepX) < 1.35 && curZ <= keepZ + keepHalfD + 1.02)) {
        targetX = doorX;
        desiredZ = doorZ;
        moveSpeed = 1.24;
        maxStepSpeed = 1.68;
        targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
        bubble = 'danger';
      } else {
        this.npcInCastle.add(id);
        rig.root.visible = false;
        this.setNpcBubble(id, null);
        this.spawnBurst(doorX, this.effectiveGroundY(doorX, doorZ) + 0.35, doorZ - 0.1, 0xfff3d4, 5);
        return;
      }
      rt.phase = 'moving';
      rt.mood = 'shelter';
      rt.holdTimer = 3.0;
    } else if (this.npcInCastle.has(id)) {
      // Danger passed! Smoothly emerge back out from the castle archway onto dry sand
      this.npcInCastle.delete(id);
      const outX = keepX + (npcIdx - 1.5) * 0.58;
      const outZ = keepZ + keepHalfD + 0.78 + (npcIdx % 2) * 0.26;
      const outGround = this.effectiveGroundY(outX, outZ);
      rig.root.position.set(outX, outGround - 0.008, outZ);
      rig.root.rotation.set(0, 0, 0);
      rig.root.visible = true;
      rt.phase = 'holding';
      rt.mood = 'wave';
      rt.holdTimer = 2.6;
      rt.targetYaw = 0;
      bubble = 'shelter';
    } else {
      rig.root.visible = true;
    }

    if (dangerSea) {
      // Handled urgently above
    } else if (badWeather) {
      // If holding the shared surfboard, smoothly return & lay it flat on dry shore before taking shelter
      if (activeRider && sharedBoard && activeRider.state !== 'to_board') {
        const dryHome = this.findDryLandPos(activeRider.homeX, activeRider.homeZ, 0.16);
        if (Math.hypot(dryHome.x - curX, dryHome.z - curZ) > 0.65) {
          targetX = dryHome.x;
          desiredZ = dryHome.z;
          moveSpeed = 0.92;
          maxStepSpeed = 1.24;
          targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
          mood = curDepth >= 0.34 ? 'swim' : 'shelter';
          carryingBoard = true;
          bubble = 'rain';
        } else {
          dropBoardAtShore(activeRider, sharedBoard);
          activeRider = null;
          sharedBoard = null;
        }
      } else if (activeRider) {
        this.surfboardRider = null;
        activeRider = null;
      }

      if (!carryingBoard) {
        // Default rain shelter is the front archway OUTSIDE the solid castle keep
        const slotOffset = (npcIdx - 1.5) * 0.78;
        let shelterX = keepX + slotOffset;
        let shelterZ = keepZ + keepHalfD + 0.75 + (npcIdx % 2) * 0.42;
        let bestShelterDist = Math.hypot(shelterX - curX, shelterZ - curZ);

        // Smart utility AI: if a dry umbrella or beach cabana is closer than the castle keep, huddle under it!
        const checkShadeShelter = (sx: number, sz: number) => {
          const depthAt = this.waterHeightAt(sx, sz, this.elapsed) - this.effectiveGroundY(sx, sz);
          if (depthAt > 0.08) return;
          const ox = sx + ((npcIdx % 2) === 0 ? -0.32 : 0.32);
          const oz = sz + (npcIdx < 2 ? 0.28 : -0.22);
          const d = Math.hypot(ox - curX, oz - curZ);
          if (d < bestShelterDist - 0.8) {
            bestShelterDist = d;
            shelterX = ox;
            shelterZ = oz;
          }
        };
        for (const cell of this.grid) {
          if (cell.collapsed || cell.kind === 'empty') continue;
          if (cell.kind === 'umbrella' || cell.kind === 'beach_cabana') {
            checkShadeShelter(cell.x + cell.permPushX, cell.z + cell.permPushZ);
          }
        }
        for (const fp of this.freeProps) {
          if (fp.suspended || fp.isAirborne || fp.hp <= 0) continue;
          if (fp.kind === 'umbrella' || fp.kind === 'beach_cabana') {
            checkShadeShelter(fp.x, fp.z);
          }
        }

        targetX = shelterX;
        desiredZ = shelterZ;
        const distShelter = Math.hypot(targetX - curX, desiredZ - curZ);
        mood = 'shelter';
        if (distShelter > 0.34) {
          moveSpeed = 0.88 + (npcIdx % 2) * 0.12;
          maxStepSpeed = 1.22 + (npcIdx % 3) * 0.1;
          targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
          bubble = 'rain';
        } else {
          moveSpeed = 0;
          targetX = curX;
          desiredZ = curZ;
          targetYaw = 0;
          bubble = null;
        }
        rt.phase = moveSpeed > 0 ? 'moving' : 'holding';
        rt.mood = 'shelter';
        rt.holdTimer = 3.0;
      }
    } else {
      // Try claiming the single real surfboard if schedule wants surfing and nobody else is riding it
      if (!activeRider && sched.activity === 'surf' && !this.surfboardRider && rt.cooldown <= 0) {
        const boardCandidate = this.findOrPromoteSurfboard();
        if (boardCandidate) {
          const homeDry = this.findDryLandPos(boardCandidate.x, boardCandidate.z, 0.14);
          this.surfboardRider = {
            presetId: id,
            boardId: boardCandidate.id,
            homeX: homeDry.x,
            homeZ: homeDry.z,
            state: 'to_board',
            timer: 0,
          };
          activeRider = this.surfboardRider;
          sharedBoard = boardCandidate;
        }
      }

      if (activeRider && sharedBoard) {
        // Real surfboard workflow: walk to board -> carry to deep water -> ride THAT exact board -> return board to shore!
        if (activeRider.state === 'to_board') {
          const dBoard = Math.hypot(sharedBoard.x - curX, sharedBoard.z - curZ);
          if (dBoard > 0.58) {
            targetX = sharedBoard.x;
            desiredZ = sharedBoard.z;
            moveSpeed = 0.82;
            maxStepSpeed = 1.05;
            targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
            mood = curDepth >= 0.34 ? 'swim' : 'walk';
            bubble = 'surf';
          } else {
            activeRider.state = 'to_water';
            activeRider.timer = 0;
            const shoreZ = this.shorelineZAt(curX, this.elapsed);
            const wt = this.findNearestWaterPos(curX, shoreZ + 2.55, 0.48);
            rt.targetX = wt.x;
            rt.targetZ = wt.z;
          }
        } else if (activeRider.state === 'to_water') {
          carryingBoard = true;
          const wt = this.findNearestWaterPos(rt.targetX, rt.targetZ, 0.46);
          targetX = wt.x;
          desiredZ = wt.z;
          targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
          moveSpeed = 0.86;
          maxStepSpeed = 1.08;
          mood = 'walk';
          bubble = 'surf';
          if (curDepth >= 0.34) {
            activeRider.state = 'surfing';
            activeRider.timer = 11.5 + (npcIdx % 2) * 3.0;
          }
        } else if (activeRider.state === 'surfing') {
          activeRider.timer -= dt;
          const shoreZ = this.shorelineZAt(curX, this.elapsed);
          const t = this.elapsed * 0.5 + phase;
          const spanX = (xMax - xMin) * 0.92;
          const rawX = THREE.MathUtils.clamp((xMin + xMax) * 0.5 + Math.sin(t) * spanX, -m.halfW + 1.6, m.halfW - 1.6);
          const rawZ = THREE.MathUtils.clamp(shoreZ + 2.35 + Math.sin(t * 1.9) * 0.58, m.minZ + 1.2, m.maxZ - 1.35);
          const waterTarget = this.findNearestWaterPos(rawX, rawZ, 0.46);
          targetX = waterTarget.x;
          desiredZ = waterTarget.z;
          targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
          if (curDepth >= 0.28) {
            isWaterActivity = true;
            isSurfing = true;
            moveSpeed = 1.22;
            maxStepSpeed = 1.78;
            mood = 'surf';
            if (Math.random() < dt * 4.2) {
              this.spawnWaterRipple(curX, curZ, 1.18);
              this.spawnSplashPlume(curX, curWaterY + 0.04, curZ, 0.35);
            }
            if (Math.sin(this.elapsed * 0.6 + phase) > 0.78) bubble = 'surf';
          } else {
            carryingBoard = true;
            mood = 'walk';
            moveSpeed = 0.85;
            maxStepSpeed = 1.08;
          }
          if (activeRider.timer <= 0 || sched.activity !== 'surf') {
            activeRider.state = 'returning';
          }
        } else if (activeRider.state === 'returning') {
          carryingBoard = true;
          const dryHome = this.findDryLandPos(activeRider.homeX, activeRider.homeZ, 0.16);
          const dHome = Math.hypot(dryHome.x - curX, dryHome.z - curZ);
          if (dHome > 0.58) {
            targetX = dryHome.x;
            desiredZ = dryHome.z;
            moveSpeed = 0.82;
            maxStepSpeed = 1.05;
            targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
            mood = curDepth >= 0.34 ? 'swim' : 'walk';
          } else {
            dropBoardAtShore(activeRider, sharedBoard);
            activeRider = null;
            sharedBoard = null;
            rt.cooldown = 16.0;
            rt.phase = 'holding';
            rt.mood = 'stretch';
            rt.holdTimer = 4.2;
            moveSpeed = 0;
            targetX = curX;
            desiredZ = curZ;
          }
        }
      } else if (sched.activity === 'swim' || (sched.activity === 'surf' && !activeRider)) {
        // Fallback smoothly to swimming whenever no real surfboard prop is available
        const shoreZ = this.shorelineZAt(curX, this.elapsed);
        const t = this.elapsed * 0.34 + phase;
        const spanX = (xMax - xMin) * 0.9;
        const rawTargetX = THREE.MathUtils.clamp((xMin + xMax) * 0.5 + Math.sin(t) * spanX, -m.halfW + 1.6, m.halfW - 1.6);
        const rawTargetZ = THREE.MathUtils.clamp(shoreZ + 1.85 + Math.sin(t * 2.0) * 0.48, m.minZ + 1.2, m.maxZ - 1.35);
        const waterTarget = this.findNearestWaterPos(rawTargetX, rawTargetZ, 0.4);
        targetX = waterTarget.x;
        desiredZ = waterTarget.z;
        targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
        const inSwimDepth = curDepth >= 0.28;
        const inDiveDepth = curDepth >= 0.56;
        if (inSwimDepth) {
          isWaterActivity = true;
          const diveCycle = (this.elapsed + phase * 1.3) % 11.5;
          isDiving = inDiveDepth && diveCycle > 6.8 && diveCycle < 9.6;
          mood = isDiving ? 'dive' : 'swim';
          moveSpeed = isDiving ? 0.52 : 0.66;
          maxStepSpeed = 0.92;
          if (Math.random() < dt * (isDiving ? 3.2 : 1.6)) {
            this.spawnWaterRipple(curX, curZ, isDiving ? 0.85 : 0.68);
          }
          if (isDiving) bubble = 'dive';
        } else {
          mood = 'walk';
          moveSpeed = 0.78;
          maxStepSpeed = 0.98;
        }
      } else {
        // COMMITTED GROUNDED LAND ROUTINES — walk to spot, STOP completely (zero slide!), hold pose naturally for meaningful duration
        if (rt.lastSched !== sched.activity) {
          rt.lastSched = sched.activity;
          if (rt.phase === 'holding') {
            rt.holdTimer = Math.min(rt.holdTimer, 2.0);
          }
        }

        if (rt.phase === 'holding') {
          rt.holdTimer -= dt;
          moveSpeed = 0;
          targetX = curX;
          desiredZ = curZ;
          mood = rt.mood;
          // Gently track nearby friend/explorer while waving/chatting, and finish calmly if partner walks away
          if (mood === 'chat' || mood === 'wave') {
            let bestPartner: { x: number; z: number; d: number } | null = null;
            for (const other of this.getNpcList()) {
              if (other.id === id || !other.rig.root.visible) continue;
              const dO = Math.hypot(other.rig.root.position.x - curX, other.rig.root.position.z - curZ);
              if (dO < 5.2 && (!bestPartner || dO < bestPartner.d)) {
                bestPartner = { x: other.rig.root.position.x, z: other.rig.root.position.z, d: dO };
              }
            }
            if (this.explorer.active) {
              const dE = Math.hypot(this.explorer.x - curX, this.explorer.z - curZ);
              if (dE < 5.2 && (!bestPartner || dE < bestPartner.d)) {
                bestPartner = { x: this.explorer.x, z: this.explorer.z, d: dE };
              }
            }
            if (bestPartner) {
              rt.targetYaw = Math.atan2(bestPartner.x - curX, bestPartner.z - curZ);
              targetYaw = rt.targetYaw;
              if (rt.chatPhase === 'wave' && rt.holdTimer < 5.0) {
                rt.chatPhase = 'chat';
                rt.mood = 'chat';
                mood = 'chat';
              }
              bubble = mood === 'wave' ? 'wave' : Math.sin(this.elapsed * 0.9 + phase) > 0.35 ? 'heart' : 'chat';
            } else {
              rt.holdTimer = Math.min(rt.holdTimer, 0.25);
              bubble = null;
            }
          } else if (mood === 'crouch') {
            bubble = 'shell';
          }

          // Stand up naturally if high tide OR an incoming strong wave swash approaches the character!
          const incomingFlow = this.getWaterFlowAt(curX, curZ);
          if (curDepth >= 0.22 || (incomingFlow.phase === 'swash' && incomingFlow.strength > 1.1 && curDepth >= 0.08)) {
            const dry = this.findDryLandPos(curX, m.shoreZ - 1.8, 0.16);
            rt.phase = 'moving';
            rt.targetX = dry.x;
            rt.targetZ = dry.z;
            rt.mood = 'idle';
          } else if (rt.holdTimer <= 0) {
            // Pick a genuinely purposeful next destination & activity!
            this.npcChatPartner.set(id, 0);
            let chosen = false;

            // 1) Look for a nearby friend/player to walk toward or greet
            if (rt.cooldown <= 0 && (sched.activity === 'stroll' || sched.activity === 'admire_sea' || Math.random() < 0.35)) {
              for (const other of this.getNpcList()) {
                if (other.id === id || !other.rig.root.visible) continue;
                const dO = Math.hypot(other.rig.root.position.x - curX, other.rig.root.position.z - curZ);
                if (dO < 3.4) {
                  rt.phase = 'holding';
                  rt.chatPhase = 'wave';
                  rt.mood = 'wave';
                  rt.holdTimer = 7.2 + Math.random() * 2.4;
                  rt.targetYaw = Math.atan2(other.rig.root.position.x - curX, other.rig.root.position.z - curZ);
                  rt.cooldown = 12.0;
                  chosen = true;
                  break;
                }
              }
              if (!chosen && this.explorer.active && Math.hypot(this.explorer.x - curX, this.explorer.z - curZ) < 3.0) {
                rt.phase = 'holding';
                rt.chatPhase = 'wave';
                rt.mood = 'wave';
                rt.holdTimer = 6.5;
                rt.targetYaw = Math.atan2(this.explorer.x - curX, this.explorer.z - curZ);
                rt.cooldown = 10.0;
                chosen = true;
              }
            }

            // 2) Hunt a real dry-sand shell/collectible
            if (!chosen && (sched.activity === 'shell_hunt' || (sched.activity === 'stroll' && Math.random() < 0.38))) {
              for (const col of this.collectibles) {
                const colD = this.waterHeightAt(col.mesh.position.x, col.mesh.position.z, this.elapsed) - this.effectiveGroundY(col.mesh.position.x, col.mesh.position.z);
                if (colD < 0.14 && Math.hypot(col.mesh.position.x - curX, col.mesh.position.z - curZ) < 4.5) {
                  rt.phase = 'moving';
                  rt.activity = 'shell_hunt';
                  rt.targetX = col.mesh.position.x;
                  rt.targetZ = col.mesh.position.z;
                  rt.mood = 'crouch';
                  chosen = true;
                  break;
                }
              }
            }

            // 3) Commit to a dry-sand spot & meaningful pose (sit/relax 9-14s, stretch 4.5-6s, admire/stargaze 8-12s!)
            if (!chosen) {
              const baseZ =
                sched.zoneBias === 'shore'
                  ? m.shoreZ - 1.25
                  : sched.zoneBias === 'keep'
                    ? Math.max(m.keepZ + 3.2, m.shoreZ - 2.65)
                    : Math.max(m.keepZ + 3.4, m.shoreZ - 1.85);
              const nextPt = this.pickDrySandPoint((xMin + xMax) * 0.5, baseZ, Math.max(1.2, (xMax - xMin) * 0.52), 0.9);
              rt.phase = 'moving';
              rt.targetX = nextPt.x;
              rt.targetZ = nextPt.z;
              rt.activity = sched.activity;
              if (sched.activity === 'relax') {
                rt.mood = 'sit';
              } else if (sched.activity === 'stretch') {
                rt.mood = 'stretch';
              } else if (sched.activity === 'admire_sea' || sched.activity === 'stargaze') {
                rt.mood = Math.random() < 0.55 ? 'sit' : 'idle';
              } else {
                rt.mood = Math.random() < 0.52 ? 'sit' : Math.random() < 0.5 ? 'stretch' : 'idle';
              }
            }
          }
        } else {
          // Moving purposefully toward the chosen dry-sand spot
          const dryGoal = this.findDryLandPos(rt.targetX, rt.targetZ, 0.14);
          rt.targetX = dryGoal.x;
          rt.targetZ = dryGoal.z;
          const dGoal = Math.hypot(dryGoal.x - curX, dryGoal.z - curZ);
          const stopDist = rt.activity === 'shell_hunt' ? 0.55 : 0.28;
          if (dGoal > stopDist) {
            targetX = dryGoal.x;
            desiredZ = dryGoal.z;
            moveSpeed = 0.66 * sched.speedMul;
            maxStepSpeed = 0.94;
            targetYaw = Math.atan2(targetX - curX, desiredZ - curZ);
            mood = curDepth >= 0.34 ? 'swim' : 'walk';
          } else {
            // Arrived cleanly — STOP COMPLETELY and commit to holding this pose!
            rt.phase = 'holding';
            moveSpeed = 0;
            targetX = curX;
            desiredZ = curZ;
            mood = rt.mood;
            if (rt.activity === 'shell_hunt') {
              rt.mood = 'crouch';
              mood = 'crouch';
              rt.holdTimer = 3.2;
              bubble = 'shell';
              this.spawnBurst(curX, this.effectiveGroundY(curX, curZ) + 0.18, curZ, 0xfff3c4, 6);
            } else if (rt.mood === 'sit') {
              rt.holdTimer = 9.5 + Math.random() * 4.5;
              rt.targetYaw = sched.activity === 'stargaze' ? Math.PI * 0.9 : (Math.random() - 0.5) * 0.6;
            } else if (rt.mood === 'stretch') {
              rt.holdTimer = 4.6 + Math.random() * 1.8;
              rt.targetYaw = (Math.random() - 0.5) * 0.8;
            } else {
              rt.holdTimer = 7.0 + Math.random() * 3.8;
              rt.targetYaw = sched.activity === 'admire_sea' ? 0.05 : (Math.random() - 0.5) * 0.7;
            }
          }
        }
      }
    }

    // Only move horizontally when moveSpeed > 0.02 — ZERO drifting/sliding while sitting, crouching, stretching, or chatting!
    let nextX = curX;
    let nextZ = curZ;
    if (moveSpeed > 0.02) {
      const dx = targetX - curX;
      const dz = desiredZ - curZ;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.02) {
        const step = Math.min(dist, maxStepSpeed * dt);
        nextX = curX + (dx / dist) * step;
        nextZ = curZ + (dz / dist) * step;
      }

      nextX = THREE.MathUtils.clamp(nextX, -m.halfW + 0.7, m.halfW - 0.7);
      nextZ = THREE.MathUtils.clamp(nextZ, m.minZ + 0.7, m.maxZ - 0.7);

      // Common-sense pit/spike & deep-water avoidance on dry land: look 0.55m ahead and steer around steep drops, jagged spikes, or deep water!
      if (!isWaterActivity && !badWeather && !dangerSea && dist > 0.25) {
        const dirX = dx / dist;
        const dirZ = dz / dist;
        const lookDist = Math.min(dist, 0.55);
        const probeX = THREE.MathUtils.clamp(curX + dirX * lookDist, -m.halfW + 0.7, m.halfW - 0.7);
        const probeZ = THREE.MathUtils.clamp(curZ + dirZ * lookDist, m.minZ + 0.7, m.maxZ - 0.7);
        const curGroundCheck = this.effectiveGroundY(curX, curZ);
        const aheadGroundCheck = this.effectiveGroundY(probeX, probeZ);
        const aheadWaterDepth = this.waterHeightAt(probeX, probeZ, this.elapsed) - aheadGroundCheck;
        if (isNpcStepBlockedBySlope(curGroundCheck, aheadGroundCheck, 0.35) || aheadWaterDepth > 0.25) {
          const sx = -dirZ;
          const sz = dirX;
          const primarySign = npcIdx % 2 === 0 ? 1 : -1;
          let steered = false;
          for (const sideSign of [primarySign, -primarySign]) {
            const tryProbeX = THREE.MathUtils.clamp(curX + sx * sideSign * lookDist, -m.halfW + 0.7, m.halfW - 0.7);
            const tryProbeZ = THREE.MathUtils.clamp(curZ + sz * sideSign * lookDist, m.minZ + 0.7, m.maxZ - 0.7);
            const tryGroundY = this.effectiveGroundY(tryProbeX, tryProbeZ);
            const tryWaterDepth = this.waterHeightAt(tryProbeX, tryProbeZ, this.elapsed) - tryGroundY;
            if (!isNpcStepBlockedBySlope(curGroundCheck, tryGroundY, 0.35) && tryWaterDepth <= 0.25) {
              nextX = THREE.MathUtils.clamp(curX + sx * sideSign * maxStepSpeed * dt, -m.halfW + 0.7, m.halfW - 0.7);
              nextZ = THREE.MathUtils.clamp(curZ + sz * sideSign * maxStepSpeed * dt, m.minZ + 0.7, m.maxZ - 0.7);
              steered = true;
              break;
            }
          }
          if (!steered) {
            nextX = curX;
            nextZ = curZ;
          }
        }
      }

      const ignoreBoardId = activeRider && sharedBoard ? sharedBoard.id : undefined;
      const col = this.resolveCircleWorldCollisions(nextX, nextZ, 0.35, {
        ignorePreset: id,
        ignoreFreeId: ignoreBoardId,
      });
      if (col.hit && dist > 0.45) {
        const sideSign = npcIdx % 2 === 0 ? 1 : -1;
        const sx = -dz / dist;
        const sz = dx / dist;
        const slide = this.resolveCircleWorldCollisions(
          col.x + sx * sideSign * maxStepSpeed * 0.52 * dt,
          col.z + sz * sideSign * maxStepSpeed * 0.52 * dt,
          0.35,
          { ignorePreset: id, ignoreFreeId: ignoreBoardId },
        );
        nextX = THREE.MathUtils.clamp(slide.x, -m.halfW + 0.7, m.halfW - 0.7);
        nextZ = THREE.MathUtils.clamp(slide.z, m.minZ + 0.7, m.maxZ - 0.7);
      } else {
        nextX = THREE.MathUtils.clamp(col.x, -m.halfW + 0.7, m.halfW - 0.7);
        nextZ = THREE.MathUtils.clamp(col.z, m.minZ + 0.7, m.maxZ - 0.7);
      }

      // Final dry-land step safety clamp: never slide up a vertical spike or drop into deep water
      if (!isWaterActivity && !badWeather && !dangerSea) {
        const postG = this.effectiveGroundY(nextX, nextZ);
        const postDepth = this.waterHeightAt(nextX, nextZ, this.elapsed) - postG;
        if (isNpcStepBlockedBySlope(curGroundY, postG, 0.35) || postDepth > 0.25) {
          nextX = curX;
          nextZ = curZ;
        }
      }
    }

    // 1.0s anti-stuck detector: if walking NPC moved < 0.05m, cancel target & re-path to a safe reachable dry spot
    if (updateNpcStuckDetector(rt, nextX, nextZ, !isWaterActivity && !activeRider && moveSpeed > 0.05, dt, 1.0, 0.05)) {
      const safe = this.findDryLandPos(
        curX + (Math.random() - 0.5) * 4.5,
        m.keepZ + 2.0 + Math.random() * Math.max(1.8, m.shoreZ - m.keepZ - 2.6),
        0.14,
      );
      rt.phase = 'holding';
      rt.mood = 'idle';
      rt.holdTimer = 0.4;
      rt.targetX = safe.x;
      rt.targetZ = safe.z;
    }

    const baseGroundY = this.effectiveGroundY(nextX, nextZ);
    const wy = this.waterHeightAt(nextX, nextZ, this.elapsed);
    const nextDepth = wy - baseGroundY;
    let yPos = baseGroundY - 0.008;
    let boardPitch = 0;
    let boardRoll = 0;

    // Final safety check on exact post-collision spot: never render surfing on dry sand!
    if (isSurfing && nextDepth < 0.24) {
      isSurfing = false;
      isWaterActivity = false;
      mood = 'walk';
      carryingBoard = Boolean(activeRider && sharedBoard);
    }
    if ((mood === 'swim' || mood === 'dive') && nextDepth < 0.22) {
      isDiving = false;
      isWaterActivity = false;
      mood = 'walk';
    }

    if (isWaterActivity) {
      if (isSurfing) {
        const wF = this.waterHeightAt(nextX, nextZ + 0.45, this.elapsed);
        const wB = this.waterHeightAt(nextX, nextZ - 0.45, this.elapsed);
        const wL = this.waterHeightAt(nextX - 0.45, nextZ, this.elapsed);
        const wR = this.waterHeightAt(nextX + 0.45, nextZ, this.elapsed);
        yPos = Math.max(baseGroundY + 0.08, (wF + wB + wL + wR) * 0.25 + 0.05);
        boardPitch = THREE.MathUtils.clamp((wB - wF) * 0.9, -0.35, 0.35);
        boardRoll = THREE.MathUtils.clamp((wL - wR) * 0.9, -0.35, 0.35) + Math.sin(this.elapsed * 1.85 + phase) * 0.14;
      } else if (isDiving && nextDepth >= 0.48) {
        const diveDepth = Math.sin(((this.elapsed + phase * 1.3) % 11.5 - 6.8) / 2.8 * Math.PI) * 0.48;
        yPos = Math.max(baseGroundY + 0.02, wy - 0.36 - Math.max(0, diveDepth));
      } else {
        yPos = Math.max(baseGroundY + 0.02, wy - 0.34);
      }
    }

    rig.root.position.set(nextX, yPos, nextZ);
    rig.root.rotation.x = THREE.MathUtils.lerp(rig.root.rotation.x, boardPitch, Math.min(1, dt * 8));
    rig.root.rotation.z = THREE.MathUtils.lerp(rig.root.rotation.z, boardRoll, Math.min(1, dt * 8));

    let dyaw = targetYaw - rig.root.rotation.y;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    rig.root.rotation.y += dyaw * Math.min(1, dt * (moveSpeed > 0 ? 5.2 : 3.2));

    // Position the SINGLE real surfboard prop smoothly under feet (surfing) or carried at the NPC's side (walking to/from water)!
    if (sharedBoard && (isSurfing || carryingBoard)) {
      if (isSurfing) {
        sharedBoard.x = nextX;
        sharedBoard.z = nextZ;
        sharedBoard.y = yPos - 0.04;
        sharedBoard.rotY = rig.root.rotation.y;
        sharedBoard.tiltX = boardPitch;
        sharedBoard.tiltZ = boardRoll;
        sharedBoard.visual.group.position.set(sharedBoard.x, sharedBoard.y, sharedBoard.z);
        sharedBoard.visual.group.rotation.set(boardPitch, rig.root.rotation.y, boardRoll);
      } else {
        const sideX = Math.cos(rig.root.rotation.y) * 0.34;
        const sideZ = -Math.sin(rig.root.rotation.y) * 0.34;
        sharedBoard.x = nextX + sideX;
        sharedBoard.z = nextZ + sideZ;
        sharedBoard.y = yPos + 0.56;
        sharedBoard.rotY = rig.root.rotation.y;
        sharedBoard.tiltX = 0.14;
        sharedBoard.tiltZ = Math.PI * 0.42;
        sharedBoard.visual.group.position.set(sharedBoard.x, sharedBoard.y, sharedBoard.z);
        sharedBoard.visual.group.rotation.set(0.14, rig.root.rotation.y, Math.PI * 0.42);
      }
      if (sharedBoard.shadowMesh) {
        sharedBoard.shadowMesh.position.set(sharedBoard.x, Math.max(baseGroundY, wy) + 0.04, sharedBoard.z);
        sharedBoard.shadowMesh.rotation.y = sharedBoard.rotY;
      }
    }

    updateNaturalCharacterAnimation(rig, this.elapsed + phase, moveSpeed, mood);
    this.setNpcBubble(id, bubble, phase);
  }

  private clampCameraTarget(): void {
    const m = this.metrics;
    this.controls.target.x = THREE.MathUtils.clamp(
      this.controls.target.x,
      -m.halfW * 0.65,
      m.halfW * 0.65,
    );
    this.controls.target.z = THREE.MathUtils.clamp(
      this.controls.target.z,
      m.minZ * 0.55,
      m.maxZ * 0.55,
    );
    this.controls.target.y = THREE.MathUtils.clamp(this.controls.target.y, -0.35, 3.8);

    // Extra safety floor: never let camera drop below diorama ground/water top surface
    const minCamY = 1.65;
    if (this.camera.position.y < minCamY) {
      this.camera.position.y = minCamY;
    }
  }

  private disposePlacedVisual(visual: BuildableVisual): void {
    visual.wetSandMat?.dispose();
    visual.wetSandDarkMat?.dispose();
    if (visual.wetMaterials) {
      for (const wm of visual.wetMaterials) wm.mat.dispose();
    }
    if (visual.wetBaseRing) {
      (visual.wetBaseRing.material as THREE.Material).dispose();
    }
    this.disposeSubtree(visual.group);
  }

  // --- Grid & Auto-Connect Refresh ---
  private refreshCellsVisual(cellIds: string[]): void {
    computeGridMasks(this.grid, this.metrics.cols, this.metrics.rows);
    for (const id of cellIds) {
      const cell = this.gridById.get(id);
      if (!cell) continue;
      const prev = this.placedMap.get(id);
      if (prev) {
        this.dioramaRoot.remove(prev.visual.group);
        this.disposePlacedVisual(prev.visual);
        if (prev.shadowMesh) {
          this.dioramaRoot.remove(prev.shadowMesh);
          (prev.shadowMesh.material as THREE.Material).dispose();
        }
        this.placedMap.delete(id);
      }
      if (cell.kind === 'empty') continue;
      const useShaderMelt =
        cell.collapseStyle === 'melt' || cell.collapseStyle === 'slump' || this.isUnifiedSandKind(cell.kind);
      // ZERO mesh replacement for unified sand architecture & modular destructible buildings!
      const keepRealMesh = this.isUnifiedSandKind(cell.kind) || this.isModularDestructibleKind(cell.kind);
      const visual =
        cell.collapsed && !keepRealMesh
          ? createCollapsedMoundMesh(cell.kind, this.mats)
          : createBuildableMesh(
              cell.kind,
              this.mats,
              cell.mask,
              cell.stackLevel,
              useShaderMelt,
              cell.collapseSeed,
            );
      if (visual.snowMeshes) {
        for (const sm of visual.snowMeshes) sm.userData.baseScaleY = sm.scale.y;
      }
      const y = this.effectiveGroundY(cell.x, cell.z);
      visual.group.position.set(cell.x, y - 0.03, cell.z);
      visual.group.userData.cellId = cell.id;
      this.dioramaRoot.add(visual.group);

      const shMat = new THREE.MeshBasicMaterial({
        alphaMap: this.textures.shadowBlobAlpha,
        color: 0x162436,
        transparent: true,
        opacity: (cell.collapsed ? 0.16 : 0.34) * (this.isSoftwareGl ? 1.0 : 0.42),
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(this.shadowBlobGeo, shMat);
      shadowMesh.renderOrder = 2;
      this.dioramaRoot.add(shadowMesh);

      this.placedMap.set(cell.id, {
        cellId: cell.id,
        visual,
        shadowMesh,
        popAge: prev ? 0.35 : 0, // pop-in only newly placed cells
        fireCooldown: prev ? prev.fireCooldown : Math.random() * 0.4,
        snowWash: prev ? prev.snowWash : 0,
      });
    }
  }

  private refreshAllCellVisuals(): void {
    computeGridMasks(this.grid, this.metrics.cols, this.metrics.rows);
    this.clearPlacedVisuals();
    for (const cell of this.grid) {
      if (cell.kind === 'empty') continue;
      const useShaderMelt =
        cell.collapseStyle === 'melt' || cell.collapseStyle === 'slump' || this.isUnifiedSandKind(cell.kind);
      const keepRealMesh = this.isUnifiedSandKind(cell.kind) || this.isModularDestructibleKind(cell.kind);
      const visual =
        cell.collapsed && !keepRealMesh
          ? createCollapsedMoundMesh(cell.kind, this.mats)
          : createBuildableMesh(
              cell.kind,
              this.mats,
              cell.mask,
              cell.stackLevel,
              useShaderMelt,
              cell.collapseSeed,
            );
      if (visual.snowMeshes) {
        for (const sm of visual.snowMeshes) sm.userData.baseScaleY = sm.scale.y;
      }
      const y = this.effectiveGroundY(cell.x, cell.z);
      visual.group.position.set(cell.x, y - 0.03, cell.z);
      visual.group.userData.cellId = cell.id;
      this.dioramaRoot.add(visual.group);

      const shMat = new THREE.MeshBasicMaterial({
        alphaMap: this.textures.shadowBlobAlpha,
        color: 0x162436,
        transparent: true,
        opacity: (cell.collapsed ? 0.16 : 0.34) * (this.isSoftwareGl ? 1.0 : 0.42),
        depthWrite: false,
      });
      const shadowMesh = new THREE.Mesh(this.shadowBlobGeo, shMat);
      shadowMesh.renderOrder = 2;
      this.dioramaRoot.add(shadowMesh);

      this.placedMap.set(cell.id, {
        cellId: cell.id,
        visual,
        shadowMesh,
        popAge: 0.35,
        fireCooldown: Math.random() * 0.4,
        snowWash: 0,
      });
    }
  }

  private getNeighborIds(cell: GridCellState): string[] {
    const ids = [cell.id];
    const coords: Array<[number, number]> = [
      [cell.gx, cell.gz - 1],
      [cell.gx + 1, cell.gz],
      [cell.gx, cell.gz + 1],
      [cell.gx - 1, cell.gz],
      [cell.gx + 1, cell.gz - 1],
      [cell.gx + 1, cell.gz + 1],
      [cell.gx - 1, cell.gz + 1],
      [cell.gx - 1, cell.gz - 1],
    ];
    for (const [gx, gz] of coords) {
      if (gx >= 0 && gx < this.metrics.cols && gz >= 0 && gz < this.metrics.rows) {
        ids.push(`${gx}_${gz}`);
      }
    }
    return ids;
  }

  private loadInitialOrStarter(): void {
    const saved = loadAutoSnapshot();
    if (saved) {
      this.applySnapshot(saved);
      this.phase = 'idle';
      this.autoSavedAt = saved.savedAt;
    } else {
      this.setupStarterCastle();
      this.phase = 'idle';
    }
    this.applyAtmosphereInstant();
  }

  // Beautiful connected starter sandcastle showcasing auto-connected walls & multi-tier towers!
  private setupStarterCastle(): void {
    this.clearActiveCombat();
    this.clearPlacedVisuals();
    this.deletedWorldObstacles.clear();
    this.metrics = getDioramaMetrics(this.dioramaSize, this.customCols, this.customRows, this.oceanScale);
    this.grid = createInitialGrid(this.metrics);
    this.rebuildGridIndex();
    this.buildDioramaWorld();
    this.applyCameraBounds(true);

    this.coins = 200;
    this.wave = 1;
    this.keepHp = 260;
    this.maxKeepHp = 260;
    this.tools = { shovel: 1, bucket: 1, mallet: 1, bell: 1 };

    const mid = Math.floor(this.metrics.cols / 2);
    const place = (gx: number, gz: number, kind: BuildableKind, stack = 1) => {
      const c = this.grid.find((item) => item.gx === gx && item.gz === gz);
      if (!c) return;
      c.kind = kind;
      c.stackLevel = stack;
      c.maxHp = getMaxHpForKind(kind, this.tools.shovel, stack);
      c.hp = c.maxHp;
      c.collapseStyle = pickRandomCollapseStyle(kind);
      c.collapseDirX = (Math.random() - 0.5) * 1.4;
      c.collapseSeed = Math.random() * 100;
    };

    // Connected U-shaped fortress curtain wall with twin stacked corner towers!
    place(mid - 2, 1, 'tower', 2);
    place(mid - 1, 1, 'wall', 1);
    place(mid, 1, 'wall', 1);
    place(mid + 1, 1, 'wall', 1);
    place(mid + 2, 1, 'tower', 2);
    place(mid - 2, 2, 'wall', 1);
    place(mid + 2, 2, 'wall', 1);

    // Connected coastal breakwater line facing the surf
    place(mid - 1, this.metrics.rows - 2, 'breakwater', 1);
    place(mid, this.metrics.rows - 2, 'breakwater', 1);
    place(mid + 1, this.metrics.rows - 2, 'breakwater', 1);

    // Natural seaside accents
    place(mid - 2, 0, 'flag', 1);
    place(mid + 2, 0, 'lantern', 1);
    place(0, 2, 'grass', 1);
    place(this.metrics.cols - 1, 2, 'rockprop', 1);
    place(0, this.metrics.rows - 2, 'driftwood', 1);
    place(this.metrics.cols - 1, this.metrics.rows - 2, 'shell', 1);

    this.refreshAllCellVisuals();
  }

  private clearPlacedVisuals(): void {
    this.placedMap.forEach((rec) => {
      this.dioramaRoot.remove(rec.visual.group);
      this.disposePlacedVisual(rec.visual);
      if (rec.shadowMesh) {
        this.dioramaRoot.remove(rec.shadowMesh);
        (rec.shadowMesh.material as THREE.Material).dispose();
      }
    });
    this.placedMap.clear();
  }

  private disposeWave(_w: WaveSurgeEntity): void {
    // Unified fluid solver: waves deform the single ocean surface directly (zero separate mesh disposal!)
  }

  private clearBucketAnims(): void {
    for (const b of this.bucketAnims) {
      this.dioramaRoot.remove(b.group);
      this.disposeSubtree(b.group);
      b.mat.dispose();
    }
    this.bucketAnims = [];
  }

  private clearFreeProps(): void {
    for (const fp of this.freeProps) {
      this.dioramaRoot.remove(fp.visual.group);
      this.disposePlacedVisual(fp.visual);
      if (fp.shadowMesh) {
        this.dioramaRoot.remove(fp.shadowMesh);
        (fp.shadowMesh.material as THREE.Material).dispose();
      }
    }
    this.freeProps = [];
  }

  private clearActiveCombat(): void {
    this.crabs.forEach((c) => {
      this.dioramaRoot.remove(c.visual.group);
      this.disposeSubtree(c.visual.group);
    });
    this.crabs = [];
    this.waves.forEach((w) => this.disposeWave(w));
    this.waves = [];
    this.trailingWaveQueue = [];
    this.afterWaveEnergy = 0;
    this.dangerCalmTimer = 0;
    this.castleEvacNotified = false;
    this.npcInCastle.clear();
    if (this.fluidGrid) {
      this.syncFluidObstacles();
      this.fluidGrid.resetToSeaLevel(this.metrics.waterLevel + this.seaLevelOffset);
    }
    this.projectiles.forEach((p) => this.dioramaRoot.remove(p.mesh));
    this.projectiles = [];
    this.sandClumps.forEach((sc) => this.dioramaRoot.remove(sc.mesh));
    this.sandClumps = [];
    this.clearBeachTrash();
    this.clearWaterRipples();
    this.resetFootprints();
    this.crabsToSpawn = [];
    this.waveSurgesToSpawn = 0;
  }

  public clearBeachTrash(): void {
    for (const tr of this.beachTrash) {
      this.dioramaRoot.remove(tr.mesh);
    }
    this.beachTrash = [];
    this.emitHud();
  }

  private clearCollectibles(): void {
    this.collectibles.forEach((c) => {
      this.dioramaRoot.remove(c.mesh);
      this.disposeSubtree(c.mesh);
    });
    this.collectibles = [];
  }

  private applySnapshot(snap: SaveSnapshot): void {
    this.clearActiveCombat();
    this.clearCollectibles();
    this.clearFreeProps();
    this.clearBucketAnims();
    this.mode = snap.mode;
    this.dioramaSize = snap.dioramaSize;
    if (snap.customCols !== undefined || snap.customRows !== undefined) {
      const clamped = clampCustomDims(snap.customCols ?? this.customCols, snap.customRows ?? this.customRows);
      this.customCols = clamped.cols;
      this.customRows = clamped.rows;
    }
    this.oceanScale = THREE.MathUtils.clamp(
      snap.oceanScale ?? DEFAULT_OCEAN_SCALE,
      MIN_OCEAN_SCALE,
      MAX_OCEAN_SCALE,
    );
    this.autoTimeCycle = snap.autoTimeCycle !== undefined ? Boolean(snap.autoTimeCycle) : true;
    this.timeSpeed = this.autoTimeCycle ? (this.timeSpeed === 0 ? 1 : this.timeSpeed) : 0;
    this.lushness = snap.lushness;
    this.sandPalette = snap.sandPalette || 'tropical';
    this.customWaterColor = snap.customWaterColor ?? null;
    this.waterClarity = THREE.MathUtils.clamp(snap.waterClarity ?? DEFAULT_WATER_CLARITY, 0, 1);
    this.waterDepthContrast = THREE.MathUtils.clamp(snap.waterDepthContrast ?? DEFAULT_WATER_DEPTH_CONTRAST, 0, 1);
    this.landscape = snap.landscape || 'beach';
    this.scenario = snap.scenario || 'normal';
    this.sunCustom = Boolean(snap.sunCustom);
    this.sunAzimuth = snap.sunAzimuth ?? 42;
    this.sunElevation = snap.sunElevation ?? 46;
    this.terrainOffset.fill(0);
    if (Array.isArray(snap.terrainOffset) && snap.terrainOffset.length === this.terrainOffset.length) {
      for (let i = 0; i < this.terrainOffset.length; i++) {
        this.terrainOffset[i] = THREE.MathUtils.clamp(snap.terrainOffset[i], -2.55, 2.35);
      }
    }
    this.deletedWorldObstacles = new Set(Array.isArray(snap.deletedWorldObstacles) ? snap.deletedWorldObstacles : []);
    this.metrics = getDioramaMetrics(this.dioramaSize, this.customCols, this.customRows, this.oceanScale);
    this.grid = createInitialGrid(this.metrics);
    this.rebuildGridIndex();
    this.buildDioramaWorld();
    this.applyCameraBounds(true);

    this.coins = snap.coins;
    this.wave = snap.wave;
    this.bestWave = Math.max(this.bestWave, snap.bestWave);
    this.keepHp = snap.keepHp;
    this.maxKeepHp = snap.maxKeepHp;
    this.season = snap.season;
    this.timeOfDay = snap.timeOfDay;
    this.timeCycleClock = clockForTimeOfDay(this.timeOfDay);
    this.seaStateMode = snap.seaStateMode ?? 'auto';
    if (this.seaStateMode !== 'auto') {
      this.activeSeaState = this.seaStateMode;
      const preset = SEA_STATE_PRESETS[this.activeSeaState];
      this.seaLevelOffset = preset.levelOffset;
      this.seaFoamScale = preset.foamScale;
      this.seaSwashReach = preset.swashReach;
      this.seaSpeedScale = preset.speedScale;
      this.seaTideAmp = preset.tideAmp;
      this.oceanChop = preset.chop;
    }
    this.wavePowerMode = snap.wavePowerMode ?? 'auto';
    this.activeWavePower = this.resolveActiveWavePower(false);
    this.weatherMode = snap.weatherMode ?? 'clear';
    this.autoWeather = snap.autoWeather ?? false;
    const wp = WEATHER_PRESETS[this.weatherMode];
    this.windStrength = wp.windStrength;
    this.humidity = wp.humidity;
    this.rainIntensity = wp.rainIntensity;
    this.weatherDarken = wp.skyDarken;
    this.erosionEnabled = snap.erosionEnabled ?? true;
    this.waterViscosity = THREE.MathUtils.clamp(snap.waterViscosity ?? 0.35, 0.15, 1.0);
    this.bottlesFound = Math.max(0, Math.round(snap.bottlesFound ?? 0));
    this.tools = { ...snap.tools };

    for (const savedCell of snap.cells) {
      const target = this.grid.find((c) => c.id === savedCell.id);
      if (!target) continue;
      target.kind = savedCell.kind;
      target.stackLevel = savedCell.stackLevel;
      target.maxHp = savedCell.maxHp;
      target.collapsed = Boolean(savedCell.collapsed);
      target.erosion = target.collapsed
        ? 1
        : Math.max(0, Math.min(1, savedCell.erosion ?? 0));
      target.hp = target.collapsed ? 0 : Math.min(savedCell.hp, savedCell.maxHp);
      target.moundRise = 1;
      target.collapseStyle = pickRandomCollapseStyle(savedCell.kind);
      target.collapseDirX = (Math.random() - 0.5) * 1.4;
      target.collapseSeed = Math.random() * 100;
      target.permPushX = savedCell.permPushX ?? 0;
      target.permPushZ = savedCell.permPushZ ?? 0;
      target.permTiltX = savedCell.permTiltX ?? 0;
      target.permTiltZ = savedCell.permTiltZ ?? 0;
      target.permRotY = savedCell.permRotY ?? 0;
      target.offsetY = savedCell.offsetY ?? 0;
      target.burial = savedCell.burial ?? 0;
      target.vy = 0;
      target.vTiltX = 0;
      target.vTiltZ = 0;
      target.isAirborne = false;
      target.suspended = Boolean(savedCell.offsetY && savedCell.offsetY > 0.08);
    }
    this.refreshAllCellVisuals();
    if (Array.isArray(snap.freeProps)) {
      for (const fp of snap.freeProps) {
        const spawned = this.spawnFreeProp(fp.kind, fp.x, fp.z, fp.rotY, fp.scale, false, true);
        if (spawned) {
          if (typeof fp.y === 'number') {
            spawned.y = fp.y;
            spawned.suspended = fp.y > this.effectiveGroundY(fp.x, fp.z) + 0.25;
          }
          if (typeof fp.tiltX === 'number') spawned.tiltX = fp.tiltX;
          if (typeof fp.tiltZ === 'number') spawned.tiltZ = fp.tiltZ;
          if (typeof fp.burial === 'number') spawned.burial = fp.burial;
          if (typeof fp.maxHp === 'number') spawned.maxHp = fp.maxHp;
          if (typeof fp.hp === 'number') spawned.hp = fp.hp;
          if (typeof fp.erosion === 'number') spawned.erosion = fp.erosion;
        }
      }
    }
    if (this.voxelSand) {
      this.clearVoxelChunkMeshes();
      if (snap.voxelSand && this.voxelSand.loadSparse(snap.voxelSand)) {
        this.rebuildAllVoxelChunks();
      } else if (this.voxelSand.isFullTerrain()) {
        this.voxelSand.reset();
        this.rebuildAllVoxelChunks();
      }
      this.updateBeachGeometryFromErosion();
    }
    if (snap.fineCastles && snap.fineCastles.length > 0) {
      this.loadFineCastleRecipes(snap.fineCastles);
    } else {
      this.clearFineCastleStamps();
    }
    this.applyAtmosphereInstant();
  }

  private getTargetSandColor(baseHex: number, seasonFactor = 0.14): THREE.Color {
    const sp = SEASON_PALETTES[this.season];
    return _color.setHex(baseHex).lerp(_color2.setHex(sp.sandTint), this.season === 'winter' ? 0.24 : seasonFactor);
  }

  private getTargetWaterColors(outMain: THREE.Color, outDeep: THREE.Color): void {
    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];
    const scratch = this.waterScratchColor;
    if (this.customWaterColor && /^#[0-9a-fA-F]{6}$/.test(this.customWaterColor)) {
      outMain.set(this.customWaterColor);
      if (this.timeOfDay === 'morning') {
        outMain.lerp(scratch.setHex(tp.waterColor), 0.10);
      } else if (this.timeOfDay === 'sunset') {
        outMain.lerp(scratch.setHex(tp.waterColor), 0.16).multiplyScalar(0.90);
      } else if (this.timeOfDay === 'night') {
        outMain.lerp(scratch.setHex(tp.waterColor), 0.28).multiplyScalar(0.42);
      }
      const deepMul = THREE.MathUtils.lerp(0.72, 0.24, this.waterDepthContrast);
      outDeep.copy(outMain).multiplyScalar(deepMul).lerp(scratch.setHex(0x0c2e40), 0.22 * this.waterDepthContrast);
    } else {
      outMain.setHex(tp.waterColor).lerp(scratch.setHex(sp.waterTintShift), 0.32);
      const deepMul = THREE.MathUtils.lerp(0.68, 0.40, this.waterDepthContrast);
      outDeep.setHex(tp.waterDeep).multiplyScalar(deepMul);
    }
  }

  private applyAtmosphereInstant(): void {
    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];
    const sand = SAND_PALETTES[this.sandPalette];
    this.currentSunColor.setHex(tp.sunColor);
    this.currentFogColor.setHex(tp.fogColor);
    this.getTargetWaterColors(this.currentWaterColor, this.currentDeepWaterColor);
    this.currentSkyTop.setHex(tp.skyTop);
    this.currentSkyHorizon.setHex(tp.skyHorizon);
    this.currentHemiSky.setHex(tp.hemiSky);
    this.currentHemiGround.setHex(tp.hemiGround);
    this.currentRimColor.setHex(tp.rimColor);
    this.currentFoamColor.setHex(tp.foamColor);
    this.currentSandTint.copy(this.getTargetSandColor(sand.beachTint, 0.14));
    this.currentCastleSand.copy(this.getTargetSandColor(sand.castleTint, 0.14));
    this.currentDarkSand.copy(this.getTargetSandColor(sand.darkTint, 0.14));
    this.currentWetRingColor.setHex(sand.wetRingTint);
    this.currentStrataTint.copy(this.getTargetSandColor(sand.strataTint, 0.16));
    this.currentGrassTint.setHex(sp.grassTint);
    this.currentFoliage.setHex(sp.foliage);
    this.currentFoliageAlt.setHex(sp.foliageAlt);
    this.currentRock.setHex(sp.rockTint);
    this.currentParticleColor.setHex(sp.particleColor);
    this.currentLanternGlow = tp.lanternGlow;
    this.syncAtmosphereUniforms();
  }

  private syncAtmosphereUniforms(): void {
    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];

    this.sunLight.color.copy(this.currentSunColor);
    this.hemiLight.color.copy(this.currentHemiSky);
    this.hemiLight.groundColor.copy(this.currentHemiGround);
    this.rimLight.color.copy(this.currentRimColor);
    // Blend fog & sky dome naturally into overcast slate during fog/rain/storm + flash on lightning!
    const fogCloudMul = Math.min(0.82, this.weatherDarken * 1.15);
    const overcastFogHex = this.timeOfDay === 'night' ? 0x1e2838 : 0x7a8a9c;
    const overcastTopHex = this.timeOfDay === 'night' ? 0x162030 : 0x45566a;
    const overcastHorizHex = this.timeOfDay === 'night' ? 0x263244 : 0x6f8092;
    this.fog.color.copy(this.currentFogColor).lerp(_color.setHex(overcastFogHex), fogCloudMul);
    this.skyMat.uniforms.topColor.value.copy(this.currentSkyTop).lerp(_color.setHex(overcastTopHex), fogCloudMul);
    this.skyMat.uniforms.horizonColor.value.copy(this.currentSkyHorizon).lerp(_color.setHex(overcastHorizHex), fogCloudMul);
    if (this.lightningFlash > 0.01) {
      _color.setHex(0xd6e8ff);
      this.fog.color.lerp(_color, this.lightningFlash * 0.35);
      this.skyMat.uniforms.topColor.value.lerp(_color, this.lightningFlash * 0.42);
      this.skyMat.uniforms.horizonColor.value.lerp(_color, this.lightningFlash * 0.48);
    }
    this.waterTopMat.color.copy(this.currentWaterColor);
    this.waterGlassMat.color.copy(this.currentWaterColor);
    const bioAmt = THREE.MathUtils.clamp((this.currentLanternGlow - 0.25) / 0.65, 0, 1);
    if (bioAmt > 0.02) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 1.4);
      _color.setHex(0x2dd4bf).lerp(_color2.setHex(0x67e8f9), pulse);
      this.foamMat.color.copy(this.currentFoamColor).lerp(_color, bioAmt * (0.52 + pulse * 0.22));
      this.foamMat.opacity = 0.54 + bioAmt * (0.14 + pulse * 0.10);
    } else {
      this.foamMat.color.copy(this.currentFoamColor);
      this.foamMat.opacity = 0.54;
    }
    if (this.foamBackMat) {
      this.foamBackMat.color.copy(this.foamMat.color).lerp(_color.setHex(0xe5f6fc), 0.22);
      this.foamBackMat.opacity = 0.34 + bioAmt * (0.10 + (0.5 + 0.5 * Math.sin(this.elapsed * 1.4)) * 0.08);
    }
    this.beachMat.color.copy(this.currentSandTint);
    this.mats.sandCastle.color.copy(this.currentCastleSand);
    if (this.voxelSandMat) {
      this.voxelSandMat.color.copy(this.currentSandTint);
    }
    this.mats.sandDark.color.copy(this.currentDarkSand);
    this.mats.sandWet.color.copy(this.currentDarkSand).multiplyScalar(0.76);
    this.strataMat.color.copy(this.currentStrataTint);
    this.placedMap.forEach((rec) => {
      if (rec.visual.wetSandMat) {
        rec.visual.wetSandMat.color.copy(this.currentCastleSand);
      }
      if (rec.visual.wetSandDarkMat) {
        rec.visual.wetSandDarkMat.color.copy(this.currentDarkSand);
      }
      if (rec.visual.wetBaseRing) {
        (rec.visual.wetBaseRing.material as THREE.MeshStandardMaterial).color.copy(this.currentWetRingColor);
      }
    });
    for (const fp of this.freeProps) {
      if (fp.visual.wetSandMat) {
        fp.visual.wetSandMat.color.copy(this.currentCastleSand);
      }
      if (fp.visual.wetSandDarkMat) {
        fp.visual.wetSandDarkMat.color.copy(this.currentDarkSand);
      }
      if (fp.visual.wetBaseRing) {
        (fp.visual.wetBaseRing.material as THREE.MeshStandardMaterial).color.copy(this.currentWetRingColor);
      }
    }
    for (const obs of this.worldObstacles) {
      if (obs.kind === 'keep') {
        if (obs.wetSandMat) obs.wetSandMat.color.copy(this.currentCastleSand);
        if (obs.wetSandDarkMat) obs.wetSandDarkMat.color.copy(this.currentDarkSand);
        if (obs.wetBaseRing) {
          (obs.wetBaseRing.material as THREE.MeshStandardMaterial).color.copy(this.currentWetRingColor);
        }
      } else if (obs.kind === 'rock' || obs.kind === 'lighthouse') {
        obs.baseHex = this.currentRock.getHex();
        obs.wetHex = _color.copy(this.currentRock).multiplyScalar(0.45).getHex();
      }
    }
    this.mats.grass.color.copy(this.currentGrassTint);
    this.mats.foliage.color.copy(this.currentFoliage);
    this.mats.foliageAlt.color.copy(this.currentFoliageAlt);
    this.mats.palmFrondMat.color.copy(this.currentFoliage).lerp(_color.setHex(0xffffff), 0.62);
    // Preserve natural olive-sage coastal grass tuft shading (blend lightly toward season tint)
    this.mats.grassTuftMat.color.setHex(0xffffff).lerp(this.currentGrassTint, 0.18);
    this.mats.shrubLeafMat.color.copy(this.currentFoliage).lerp(_color.setHex(0xffffff), 0.54);
    this.mats.rock.color.copy(this.currentRock);
    this.seasonalMat.color.copy(this.currentParticleColor);

    // Sync sky cloud tint cleanly with time-of-day lighting (warm peach sunset, soft slate night!)
    if (this.mats.cloudMat) {
      const targetCloudHex =
        this.timeOfDay === 'night'
          ? 0x45587a
          : this.timeOfDay === 'sunset'
            ? 0xffb38a
            : this.timeOfDay === 'morning'
              ? 0xfff0e0
              : 0xffffff;
      this.mats.cloudMat.color.setHex(targetCloudHex);
      this.mats.cloudMat.opacity = this.timeOfDay === 'night' ? 0.56 : 0.88;
    }

    // Sync clipped cloud shadows & sun projection offset in both sand and water shaders!
    _v3.copy(this.sunLight.position).normalize();
    this.waterUniforms.uSunDir.value.copy(_v3);
    this.waterUniforms.uSunColor.value.copy(this.currentSunColor);
    this.waterUniforms.uClarity.value = this.waterClarity;
    this.waterUniforms.uDepthContrast.value = this.waterDepthContrast;
    const ambientMul =
      this.timeOfDay === 'night'
        ? 0.24
        : this.timeOfDay === 'sunset'
          ? 0.66
          : this.timeOfDay === 'morning'
            ? 0.86
            : 1.0;
    this.waterUniforms.uAmbientLight.value = ambientMul * Math.max(0.45, 1.0 - this.weatherDarken * 0.42);
    const sunBase =
      this.timeOfDay === 'night'
        ? 0.0
        : this.timeOfDay === 'sunset'
          ? 0.35
          : this.timeOfDay === 'morning'
            ? 0.78
            : 1.0;
    this.waterUniforms.uSunIntensity.value = sunBase * Math.max(0.25, 1.0 - this.weatherDarken * 0.65);
    this.waterUniforms.uFoamColor.value.copy(this.currentFoamColor);
    this.waterUniforms.uSkyHorizonColor.value.copy(this.skyMat.uniforms.horizonColor.value);
    this.waterUniforms.uSandTint.value.copy(this.currentSandTint);
    if (this.customWaterColor) {
      this.waterUniforms.uShallowColor.value
        .copy(this.currentWaterColor)
        .lerp(_color.setHex(0xe8fbff), 0.34 * ambientMul + 0.06);
    } else {
      this.waterUniforms.uShallowColor.value
        .copy(this.currentWaterColor)
        .lerp(_color.setHex(0xb6f4ff), 0.48 * ambientMul + 0.08);
    }
    this.waterUniforms.uMidColor.value
      .copy(this.currentWaterColor)
      .lerp(_color.copy(this.currentDeepWaterColor), 0.38);
    this.waterUniforms.uDeepColor.value.copy(this.currentDeepWaterColor);
    if (this.rimLineMat) {
      this.rimLineMat.color
        .copy(this.waterUniforms.uShallowColor.value)
        .lerp(this.currentFoamColor, 0.42 * ambientMul + 0.14);
      this.rimLineMat.opacity = 0.28 + 0.36 * ambientMul;
    }
    if (this.causticsMat) {
      this.causticsMat.color
        .copy(this.waterUniforms.uShallowColor.value)
        .lerp(_color.setHex(0xffffff), 0.42 * ambientMul);
    }
    this.waterUniforms.uChop.value = this.oceanChop;
    this.waterUniforms.uFoamScale.value = this.seaFoamScale;
    this.waterUniforms.uSeaLevel.value = this.seaLevelOffset;
    const wrappedShaderTime = this.elapsed % 3600;
    this.waterUniforms.uTime.value = wrappedShaderTime;
    const cloudOp = this.timeOfDay === 'night' ? 0.0 : this.timeOfDay === 'sunset' ? 0.08 : 0.14;
    this.beachUniforms.uCloudTime.value = wrappedShaderTime;
    this.beachUniforms.uCloudOpacity.value = cloudOp;
    this.beachUniforms.uSunOffset.value.set(-_v3.x * 2.4, -_v3.z * 2.4);
    this.waterUniforms.uCloudTime.value = wrappedShaderTime;
    this.waterUniforms.uCloudOpacity.value = cloudOp * 0.85;
    this.waterUniforms.uSunOffset.value.set(-_v3.x * 2.4, -_v3.z * 2.4);

    // Smoothly scroll procedural water normal & roughness textures in opposing breeze directions
    if (this.textures.waterNormal) {
      this.textures.waterNormal.offset.set(this.elapsed * 0.018, this.elapsed * 0.012);
    }
    if (this.textures.waterRoughness) {
      this.textures.waterRoughness.offset.set(-this.elapsed * 0.011, this.elapsed * 0.008);
    }

    if (this.sunDiscMesh && this.sunGlowMesh) {
      this.sunDiscMesh.position.copy(_v3).multiplyScalar(86);
      this.sunGlowMesh.position.copy(this.sunDiscMesh.position);
      const isNight = this.timeOfDay === 'night';
      const isSunset = this.timeOfDay === 'sunset';
      const isMorning = this.timeOfDay === 'morning';
      const desiredMap = isNight ? this.textures.moonMap : this.textures.sunCoreMap;
      if (this.sunDiscMat.map !== desiredMap) {
        this.sunDiscMat.map = desiredMap;
        this.sunDiscMat.needsUpdate = true;
      }
      this.sunDiscMat.color.setHex(
        isNight ? 0xeaf2ff : isSunset ? 0xffb36c : isMorning ? 0xffeccf : 0xfffaf0,
      );
      this.sunGlowMat.color.setHex(
        isNight ? 0x8bb6f2 : isSunset ? 0xff8244 : isMorning ? 0xffd9a0 : 0xffe19c,
      );
      const sunVisMul = Math.max(0.12, 1 - this.weatherDarken * 1.25);
      this.sunDiscMat.opacity = Math.max(0.16, 1 - this.weatherDarken * 1.15);
      this.sunGlowMat.opacity = (isNight ? 0.34 : isSunset ? 0.68 : isMorning ? 0.56 : 0.52) * sunVisMul;
      const dScale = isSunset ? 1.38 : isNight ? 0.78 : isMorning ? 1.12 : 1.02;
      this.sunDiscMesh.scale.set(12.2 * dScale, 12.2 * dScale, 1);
      this.sunGlowMesh.scale.set(29.0 * dScale, 29.0 * dScale, 1);
    }

    // Softly tint clouds to harmonize with morning/noon/sunset/night AND moody overcast storms + lightning flash!
    const baseCloudHex =
      this.timeOfDay === 'night'
        ? 0x7b8da8
        : this.timeOfDay === 'sunset'
          ? 0xffcfab
          : this.timeOfDay === 'morning'
            ? 0xfff0dc
            : 0xffffff;
    const stormCloudHex = this.timeOfDay === 'night' ? 0x2c3648 : 0x5c6d82;
    this.mats.cloudMat.color
      .setHex(baseCloudHex)
      .lerp(_color.setHex(stormCloudHex), Math.min(0.88, this.weatherDarken * 1.35));
    if (this.lightningFlash > 0.01) {
      this.mats.cloudMat.color.lerp(_color.setHex(0xe8f2ff), this.lightningFlash * 0.55);
    }

    const wpCur = WEATHER_PRESETS[this.weatherMode];
    const beamBoost = this.rainIntensity * 0.36 + this.weatherDarken * 0.42 + wpCur.beamBoost * 0.52;
    this.waterUniforms.uRainAmt.value = this.rainIntensity;
    this.waterUniforms.uWeatherDarken.value = this.weatherDarken;
    this.waterUniforms.uLightningFlash.value = this.lightningFlash;

    // Pack the 2 brightest active local lamps / campfires / keep lantern / mini-lighthouses for real water & wet-sand reflections!
    let l1Found = false;
    let l2Found = false;
    let l1Int = 0;
    let l2Int = 0;
    const considerLamp = (pos: THREE.Vector3, col: THREE.Color, intensity: number) => {
      if (intensity <= 0.05) return;
      if (!l1Found || intensity > l1Int) {
        if (l1Found) {
          this.waterUniforms.uLamp2Pos.value.copy(this.waterUniforms.uLampPos.value);
          this.waterUniforms.uLamp2Color.value.copy(this.waterUniforms.uLampColor.value);
          this.waterUniforms.uLamp2Intensity.value = l1Int;
          l2Int = l1Int;
          l2Found = true;
        }
        this.waterUniforms.uLampPos.value.copy(pos);
        this.waterUniforms.uLampColor.value.copy(col);
        this.waterUniforms.uLampIntensity.value = intensity;
        l1Int = intensity;
        l1Found = true;
      } else if (!l2Found || intensity > l2Int) {
        this.waterUniforms.uLamp2Pos.value.copy(pos);
        this.waterUniforms.uLamp2Color.value.copy(col);
        this.waterUniforms.uLamp2Intensity.value = intensity;
        l2Int = intensity;
        l2Found = true;
      }
    };
    this.placedMap.forEach((rec) => {
      if (rec.visual.lanternLight && rec.visual.lanternLight.intensity > 0.1) {
        rec.visual.lanternLight.getWorldPosition(_v3);
        considerLamp(_v3, rec.visual.lanternLight.color, Math.min(2.2, rec.visual.lanternLight.intensity * 0.48));
      }
    });
    for (const fp of this.freeProps) {
      if (fp.visual.lanternLight && fp.visual.lanternLight.intensity > 0.1) {
        fp.visual.lanternLight.getWorldPosition(_v3);
        considerLamp(_v3, fp.visual.lanternLight.color, Math.min(2.2, fp.visual.lanternLight.intensity * 0.48));
      }
    }
    if (this.keepLanternLight && this.keepLanternLight.intensity > 0.1) {
      this.keepLanternLight.getWorldPosition(_v3);
      considerLamp(_v3, this.keepLanternLight.color, Math.min(1.6, this.keepLanternLight.intensity * 0.42));
    }
    // Include playable Explorer's held lantern & flashlight in live water & wet-sand specular reflections!
    const expLanternInt = this.explorer.getLanternWorldInfo(this._expLightPos, this._expLightCol);
    if (expLanternInt > 0.1) {
      considerLamp(this._expLightPos, this._expLightCol, Math.min(2.4, expLanternInt * 0.52));
    }
    if (!l1Found) this.waterUniforms.uLampIntensity.value = 0;
    if (!l2Found) this.waterUniforms.uLamp2Intensity.value = 0;

    if (this.explorer.getFlashlightWorldInfo(this._expLightPos, this._expLightDir)) {
      this.waterUniforms.uBeamPos.value.copy(this._expLightPos);
      this.waterUniforms.uBeamDir.value.copy(this._expLightDir);
      this.waterUniforms.uBeamIntensity.value = Math.min(
        1.45,
        0.38 + (this.timeOfDay === 'night' ? 0.92 : this.timeOfDay === 'sunset' ? 0.5 : 0.18) + beamBoost,
      );
    } else if (this.lighthouseSpot && this.lighthouseBeam) {
      this.lighthouseSpot.getWorldPosition(_v3);
      this.lighthouseSpot.target.getWorldPosition(_v3b);
      this.waterUniforms.uBeamPos.value.copy(_v3);
      this.waterUniforms.uBeamDir.value.copy(_v3b).sub(_v3).normalize();
      const baseBeam =
        this.timeOfDay === 'night'
          ? 0.96
          : this.timeOfDay === 'sunset'
            ? 0.54
            : this.timeOfDay === 'morning'
              ? 0.22
              : 0.04;
      this.waterUniforms.uBeamIntensity.value = Math.min(1.38, baseBeam + beamBoost);
    }

    const dampGlow = Math.min(1.0, this.currentLanternGlow + this.weatherDarken * 0.58);
    this.mats.lanternEmissive.emissiveIntensity = 0.28 + dampGlow * 1.28;
    if (this.keepLanternLight) this.keepLanternLight.intensity = dampGlow * 2.5;
    if (this.lighthouseLight) this.lighthouseLight.intensity = dampGlow * 4.5;
    if (this.lighthouseSpot) {
      const baseSpot =
        this.timeOfDay === 'night'
          ? 48
          : this.timeOfDay === 'sunset'
            ? 24
            : this.timeOfDay === 'morning'
              ? 8.5
              : 1.5;
      const spotTarget = Math.min(72, baseSpot + beamBoost * 34);
      this.lighthouseSpot.intensity = THREE.MathUtils.lerp(
        this.lighthouseSpot.intensity,
        spotTarget,
        0.09,
      );
    }

    if (this.lighthouseBeam) {
      const baseOp =
        this.timeOfDay === 'night'
          ? 0.30
          : this.timeOfDay === 'sunset'
            ? 0.18
            : this.timeOfDay === 'morning'
              ? 0.07
              : 0.0;
      const targetOp = Math.min(0.46, baseOp + beamBoost * 0.24);
      for (const child of this.lighthouseBeam.children) {
        if ((child as THREE.Mesh).isMesh) {
          const mat = (child as THREE.Mesh).material as THREE.ShaderMaterial;
          if (mat.uniforms?.uOpacity) {
            mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(
              mat.uniforms.uOpacity.value,
              targetOp,
              0.09,
            );
          }
        }
      }
    }

    this.mats.snowCap.opacity = THREE.MathUtils.lerp(
      this.mats.snowCap.opacity,
      sp.snowOpacity,
      0.08,
    );

    const starTarget = this.timeOfDay === 'night' ? 0.92 : this.timeOfDay === 'sunset' ? 0.22 : 0;
    this.starsMat.opacity = THREE.MathUtils.lerp(this.starsMat.opacity, starTarget, 0.08);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(
      this.renderer.toneMappingExposure,
      tp.exposure,
      0.08,
    );
  }

  private persistAutoSave(): void {
    this.autoSaveDirty = true;
    if (this.autoSaveTimer !== null) return;
    this.autoSaveTimer = window.setTimeout(() => {
      this.autoSaveTimer = null;
      this.flushAutoSaveNow();
    }, 450);
  }

  private flushAutoSaveNow(): void {
    if (this.autoSaveTimer !== null) {
      window.clearTimeout(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
    if (!this.autoSaveDirty) return;
    this.autoSaveDirty = false;
    const snap = buildSnapshot({
      label: 'Simpan Otomatis',
      mode: this.mode,
      dioramaSize: this.dioramaSize,
      customCols: this.customCols,
      customRows: this.customRows,
      oceanScale: this.oceanScale,
      lushness: this.lushness,
      sandPalette: this.sandPalette,
      customWaterColor: this.customWaterColor,
      waterClarity: this.waterClarity,
      waterDepthContrast: this.waterDepthContrast,
      coins: this.coins,
      wave: this.wave,
      bestWave: this.bestWave,
      keepHp: this.keepHp,
      maxKeepHp: this.maxKeepHp,
      season: this.season,
      timeOfDay: this.timeOfDay,
      autoTimeCycle: this.autoTimeCycle,
      seaStateMode: this.seaStateMode,
      wavePowerMode: this.wavePowerMode,
      weatherMode: this.weatherMode,
      autoWeather: this.autoWeather,
      landscape: this.landscape,
      scenario: this.scenario,
      sunCustom: this.sunCustom,
      sunAzimuth: this.sunAzimuth,
      sunElevation: this.sunElevation,
      tools: this.tools,
      grid: this.grid,
      freeProps: this.freeProps.map((p) => ({
        id: p.id,
        kind: p.kind,
        x: p.x,
        z: p.z,
        y: Number(p.y.toFixed(3)),
        rotY: p.rotY,
        scale: p.scale,
        ...(Math.abs(p.tiltX) > 0.01 ? { tiltX: Number(p.tiltX.toFixed(3)) } : {}),
        ...(Math.abs(p.tiltZ) > 0.01 ? { tiltZ: Number(p.tiltZ.toFixed(3)) } : {}),
        ...(p.burial > 0.01 ? { burial: Number(p.burial.toFixed(3)) } : {}),
        hp: Math.round(p.hp),
        maxHp: Math.round(p.maxHp),
        ...(p.erosion > 0.01 ? { erosion: Number(p.erosion.toFixed(3)) } : {}),
      })),
      terrainOffset: this.terrainOffset,
      voxelSand: this.voxelSand?.hasAnyEdits() ? this.voxelSand.serializeSparse(55000) : undefined,
      fineCastles: this.fineCastleStamps.size > 0 ? this.serializeFineCastleRecipes() : undefined,
      deletedWorldObstacles: this.deletedWorldObstacles.size > 0 ? Array.from(this.deletedWorldObstacles) : undefined,
      erosionEnabled: this.erosionEnabled,
      waterViscosity: this.waterViscosity,
      bottlesFound: this.bottlesFound,
    });
    const res = saveAutoSnapshotResult(snap);
    if (res === 'ok') {
      this.autoSavedAt = snap.savedAt;
      this.quotaWarnShown = false;
    } else if (res === 'quota' && !this.quotaWarnShown) {
      this.quotaWarnShown = true;
      this.showToast('Penyimpanan penuh — hapus slot lama atau ratakan Voxel 3D.');
    }
  }

  public setGraphicsPreset(preset: GraphicsPreset): void {
    const presetVals = GRAPHICS_PRESET_SETTINGS[preset];
    this.graphics = {
      ...this.graphics,
      ...presetVals,
    };
    this.adaptiveDprScale = 1.0;
    this.fpsLowWindows = 0;
    this.fpsHighWindows = 0;
    this.applyGraphicsSettings();
    saveGraphicsSettings(this.graphics);
    this.emitHud();
  }

  public setGraphicsSettings(patch: Partial<GraphicsSettings>): void {
    this.graphics = { ...this.graphics, ...patch };
    if (patch.adaptiveFps === false) {
      this.adaptiveDprScale = 1.0;
    }
    this.applyGraphicsSettings();
    saveGraphicsSettings(this.graphics);
    this.emitHud();
  }

  private applyGraphicsSettings(): void {
    if (!this.renderer || !this.sunLight) return;
    this.renderer.setPixelRatio(this.getTargetPixelRatio());
    const enableShadows = !this.isSoftwareGl && this.graphics.shadowQuality !== 'off';
    const targetMapSize = this.graphics.shadowQuality === 'medium' ? 1024 : 2048;
    this.renderer.shadowMap.enabled = enableShadows;
    this.sunLight.castShadow = enableShadows;
    if (enableShadows) {
      if (this.sunLight.shadow.mapSize.width !== targetMapSize) {
        this.sunLight.shadow.mapSize.width = targetMapSize;
        this.sunLight.shadow.mapSize.height = targetMapSize;
        this.sunLight.shadow.map?.dispose();
        this.sunLight.shadow.map = null;
      }
      this.sunLight.shadow.radius = this.graphics.shadowQuality === 'medium' ? 3.0 : 4.2;
    }
    this.renderer.shadowMap.needsUpdate = true;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.syncComposerSize(w, h);
    this.cachedCanvasRect = null;
  }

  private initTiltShiftComposer(w: number, h: number): void {
    this.composer?.dispose();
    this.composer = null;
    this.tiltShiftHPass = null;
    this.tiltShiftVPass = null;
    this.tiltShiftH2Pass = null;
    this.tiltShiftV2Pass = null;
    if (this.isSoftwareGl || !this.renderer || !this.scene || !this.camera) return;

    const tiltShiftVertex = /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    // Steep optical Circle-of-Confusion curve: sharp razor miniature focus ribbon -> lush out-of-focus foreground/background
    const cocFn = /* glsl */ `
      float tiltCoc(float y, float focusY, float halfBand, float feather) {
        float d = abs(y - focusY);
        float c = smoothstep(halfBand, halfBand + feather, d);
        return clamp(c * c * (1.32 - 0.32 * c), 0.0, 1.0);
      }
    `;

    // Wide separable bokeh-weighted Gaussian pass (weights emphasize sunlit HDR glints so highlights turn creamy like a real tilt-shift lens)
    const makeBlurShader = (isHorizontal: boolean, isSecondStage: boolean, applyGrade: boolean) => ({
      uniforms: {
        tDiffuse: { value: null },
        uTexel: { value: new THREE.Vector2(1 / Math.max(1, w), 1 / Math.max(1, h)) },
        uFocusY: { value: 0.48 },
        uHalfBand: { value: 0.13 },
        uFeather: { value: 0.17 },
        uBlurPx: { value: isSecondStage ? 2.4 : 4.2 },
        uSat: { value: 1.12 },
        uContrast: { value: 1.04 },
        uVignette: { value: 0.24 },
      },
      vertexShader: tiltShiftVertex,
      fragmentShader: /* glsl */ `
        uniform sampler2D tDiffuse;
        uniform vec2 uTexel;
        uniform float uFocusY;
        uniform float uHalfBand;
        uniform float uFeather;
        uniform float uBlurPx;
        uniform float uSat;
        uniform float uContrast;
        uniform float uVignette;
        varying vec2 vUv;
        ${cocFn}
        vec4 sampleBokeh(vec2 uv, float w, inout float wSum, float bokehPower) {
          vec4 s = texture2D(tDiffuse, clamp(uv, 0.001, 0.999));
          float lum = dot(s.rgb, vec3(0.2126, 0.7152, 0.0722));
          float boost = 1.0 + bokehPower * smoothstep(0.62, 1.55, lum);
          float wt = w * boost;
          wSum += wt;
          return vec4(s.rgb * wt, s.a * wt);
        }
        void main() {
          float coc = tiltCoc(vUv.y, uFocusY, uHalfBand, uFeather);
          vec3 col;
          float alpha = 1.0;
          if (coc < 0.004 || uBlurPx < 0.05) {
            vec4 c0 = texture2D(tDiffuse, vUv);
            col = c0.rgb;
            alpha = c0.a;
          } else {
            vec2 stepDir = ${isHorizontal ? 'vec2(uTexel.x * uBlurPx * coc, 0.0)' : 'vec2(0.0, uTexel.y * uBlurPx * coc)'};
            float bokehPower = ${isSecondStage ? '0.65' : '1.15'} * coc;
            float wSum = 0.0;
            vec4 acc = sampleBokeh(vUv, 0.148, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 1.0, 0.132, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 1.0, 0.132, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 2.15, 0.106, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 2.15, 0.106, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 3.45, 0.076, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 3.45, 0.076, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 4.90, 0.050, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 4.90, 0.050, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 6.50, 0.030, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 6.50, 0.030, wSum, bokehPower);
            acc += sampleBokeh(vUv + stepDir * 8.20, 0.017, wSum, bokehPower);
            acc += sampleBokeh(vUv - stepDir * 8.20, 0.017, wSum, bokehPower);
            acc /= max(wSum, 0.0001);
            col = acc.rgb;
            alpha = acc.a;
            ${applyGrade ? `
            // Very subtle chromatic optical fringe at far out-of-focus edges
            float ca = coc * coc * uTexel.x * 1.35 * clamp(uBlurPx * 0.25, 0.0, 2.0);
            float rShift = texture2D(tDiffuse, clamp(vUv + vec2(ca, 0.0), 0.001, 0.999)).r;
            float bShift = texture2D(tDiffuse, clamp(vUv - vec2(ca, 0.0), 0.001, 0.999)).b;
            col.r = mix(col.r, rShift, 0.18 * coc);
            col.b = mix(col.b, bShift, 0.18 * coc);
            ` : ''}
          }
          ${applyGrade ? `
          // Miniature toy-lens contrast, saturation punch & warm optical edge vignette
          col = max(vec3(0.0), (col - 0.18) * uContrast + 0.18);
          float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
          col = max(vec3(0.0), mix(vec3(luma), col, uSat));
          vec2 d = (vUv - 0.5) * vec2(1.16, 1.06);
          float vig = 1.0 - smoothstep(0.38, 0.98, length(d)) * uVignette;
          gl_FragColor = vec4(col * vig, alpha);
          ` : `
          gl_FragColor = vec4(col, alpha);
          `}
        }
      `,
    });

    const composer = new EffectComposer(this.renderer);
    composer.setPixelRatio(this.getTargetPixelRatio());
    composer.setSize(w, h);
    composer.addPass(new RenderPass(this.scene, this.camera));
    const hPass = new ShaderPass(makeBlurShader(true, false, false));
    const vPass = new ShaderPass(makeBlurShader(false, false, false));
    const h2Pass = new ShaderPass(makeBlurShader(true, true, false));
    const v2Pass = new ShaderPass(makeBlurShader(false, true, true));
    composer.addPass(hPass);
    composer.addPass(vPass);
    composer.addPass(h2Pass);
    composer.addPass(v2Pass);
    composer.addPass(new OutputPass());
    this.composer = composer;
    this.tiltShiftHPass = hPass;
    this.tiltShiftVPass = vPass;
    this.tiltShiftH2Pass = h2Pass;
    this.tiltShiftV2Pass = v2Pass;
    this.syncComposerSize(w, h);
  }

  private syncComposerSize(w: number, h: number): void {
    if (!this.composer) return;
    const dpr = this.getTargetPixelRatio();
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    // Keep blur radius visually consistent across 1x & 2x DPR displays
    const invW = 1 / Math.max(1, w);
    const invH = 1 / Math.max(1, h);
    this.tiltShiftHPass?.uniforms.uTexel.value.set(invW, invH);
    this.tiltShiftVPass?.uniforms.uTexel.value.set(invW, invH);
    this.tiltShiftH2Pass?.uniforms.uTexel.value.set(invW, invH);
    this.tiltShiftV2Pass?.uniforms.uTexel.value.set(invW, invH);
  }

  private renderScene(): void {
    if (this.composer && !this.isSoftwareGl && this.graphics.tiltShiftEnabled) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  // --- Public API for React UI ---
  public startGame(mode: GameMode, continueSaved = false): void {
    this.audio.unlock();
    this.mode = mode;
    if (!continueSaved) {
      this.setupStarterCastle();
      this.clearCollectibles();
      this.persistAutoSave();
    }
    this.phase = 'prep';
    this.idleOrbitActive = false;
    if (this.mode === 'defense') {
      this.spawnCollectible('coin');
      this.spawnCollectible('pearl');
    }
    this.emitHud();
  }

  public setMode(newMode: GameMode): void {
    if (this.mode === newMode) return;
    this.mode = newMode;
    this.clearActiveCombat();
    this.phase = 'prep';
    this.keepHp = this.maxKeepHp;
    this.showToast(
      newMode === 'sandbox'
        ? 'Mode Sandbox aktif · semua item gratis & bebas.'
        : 'Mode Bertahan aktif · siap lawan ombak & kepiting.',
    );
    this.persistAutoSave();
    this.emitHud();
  }

  public setDioramaSize(size: DioramaSize): void {
    if (this.dioramaSize === size && size !== 'custom') return;
    this.audio.unlock();
    this.rebuildWithSize(size, this.customCols, this.customRows);
  }

  public setCustomDioramaSize(cols: number, rows: number): void {
    this.audio.unlock();
    const clamped = clampCustomDims(cols, rows);
    this.customCols = clamped.cols;
    this.customRows = clamped.rows;
    this.rebuildWithSize('custom', clamped.cols, clamped.rows);
  }

  public setOceanScale(scale: number): void {
    this.audio.unlock();
    const clamped = THREE.MathUtils.clamp(Math.round(scale * 20) / 20, MIN_OCEAN_SCALE, MAX_OCEAN_SCALE);
    if (Math.abs(clamped - this.oceanScale) < 0.01) return;
    this.oceanScale = clamped;
    this.rebuildWithSize(this.dioramaSize, this.customCols, this.customRows);
  }

  private rebuildWithSize(size: DioramaSize, customCols: number, customRows: number): void {
    const oldCells = this.grid.filter((c) => c.kind !== 'empty');
    this.dioramaSize = size;
    this.customCols = customCols;
    this.customRows = customRows;
    this.metrics = getDioramaMetrics(size, customCols, customRows, this.oceanScale);
    this.clearActiveCombat();
    this.clearCollectibles();
    this.clearPlacedVisuals();
    this.grid = createInitialGrid(this.metrics);
    this.rebuildGridIndex();

    // Preserve existing built blocks & erosion/wetness states that still fit inside the new grid
    for (const oc of oldCells) {
      const target = this.grid.find((c) => c.gx === oc.gx && c.gz === oc.gz);
      if (target) {
        target.kind = oc.kind;
        target.hp = oc.hp;
        target.maxHp = oc.maxHp;
        target.stackLevel = oc.stackLevel;
        target.collapsed = oc.collapsed;
        target.erosion = oc.erosion;
        target.wetness = oc.wetness;
        target.wetHeight = oc.wetHeight;
        target.waterStain = oc.waterStain;
        target.tiltAngle = oc.tiltAngle;
        target.collapseStyle = oc.collapseStyle;
        target.collapseDirX = oc.collapseDirX;
        target.collapseSeed = oc.collapseSeed;
        target.moundRise = oc.collapsed ? 1 : oc.moundRise;
      }
    }

    this.buildDioramaWorld();
    this.refreshAllCellVisuals();
    this.applyCameraBounds(true);
    const label =
      size === 'custom'
        ? `Kustom (${customCols}×${customRows} petak)`
        : size === 'mini'
          ? 'Mini'
          : size === 'medium'
            ? 'Sedang'
            : 'Luas';
    this.showToast(`Ukuran diorama diubah ke ${label}.`);
    this.persistAutoSave();
    this.emitHud();
  }

  public setLushness(lush: Lushness): void {
    if (this.lushness === lush) return;
    this.lushness = lush;
    this.buildDioramaWorld();
    this.refreshAllCellVisuals();
    this.persistAutoSave();
    this.emitHud();
  }

  public setSandPalette(palette: SandPaletteId): void {
    if (this.sandPalette === palette) return;
    this.sandPalette = palette;
    this.pebBaseDirty = true;
    this.rebuildMicroPebbles();
    this.resetFootprints();
    this.showToast(`Warna pasir diubah ke ${SAND_PALETTES[palette].label}.`);
    this.persistAutoSave();
    this.emitHud();
  }

  public setCustomWaterColor(hex: string | null): void {
    const clean = hex && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : null;
    if (this.customWaterColor === clean) return;
    this.customWaterColor = clean;
    this.syncAtmosphereUniforms();
    this.persistAutoSave();
    const now = performance.now();
    if (now - this.lastWaterHudEmitAt >= 65) {
      this.lastWaterHudEmitAt = now;
      if (this.pendingWaterHudTimer !== null) {
        window.clearTimeout(this.pendingWaterHudTimer);
        this.pendingWaterHudTimer = null;
      }
      this.emitHud();
    } else if (this.pendingWaterHudTimer === null) {
      this.pendingWaterHudTimer = window.setTimeout(() => {
        this.pendingWaterHudTimer = null;
        this.lastWaterHudEmitAt = performance.now();
        this.emitHud();
      }, 75);
    }
  }

  public setWaterClarity(val: number): void {
    const clamped = THREE.MathUtils.clamp(val, 0, 1);
    if (Math.abs(this.waterClarity - clamped) < 0.005) return;
    this.waterClarity = clamped;
    this.waterUniforms.uClarity.value = clamped;
    this.persistAutoSave();
    this.emitHud();
  }

  public setWaterDepthContrast(val: number): void {
    const clamped = THREE.MathUtils.clamp(val, 0, 1);
    if (Math.abs(this.waterDepthContrast - clamped) < 0.005) return;
    this.waterDepthContrast = clamped;
    this.waterUniforms.uDepthContrast.value = clamped;
    this.syncAtmosphereUniforms();
    this.persistAutoSave();
    this.emitHud();
  }

  private applyRockCrackShader(
    mat: THREE.MeshStandardMaterial,
    damageUniform: { value: number },
    seed: number,
  ): void {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uDamage = damageUniform;
      shader.uniforms.uSeed = { value: seed };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRockPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRockPos = transformed;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uDamage;\nuniform float uSeed;\nvarying vec3 vRockPos;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _dmg = smoothstep(0.06, 0.96, uDamage);
           if (_dmg > 0.001) {
             vec2 _rp = vRockPos.xz * 2.4 + vec2(vRockPos.y * 2.1, uSeed * 0.41);
             float _cA = abs(sin(_rp.x * 3.3 + sin(_rp.y * 2.8 + uSeed) * 1.45));
             float _cB = abs(sin(_rp.y * 3.9 - cos(_rp.x * 3.1 - uSeed * 0.5) * 1.3));
             float _cC = abs(sin((_rp.x - _rp.y) * 5.0 + uSeed * 0.7));
             float _crack = 1.0 - smoothstep(0.02, 0.095 + _dmg * 0.055, min(min(_cA, _cB), _cC * 1.2));
             float _scour = smoothstep(0.42, 0.9, sin(vRockPos.x * 8.2 + vRockPos.y * 6.5 + uSeed) * cos(vRockPos.z * 7.6));
             float _mask = clamp(_crack * _dmg * 0.92 + _scour * _dmg * 0.34, 0.0, 1.0);
             diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.32, 0.30, 0.28), _mask * 0.88);
           }`,
        );
    };
    mat.customProgramCacheKey = () => `rock-crack-v1`;
  }

  private resolveActiveWavePower(boost = false): ActiveWavePower {
    let base: ActiveWavePower;
    if (this.wavePowerMode !== 'auto') {
      base = this.wavePowerMode;
    } else if (this.activeSeaState === 'calm') {
      base = 'gentle';
    } else if (this.activeSeaState === 'moderate') {
      base = 'normal';
    } else {
      const hasBig = this.waves.some((w) => w.isBig);
      base = hasBig ? 'storm' : 'strong';
    }
    if (!boost) return base;
    const idx = WAVE_POWER_ORDER.indexOf(base);
    return WAVE_POWER_ORDER[Math.min(WAVE_POWER_ORDER.length - 1, idx + 1)];
  }

  public setSeaStateMode(mode: SeaStateMode): void {
    if (this.seaStateMode === mode) return;
    this.seaStateMode = mode;
    if (mode !== 'auto') {
      this.activeSeaState = mode;
    }
    if (this.wavePowerMode === 'auto') {
      this.activeWavePower = this.resolveActiveWavePower(false);
    }
    this.showToast(`Kondisi laut: ${SEA_STATE_LABELS[mode]}.`);
    this.persistAutoSave();
    this.emitHud();
  }

  public setWavePowerMode(mode: WavePowerMode): void {
    if (this.wavePowerMode === mode) return;
    this.wavePowerMode = mode;
    this.activeWavePower = this.resolveActiveWavePower(false);
    this.showToast(`Kekuatan ombak: ${WAVE_POWER_LABELS[mode]}.`);
    this.persistAutoSave();
    this.emitHud();
  }

  public setWeatherMode(mode: WeatherMode): void {
    if (this.weatherMode === mode) return;
    this.weatherMode = mode;
    this.autoWeather = false;
    if (mode === 'storm') {
      this.lightningTimer = 2.8;
      if (this.waves.length < 1) {
        this.spawnWaveSurge(true, 'strong');
      }
    }
    this.showToast(`Cuaca: ${WEATHER_LABELS[mode]}.`);
    this.persistAutoSave();
    this.emitHud();
  }

  public setAutoWeather(enabled: boolean): void {
    this.autoWeather = enabled;
    this.weatherCycleTimer = 0;
    this.showToast(enabled ? 'Siklus cuaca otomatis aktif.' : 'Cuaca manual.');
    this.persistAutoSave();
    this.emitHud();
  }

  public sendTestWave(big = false): void {
    this.audio.unlock();
    const powerKey = this.resolveActiveWavePower(big);
    this.spawnWaveSurge(big, powerKey);
    const label = WAVE_POWER_LABELS[powerKey];
    this.showToast(
      big ? `Ombak ${label} dikirim ke pantai!` : `Ombak uji (${label}) dikirim.`,
    );
    this.emitHud();
  }

  public startWave(): void {
    if (this.phase !== 'prep') return;
    this.audio.unlock();
    if (this.mode === 'sandbox') {
      this.sendTestWave();
      return;
    }
    this.phase = 'wave';

    const scoutCount = 4 + Math.floor(this.wave * 1.8);
    const clawCount = this.wave >= 2 ? 1 + Math.floor((this.wave - 1) * 0.9) : 0;
    const hasKing = this.wave % 3 === 0;
    this.crabsToSpawn = [];
    for (let i = 0; i < scoutCount; i++) this.crabsToSpawn.push('scout');
    for (let i = 0; i < clawCount; i++) this.crabsToSpawn.push('claw');
    for (let i = this.crabsToSpawn.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.crabsToSpawn[i], this.crabsToSpawn[j]] = [this.crabsToSpawn[j], this.crabsToSpawn[i]];
    }
    if (hasKing) this.crabsToSpawn.push('king');

    this.crabSpawnTimer = 0.7;
    this.waveSurgesToSpawn = Math.min(2 + Math.floor(this.wave / 2), 6);
    this.waveSurgeTimer = 2.4;
    this.waveClearToast = null;
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'wave') this.phase = 'paused';
    else if (this.phase === 'paused') this.phase = 'wave';
    this.emitHud();
  }

  public retryCurrentWave(): void {
    this.audio.unlock();
    this.clearActiveCombat();
    this.keepHp = this.maxKeepHp;
    for (const cell of this.grid) {
      if (cell.kind !== 'empty') {
        if (cell.collapsed || cell.hp < cell.maxHp * 0.6) {
          cell.hp = Math.round(cell.maxHp * 0.6);
        }
        cell.collapsed = false;
        cell.erosion = 0;
        cell.wetness = 0;
        cell.wetHeight = 0;
        cell.waterStain = 0;
        cell.tiltAngle = 0;
        cell.tiltVel = 0;
        cell.fallProgress = 0;
        cell.hitShake = 0;
        cell.wavePushX = 0;
        cell.wavePushZ = 0;
        cell.wavePushVx = 0;
        cell.wavePushVz = 0;
        cell.permPushX = 0;
        cell.permPushZ = 0;
        cell.permTiltX = 0;
        cell.permTiltZ = 0;
        cell.permRotY = 0;
        cell.toppled = false;
        cell.moundRise = 1;
      }
    }
    this.refreshAllCellVisuals();
    this.coins = Math.max(this.coins, 100);
    this.phase = 'prep';
    this.persistAutoSave();
    this.emitHud();
  }

  public resetIsland(): void {
    this.audio.unlock();
    clearAutoSnapshot();
    this.clearCollectibles();
    this.setupStarterCastle();
    this.phase = 'prep';
    this.persistAutoSave();
    this.showToast('Diorama direset ke contoh awal.');
    this.emitHud();
  }

  public setTool(tool: InteractionTool): void {
    this.selectedTool = tool;
    if (this.activeVoxelTool !== 'none') {
      this.activeVoxelTool = 'none';
      this.isVoxelDragging = false;
      this.cancelDraftWall(false);
      if (this.voxelPreviewMesh) this.voxelPreviewMesh.visible = false;
      if (this.voxelBoxPreviewMesh) this.voxelBoxPreviewMesh.visible = false;
      if (this.voxelCylPreviewMesh) this.voxelCylPreviewMesh.visible = false;
      if (this.voxelConePreviewMesh) this.voxelConePreviewMesh.visible = false;
      this.hideGhostPreview();
      this.pendingVoxelUndo = null;
    }
    this.hideGhostPreview();
    if (tool !== 'move' && tool !== 'inspect') {
      this.selectedObjRef = null;
      this.isDraggingObject = false;
      this.activeGizmoPart = null;
      this.pendingGizmoUndo = null;
      this.vehicleTouchInput.throttle = 0;
      this.vehicleTouchInput.steer = 0;
      this.controls.enabled = true;
      if (this.buildingGizmo) {
        this.buildingGizmo.setState({ visible: false });
        this.buildingGizmo.showLinkPreview(null);
      }
    }
    this.emitHud();
  }

  public clearSelection(): void {
    this.selectedObjRef = null;
    this.isDraggingObject = false;
    this.vehicleTouchInput.throttle = 0;
    this.vehicleTouchInput.steer = 0;
    this.controls.enabled = true;
    this.emitHud();
  }

  public setSelectedObjectPosition(x?: number, y?: number, z?: number): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    const m = this.metrics;
    const limX = m.halfW - 0.35;
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return;
      if (x !== undefined) {
        fp.x = THREE.MathUtils.clamp(x, -limX, limX);
        fp.homeX = fp.x;
        fp.vx = 0;
      }
      if (z !== undefined) {
        fp.z = THREE.MathUtils.clamp(z, m.minZ + 0.35, m.maxZ - 0.35);
        fp.homeZ = fp.z;
        fp.vz = 0;
      }
      if (y !== undefined) {
        fp.y = THREE.MathUtils.clamp(y, m.floorY + 0.3, 9.0);
        fp.vy = 0;
        const surfY = Math.max(this.effectiveGroundY(fp.x, fp.z), fp.buoyant ? this.waterHeightAt(fp.x, fp.z, this.elapsed) : -99);
        fp.suspended = fp.y > surfY + 0.12;
        fp.isAirborne = false;
        if (fp.y > this.effectiveGroundY(fp.x, fp.z) + 0.1) fp.burial = Math.max(0, fp.burial - 0.35);
      }
      fp.visual.group.position.set(fp.x, fp.y, fp.z);
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      if (x !== undefined) {
        obs.x = THREE.MathUtils.clamp(x, -limX, limX);
        obs.homeX = obs.x;
        obs.driftX = 0;
        obs.vx = 0;
      }
      if (z !== undefined) {
        obs.z = THREE.MathUtils.clamp(z, m.minZ + 0.35, m.maxZ - 0.35);
        obs.homeZ = obs.z;
        obs.driftZ = 0;
        obs.vz = 0;
      }
      if (y !== undefined) {
        const gy = this.effectiveGroundY(obs.x, obs.z);
        obs.offsetY = THREE.MathUtils.clamp(y - gy, -1.6, 8.5);
        obs.vy = 0;
        obs.suspended = (obs.offsetY ?? 0) > 0.12;
        obs.isAirborne = false;
      }
      obs.mesh.position.set(obs.x, this.effectiveGroundY(obs.x, obs.z) + (obs.offsetY ?? 0), obs.z);
      this.fluidObstacleDirty = true;
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return;
      const r = entry.stamp.recipe;
      const nx = x !== undefined ? THREE.MathUtils.clamp(x, -limX, limX) : r.wx;
      const nz = z !== undefined ? THREE.MathUtils.clamp(z, m.minZ + 0.35, m.maxZ - 0.35) : r.wz;
      const oldGroundY = this.getTerrainGroundY(r.wx, r.wz);
      const wasGrounded = Math.abs(r.baseY - oldGroundY) < 0.25;
      const ny =
        y !== undefined
          ? THREE.MathUtils.clamp(y, m.floorY + 0.3, 9.0)
          : wasGrounded && (x !== undefined || z !== undefined)
            ? this.getTerrainGroundY(nx, nz)
            : r.baseY;
      this.rebuildFineCastleNode(ref.id, { ...r, wx: nx, baseY: ny, wz: nz });
      this.refreshConnectedSmartWalls(ref.id);
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty') return;
      if (x !== undefined) {
        cell.permPushX = THREE.MathUtils.clamp(x, -limX, limX) - cell.x;
      }
      if (z !== undefined) {
        cell.permPushZ = THREE.MathUtils.clamp(z, m.minZ + 0.35, m.maxZ - 0.35) - cell.z;
      }
      if (y !== undefined) {
        const gy = this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ);
        cell.offsetY = THREE.MathUtils.clamp(y - gy, -1.6, 8.5);
        cell.vy = 0;
        cell.suspended = (cell.offsetY ?? 0) > 0.12;
        cell.isAirborne = false;
        if ((cell.offsetY ?? 0) > 0.1) cell.burial = Math.max(0, (cell.burial ?? 0) - 0.35);
      }
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public setSelectedObjectRotation(rotYDeg?: number, tiltXDeg?: number, tiltZDeg?: number): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return;
      if (rotYDeg !== undefined) {
        fp.rotY = (rotYDeg * Math.PI) / 180;
        fp.baseRotY = fp.rotY;
      }
      if (tiltXDeg !== undefined) fp.tiltX = (tiltXDeg * Math.PI) / 180;
      if (tiltZDeg !== undefined) fp.tiltZ = (tiltZDeg * Math.PI) / 180;
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      if (rotYDeg !== undefined) obs.restRotY = (rotYDeg * Math.PI) / 180 - (obs.baseRotY ?? 0);
      if (tiltXDeg !== undefined) obs.restTiltX = (tiltXDeg * Math.PI) / 180;
      if (tiltZDeg !== undefined) obs.restTiltZ = (tiltZDeg * Math.PI) / 180;
      obs.mesh.rotation.set(obs.restTiltX, (obs.baseRotY ?? 0) + obs.restRotY, obs.restTiltZ);
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry || rotYDeg === undefined) return;
      const r = entry.stamp.recipe;
      const rotY = (rotYDeg * Math.PI) / 180;
      this.rebuildFineCastleNode(ref.id, { ...r, rotY });
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty') return;
      if (rotYDeg !== undefined) cell.permRotY = (rotYDeg * Math.PI) / 180;
      if (tiltXDeg !== undefined) cell.permTiltX = (tiltXDeg * Math.PI) / 180;
      if (tiltZDeg !== undefined) cell.permTiltZ = (tiltZDeg * Math.PI) / 180;
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public setSelectedObjectScale(scale: number): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    const clamped = THREE.MathUtils.clamp(scale, 0.45, 2.2);
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp || isLivingKind(fp.kind)) return;
      fp.scale = clamped;
      fp.visual.group.scale.setScalar(fp.scale);
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      obs.userScale = clamped;
      if (obs.kind === 'lighthouse') {
        obs.mesh.scale.setScalar((obs.baseScaleY || 0.88) * clamped);
      } else {
        obs.mesh.scale.setScalar(clamped);
      }
      this.fluidObstacleDirty = true;
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return;
      const r = entry.stamp.recipe;
      this.rebuildFineCastleNode(ref.id, { ...r, scale: THREE.MathUtils.clamp(clamped, 0.55, 1.8) });
      this.refreshConnectedSmartWalls(ref.id);
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty' || isLivingKind(cell.kind)) return;
      cell.scale = clamped;
      const rec = this.placedMap.get(cell.id);
      if (rec) rec.visual.group.scale.setScalar(clamped);
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public liftSelectedObject(): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    this.audio.unlock();
    this.audio.playBucketLift();
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return;
      fp.y = Math.min(8.5, fp.y + 2.2);
      fp.vy = 0;
      fp.suspended = true;
      fp.isAirborne = false;
      fp.burial = 0;
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      obs.offsetY = Math.min(8.0, (obs.offsetY ?? 0) + 2.2);
      obs.vy = 0;
      obs.suspended = true;
      obs.isAirborne = false;
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return;
      const r = entry.stamp.recipe;
      this.rebuildFineCastleNode(ref.id, { ...r, baseY: Math.min(8.0, r.baseY + 1.5) });
      this.refreshConnectedSmartWalls(ref.id);
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty') return;
      cell.offsetY = Math.min(8.0, (cell.offsetY ?? 0) + 2.2);
      cell.vy = 0;
      cell.suspended = true;
      cell.isAirborne = false;
      cell.burial = 0;
    }
    this.emitHud();
  }

  public dropSelectedObject(): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return;
      fp.suspended = false;
      fp.isAirborne = true;
      fp.vy = Math.min(fp.vy, -0.2);
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      obs.suspended = false;
      obs.isAirborne = true;
      obs.vy = Math.min(obs.vy ?? 0, -0.2);
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return;
      const r = entry.stamp.recipe;
      const gy = this.getTerrainGroundY(r.wx, r.wz);
      this.rebuildFineCastleNode(ref.id, { ...r, baseY: gy });
      this.refreshConnectedSmartWalls(ref.id);
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty') return;
      cell.suspended = false;
      cell.isAirborne = true;
      cell.vy = Math.min(cell.vy ?? 0, -0.2);
    }
    this.emitHud();
  }

  public uprightSelectedObject(): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return;
      fp.tiltX = 0;
      fp.tiltZ = 0;
      fp.vTiltX = 0;
      fp.vTiltZ = 0;
      fp.toppled = false;
      fp.burial = 0;
      fp.suspended = false;
    } else if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return;
      obs.restTiltX = 0;
      obs.restTiltZ = 0;
      obs.tiltAngle = 0;
      obs.tiltVel = 0;
      obs.toppled = false;
      obs.offsetY = 0;
      obs.vy = 0;
      obs.suspended = false;
      obs.isAirborne = false;
    } else if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return;
      const r = entry.stamp.recipe;
      const gy = this.getTerrainGroundY(r.wx, r.wz);
      this.rebuildFineCastleNode(ref.id, { ...r, baseY: gy });
      this.refreshConnectedSmartWalls(ref.id);
    } else {
      const cell = this.gridById.get(ref.id);
      if (!cell || cell.kind === 'empty') return;
      cell.permTiltX = 0;
      cell.permTiltZ = 0;
      cell.tiltAngle = 0;
      cell.tiltVel = 0;
      cell.vTiltX = 0;
      cell.vTiltZ = 0;
      cell.toppled = false;
      cell.burial = 0;
      cell.offsetY = 0;
      cell.suspended = false;
    }
    this.audio.playUpgrade();
    this.persistAutoSave();
    this.emitHud();
  }

  public destroySelectedObject(): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    this.pushUndoState();
    if (ref.source === 'free') {
      const idx = this.freeProps.findIndex((p) => p.id === ref.id);
      if (idx >= 0) this.shatterFreePropAt(idx, true);
    } else if (ref.source === 'world') {
      this.removeWorldObstacle(ref.id, true);
    } else if (ref.source === 'node') {
      this.removeFineCastleNode(ref.id, true);
    } else {
      const cell = this.gridById.get(ref.id);
      if (cell && cell.kind !== 'empty') this.shatterCell(cell, true);
    }
    this.selectedObjRef = null;
    this.persistAutoSave();
    this.emitHud();
  }

  public deleteSelectedObject(): void {
    const ref = this.selectedObjRef;
    if (!ref) return;
    this.pushUndoState();
    if (ref.source === 'free') {
      const idx = this.freeProps.findIndex((p) => p.id === ref.id);
      if (idx >= 0) {
        const rem = this.freeProps.splice(idx, 1)[0];
        this.dioramaRoot.remove(rem.visual.group);
        this.disposePlacedVisual(rem.visual);
        if (rem.shadowMesh) {
          this.dioramaRoot.remove(rem.shadowMesh);
          (rem.shadowMesh.material as THREE.Material).dispose();
        }
        if (isConnectableKind(rem.kind)) {
          this.refreshFreePropConnections(rem.homeX, rem.homeZ);
        }
      }
    } else if (ref.source === 'world') {
      this.removeWorldObstacle(ref.id, false);
    } else if (ref.source === 'node') {
      this.removeFineCastleNode(ref.id, false);
    } else {
      const cell = this.gridById.get(ref.id);
      if (cell && cell.kind !== 'empty') {
        const nids = this.getNeighborIds(cell);
        cell.kind = 'empty';
        cell.hp = 0;
        cell.maxHp = 0;
        cell.collapsed = false;
        cell.erosion = 0;
        cell.burial = 0;
        cell.offsetY = 0;
        cell.suspended = false;
        cell.isAirborne = false;
        this.refreshCellsVisual(nids);
        this.supportCheckDirty = true;
      }
    }
    this.selectedObjRef = null;
    this.audio.playRemove();
    this.persistAutoSave();
    this.emitHud();
  }

  public setSeason(season: Season): void {
    this.season = season;
    this.persistAutoSave();
    this.emitHud();
  }

  public setTimeOfDay(time: TimeOfDay): void {
    this.timeOfDay = time;
    this.autoTimeCycle = false;
    this.timeSpeed = 0;
    this.sunCustom = false;
    // Map timeOfDay cleanly to 24-hour clock (0.29 = 06:57, 0.52 = 12:28, 0.74 = 17:45, 0.92 = 22:04)
    this.timeCycleClock = clockForTimeOfDay(time);
    this.persistAutoSave();
    this.emitHud();
  }

  public setAutoTimeCycle(enabled: boolean): void {
    this.autoTimeCycle = enabled;
    this.timeSpeed = enabled ? (this.timeSpeed === 0 ? 1 : this.timeSpeed) : 0;
    if (enabled) {
      this.sunCustom = false;
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public setAutoSeason(enabled: boolean): void {
    this.autoSeason = enabled;
    this.emitHud();
  }

  public setRemindersEnabled(enabled: boolean): void {
    this.remindersEnabled = enabled;
    if (!enabled) {
      this.activeReminderLabel = null;
      this.activeReminderTimer = 0;
    }
    this.emitHud();
  }

  public toggleWeatherReminder(id: string): void {
    const r = this.weatherReminders.find((item) => item.id === id);
    if (r) r.enabled = !r.enabled;
    this.emitHud();
  }

  public updateWeatherReminder(
    id: string,
    patch: Partial<Pick<WeatherReminder, 'hour' | 'minute' | 'weather' | 'label' | 'enabled'>>,
  ): void {
    const r = this.weatherReminders.find((item) => item.id === id);
    if (!r) return;
    if (patch.hour !== undefined) r.hour = Math.max(0, Math.min(23, Math.floor(patch.hour)));
    if (patch.minute !== undefined) r.minute = Math.max(0, Math.min(59, Math.floor(patch.minute)));
    if (patch.weather !== undefined) r.weather = patch.weather;
    if (patch.label !== undefined) r.label = patch.label;
    if (patch.enabled !== undefined) r.enabled = patch.enabled;
    r.triggeredDay = undefined;
    this.emitHud();
  }

  public addWeatherReminder(hour: number, minute: number, weather: WeatherMode, label?: string): void {
    this.weatherReminders.push({
      id: `rem_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      hour: Math.max(0, Math.min(23, Math.floor(hour))),
      minute: Math.max(0, Math.min(59, Math.floor(minute))),
      weather,
      label: label?.trim() || `Cuaca ${WEATHER_LABELS[weather]}`,
      enabled: true,
    });
    this.emitHud();
  }

  public removeWeatherReminder(id: string): void {
    this.weatherReminders = this.weatherReminders.filter((item) => item.id !== id);
    this.emitHud();
  }

  public setLandscapePreset(preset: LandscapePreset): void {
    if (this.landscape === preset && preset !== 'blank') return;
    const hadVoxel = Boolean(this.voxelSand?.hasAnyEdits());
    this.landscape = preset;
    this.deletedWorldObstacles.clear();
    this.terrainOffset.fill(0);
    this.buildDioramaWorld();
    this.refreshAllCellVisuals();
    if (hadVoxel) {
      this.showToast('Lanskap diganti — bentuk Voxel 3D direset.');
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public resetTerrain(): void {
    this.pushUndoState();
    this.terrainOffset.fill(0);
    this.sandErosion.fill(0);
    this.sandErosionDirty = true;
    if (this.voxelSand) {
      if (this.voxelSand.isFullTerrain()) {
        this.voxelSand.reset();
        this.clearVoxelChunkMeshes();
        this.rebuildAllVoxelChunks();
      } else {
        this.voxelSand.refreshFloorBase(true);
        this.rebuildAllVoxelChunks();
      }
    }
    this.clearFineCastleStamps();
    this.updateBeachGeometryFromErosion();
    this.refreshAllCellVisuals();
    this.persistAutoSave();
    this.showToast('Permukaan pasir direset');
    this.emitHud();
  }

  public setSunPosition(azimuthDeg: number, elevationDeg: number): void {
    this.sunCustom = true;
    this.sunAzimuth = THREE.MathUtils.clamp(azimuthDeg, -180, 180);
    this.sunElevation = THREE.MathUtils.clamp(elevationDeg, 8, 82);
    this.persistAutoSave();
    this.emitHud();
  }

  public resetSunAuto(): void {
    this.sunCustom = false;
    this.persistAutoSave();
    this.emitHud();
  }

  public setPlacementMode(mode: PlacementMode): void {
    this.placementMode = mode;
    this.emitHud();
  }

  public setBuildBrushMode(mode: BuildBrushMode): void {
    this.buildBrushMode = mode;
    this.emitHud();
  }

  public setDrawSpacing(spacing: number): void {
    this.drawSpacing = THREE.MathUtils.clamp(spacing, 0.9, 3.2);
    this.emitHud();
  }

  public setBrushRadius(radius: number): void {
    this.brushRadius = THREE.MathUtils.clamp(radius, 0.8, 4.0);
    if (this.isSculptTool(this.selectedTool)) {
      this.previewRing.scale.setScalar(this.brushRadius * 0.92);
    }
    this.emitHud();
  }

  public setBrushStrength(strength: number): void {
    this.brushStrength = THREE.MathUtils.clamp(strength, 0.2, 1.5);
    this.emitHud();
  }

  public setPlaceRotation(deg: number): void {
    this.placeRotation = ((deg % 360) + 360) % 360;
    const rad = (this.placeRotation * Math.PI) / 180;
    if (this.placementMode === 'free' && !this.isSculptTool(this.selectedTool)) {
      this.previewGroup.rotation.y = rad;
    }
    if (this.voxelBoxPreviewMesh && this.activeVoxelTool !== 'none') {
      this.voxelBoxPreviewMesh.rotation.y = rad;
    }
    if (this.voxelConePreviewMesh && this.activeVoxelTool !== 'none') {
      this.voxelConePreviewMesh.rotation.y = rad + Math.PI / 4;
    }
    if (this.ghostPreviewGroup && this.ghostPreviewGroup.visible) {
      this.ghostPreviewGroup.rotation.y = rad;
    }
    this.emitHud();
  }

  public setPlaceScale(scale: number): void {
    this.placeScale = THREE.MathUtils.clamp(scale, 0.6, 1.6);
    if (this.placementMode === 'free' && !this.isSculptTool(this.selectedTool) && this.selectedTool !== 'remove') {
      this.previewRing.scale.setScalar(0.85 * this.placeScale);
      this.previewArrow.position.z = 0.88 * this.placeScale + 0.16;
    }
    if (this.ghostPreviewGroup && this.ghostPreviewGroup.visible) {
      this.ghostPreviewGroup.scale.setScalar(this.placeScale);
    }
    this.emitHud();
  }

  private hideGhostPreview(): void {
    if (this.ghostPreviewGroup) this.ghostPreviewGroup.visible = false;
    if (this.ghostSdfMesh) this.ghostSdfMesh.visible = false;
    if (this.ghostBoxMesh) this.ghostBoxMesh.visible = false;
    if (this.ghostCylMesh) this.ghostCylMesh.visible = false;
    if (this.ghostConeMesh) this.ghostConeMesh.visible = false;
    if (this.ghostDomeMesh) this.ghostDomeMesh.visible = false;
    if (this.ghostGateGroup) this.ghostGateGroup.visible = false;
  }

  private resolveGhostFineCastleKind(kind: string): FineCastleKind | null {
    switch (kind) {
      case 'tower':
      case 'square_tower':
      case 'cone_spire':
      case 'wall':
      case 'castle_gate':
      case 'castle_bridge':
      case 'castle_fort':
      case 'sand_dome':
      case 'sand_pyramid':
      case 'sand_arch':
      case 'sand_stairs':
      case 'bucket':
        return kind;
      case 'arch':
        return 'castle_gate';
      case 'pyramid':
        return 'sand_pyramid';
      case 'dome':
        return 'sand_dome';
      default:
        return null;
    }
  }

  private getOrBuildGhostSdfGeometry(kind: FineCastleKind): THREE.BufferGeometry | null {
    const cached = this.ghostSdfCache.get(kind);
    if (cached) return cached;
    const stamp = new FineCastleStamp({
      id: `ghost-${kind}`,
      kind,
      wx: 0,
      baseY: 0,
      wz: 0,
      rotY: 0,
      scale: 1,
      stackLevel: 1,
    });
    const data = stamp.buildMergedMesh();
    if (data.triangleCount === 0) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
    geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
    geo.computeBoundingSphere();
    this.ghostSdfCache.set(kind, geo);
    return geo;
  }

  private computeWallInsertRotation(wallRecipe: FineCastleRecipe, fallbackRotY: number): number {
    if (wallRecipe.kind === 'smart_wall' && wallRecipe.linkFromId && wallRecipe.connectedToId) {
      const fromEntry = this.fineCastleStamps.get(wallRecipe.linkFromId);
      const toEntry = this.fineCastleStamps.get(wallRecipe.connectedToId);
      if (fromEntry && toEntry) {
        return calculateAutoAlignRotation(
          { x: fromEntry.stamp.recipe.wx, z: fromEntry.stamp.recipe.wz },
          { x: toEntry.stamp.recipe.wx, z: toEntry.stamp.recipe.wz },
        );
      }
    }
    if (wallRecipe.splinePoints && wallRecipe.splinePoints.length >= 2) {
      const first = wallRecipe.splinePoints[0].pos;
      const last = wallRecipe.splinePoints[wallRecipe.splinePoints.length - 1].pos;
      return calculateAutoAlignRotation({ x: first.x, z: first.z }, { x: last.x, z: last.z });
    }
    if (wallRecipe.kind === 'wall') {
      const ax = Math.cos(wallRecipe.rotY);
      const az = Math.sin(wallRecipe.rotY);
      return calculateAutoAlignRotation(
        { x: wallRecipe.wx - ax, z: wallRecipe.wz - az },
        { x: wallRecipe.wx + ax, z: wallRecipe.wz + az },
      );
    }
    return fallbackRotY;
  }

  private updateGhostPreview(
    kind: string,
    wx: number,
    baseY: number,
    wz: number,
    rotY: number,
    scale: number,
    valid: boolean,
  ): void {
    if (!this.ghostPreviewGroup || !this.ghostPreviewMat) return;
    if (
      !this.ghostBoxMesh ||
      !this.ghostCylMesh ||
      !this.ghostConeMesh ||
      !this.ghostDomeMesh ||
      !this.ghostGateGroup
    ) {
      return;
    }
    if (this.ghostSdfMesh) this.ghostSdfMesh.visible = false;
    this.ghostBoxMesh.visible = false;
    this.ghostCylMesh.visible = false;
    this.ghostConeMesh.visible = false;
    this.ghostDomeMesh.visible = false;
    this.ghostGateGroup.visible = false;

    this.ghostPreviewMat.color.setHex(valid ? 0x38bdf8 : 0xef4444);
    this.ghostPreviewGroup.position.set(wx, baseY, wz);
    this.ghostPreviewGroup.rotation.y = rotY;
    this.ghostPreviewGroup.scale.setScalar(scale);

    // Prefer exact cached FineCastleStamp SDF geometry so crenellations, turrets, and hollow arches match 1:1
    const fineKind = this.resolveGhostFineCastleKind(kind);
    if (fineKind) {
      const sdfGeo = this.getOrBuildGhostSdfGeometry(fineKind);
      if (sdfGeo) {
        if (!this.ghostSdfMesh) {
          this.ghostSdfMesh = new THREE.Mesh(sdfGeo, this.ghostPreviewMat);
          this.ghostSdfMesh.renderOrder = 25;
          this.ghostPreviewGroup.add(this.ghostSdfMesh);
        } else if (this.ghostSdfMesh.geometry !== sdfGeo) {
          this.ghostSdfMesh.geometry = sdfGeo;
        }
        this.ghostSdfMesh.visible = true;
        this.ghostPreviewGroup.visible = true;
        return;
      }
    }

    if (kind === 'castle_gate' || kind === 'sand_arch' || kind === 'arch') {
      const isGate = kind === 'castle_gate' || kind === 'arch';
      const w = isGate ? 3.55 : 2.5;
      const h = isGate ? 2.08 : 1.92;
      const d = isGate ? 1.02 : 0.88;
      this.ghostGateGroup.visible = true;
      this.ghostGateGroup.scale.set(w, h, d);
    } else if (kind === 'wall' || kind === 'castle_bridge' || kind === 'sand_stairs') {
      const w = kind === 'wall' ? 2.85 : kind === 'castle_bridge' ? 2.95 : 1.65;
      const h = kind === 'wall' ? 1.44 : 1.38;
      const d = kind === 'wall' ? 0.78 : kind === 'castle_bridge' ? 1.48 : 2.05;
      this.ghostBoxMesh.visible = true;
      this.ghostBoxMesh.position.set(0, h * 0.5, 0);
      this.ghostBoxMesh.scale.set(w, h, d);
    } else if (kind === 'square_tower' || kind === 'castle_fort') {
      const s = kind === 'castle_fort' ? 3.1 : 1.72;
      const h = kind === 'castle_fort' ? 2.6 : 2.05;
      this.ghostBoxMesh.visible = true;
      this.ghostBoxMesh.position.set(0, h * 0.5, 0);
      this.ghostBoxMesh.scale.set(s, h, s);
    } else if (kind === 'tower' || kind === 'bucket') {
      const r = kind === 'tower' ? 0.88 : 0.62;
      const h = kind === 'tower' ? 2.08 : 0.92;
      this.ghostCylMesh.visible = true;
      this.ghostCylMesh.position.set(0, h * 0.5, 0);
      this.ghostCylMesh.scale.set(r, h, r);
    } else if (kind === 'cone_spire' || kind === 'sand_pyramid' || kind === 'pyramid') {
      const isCone = kind === 'cone_spire';
      const r = isCone ? 0.98 : 1.38 * 1.25;
      const h = isCone ? 2.05 : 1.72;
      this.ghostConeMesh.visible = true;
      this.ghostConeMesh.position.set(0, h * 0.5, 0);
      this.ghostConeMesh.rotation.y = isCone ? 0 : Math.PI / 4;
      this.ghostConeMesh.scale.set(r, h, r);
    } else if (kind === 'sand_dome' || kind === 'dome') {
      this.ghostDomeMesh.visible = true;
      this.ghostDomeMesh.position.set(0, 0.02, 0);
      this.ghostDomeMesh.scale.set(1.15, 1.05, 1.15);
    } else {
      this.hideGhostPreview();
      return;
    }
    this.ghostPreviewGroup.visible = true;
  }

  private getSelectedObjectWorldPos(out: THREE.Vector3): boolean {
    const ref = this.selectedObjRef;
    if (!ref) return false;
    if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return false;
      const r = entry.stamp.recipe;
      out.set(r.wx, r.baseY + 0.85 * r.scale, r.wz);
      return true;
    }
    if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return false;
      out.set(obs.x, this.effectiveGroundY(obs.x, obs.z) + (obs.offsetY ?? 0) + 0.65, obs.z);
      return true;
    }
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return false;
      out.set(fp.x, fp.y + 0.6 * fp.scale, fp.z);
      return true;
    }
    const cell = this.gridById.get(ref.id);
    if (!cell || cell.kind === 'empty') return false;
    const x = cell.x + cell.permPushX;
    const z = cell.z + cell.permPushZ;
    out.set(x, this.effectiveGroundY(x, z) + (cell.offsetY ?? 0) + 0.75, z);
    return true;
  }

  public focusCameraOnWorldPos(x: number, y: number, z: number, dist = 3.0): void {
    this.idleOrbitActive = false;
    this.focusTargetGoal.set(x, y, z);
    this.focusCamDistGoal = THREE.MathUtils.clamp(dist, this.controls.minDistance, this.controls.maxDistance);
    this.focusAnimActive = true;
  }

  public undo(): void {
    const prev = this.undoStack.pop();
    if (!prev) return;
    this.audio.unlock();
    this.redoStack.push(this.captureHistoryState());
    this.applyHistoryState(prev);
    this.audio.playUndo(false);
    this.showToast('Langkah diurungkan');
  }

  public redo(): void {
    const next = this.redoStack.pop();
    if (!next) return;
    this.audio.unlock();
    this.undoStack.push(this.captureHistoryState());
    this.applyHistoryState(next);
    this.audio.playUndo(true);
    this.showToast('Langkah diulangi');
  }

  public clearAllBuilds(): void {
    this.audio.unlock();
    this.pushUndoState();
    for (const c of this.grid) {
      c.kind = 'empty';
      c.hp = 0;
      c.maxHp = 0;
      c.stackLevel = 1;
      c.collapsed = false;
      c.erosion = 0;
      c.wetness = 0;
    }
    this.clearFreeProps();
    if (this.voxelSand && (this.voxelSand.hasAnyEdits() || (this.voxelSand.isFullTerrain() && this.voxelChunkMeshes.size === 0))) {
      this.voxelSand.reset();
      this.clearVoxelChunkMeshes();
      if (this.voxelSand.isFullTerrain()) {
        this.rebuildAllVoxelChunks();
      }
      this.updateBeachGeometryFromErosion();
    }
    this.clearFineCastleStamps();
    this.refreshAllCellVisuals();
    this.audio.playRemove();
    this.showToast('Semua bangunan, properti & Voxel 3D dikosongkan');
    this.persistAutoSave();
    this.emitHud();
  }

  public captureScreenshot(): void {
    this.audio.unlock();
    this.audio.playShutter();
    try {
      this.renderScene();
      const dataUrl = this.renderer.domElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `benteng-pasir-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.showToast('Foto diorama berhasil disimpan!');
    } catch {
      this.showToast('Gagal menyimpan tangkapan layar');
    }
  }

  public setScenario(scenario: EnvironmentScenario): void {
    this.audio.unlock();
    this.scenario = scenario;
    if (scenario === 'normal') {
      this.tsunamiPhase = 'none';
      this.tsunamiTimer = 0;
      this.quakeTimer = 0;
      this.quakeIntensity = 0;
      this.floodTimer = 0;
      this.showToast('Cuaca kembali normal');
    } else if (scenario === 'low_tide') {
      this.tsunamiPhase = 'none';
      this.quakeTimer = 0;
      this.quakeIntensity = 0;
      this.floodTimer = 0;
      this.showToast('Air surut — pantai basah terbuka!');
    } else if (scenario === 'high_tide') {
      this.tsunamiPhase = 'none';
      this.quakeTimer = 0;
      this.quakeIntensity = 0;
      this.floodTimer = 0;
      this.spawnWaveSurge(false, 'normal');
      this.showToast('Air pasang naik mendekati benteng!');
    } else if (scenario === 'flood') {
      this.tsunamiPhase = 'none';
      this.floodTimer = 4.0;
      this.spawnWaveSurge(true, 'strong');
      this.showToast(
        this.phase === 'paused'
          ? 'Lanjutkan simulasi untuk melihat bencana!'
          : 'Banjir / Gelombang Tinggi aktif!',
      );
    } else if (scenario === 'tsunami') {
      this.tsunamiPhase = 'drawback';
      this.tsunamiTimer = 1.8;
      this.audio.playTsunamiRoar();
      this.showToast(
        this.phase === 'paused'
          ? 'Lanjutkan simulasi untuk melihat bencana!'
          : 'PERINGATAN: Air laut surut — Tsunami mendekat!',
      );
    } else if (scenario === 'earthquake') {
      this.quakeTimer = 3.6;
      this.quakeIntensity = 1.0;
      this.quakePulseTimer = 0.05;
      this.audio.playEarthquake(3.6);
      // Immediately disturb the live fluid ocean so concentric seismic ripples appear right away!
      if (this.fluidGrid) {
        const m = this.metrics;
        const epicZ = Math.min(m.maxZ - 2.0, Math.max(m.minZ + 2.0, this.shorelineZAt(0, this.elapsed) + 2.8));
        this.fluidGrid.addDisturbance(0, epicZ, 3.2, 0.52, 0.65);
        this.fluidGrid.addDisturbance(-m.halfW * 0.35, Math.min(m.maxZ - 1.5, epicZ + 1.2), 2.0, 0.28, 0.42);
        this.fluidGrid.addDisturbance(m.halfW * 0.35, Math.min(m.maxZ - 1.5, epicZ + 1.2), 2.0, 0.28, 0.42);
      }
      this.showToast(
        this.phase === 'paused'
          ? 'Lanjutkan simulasi untuk melihat bencana!'
          : 'GEMPA BUMI! Guncangan memicu gelombang besar!',
      );
      // Rattle & dust puff existing structures
      for (const c of this.grid) {
        if (c.kind !== 'empty' && !c.collapsed) {
          c.hitShake = 1.0;
          c.tiltVel += (Math.random() - 0.5) * 4.5;
          this.spawnBurst(c.x, this.effectiveGroundY(c.x, c.z) + 0.55, c.z, 0xe6dcc8, 4);
        }
      }
      // Schedule follow-up tsunami wave after initial tremor
      this.tsunamiPhase = 'drawback';
      this.tsunamiTimer = 2.2;
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public triggerDisaster(scenario: EnvironmentScenario): void {
    this.setScenario(scenario);
  }

  public autoRandomPlacement(): void {
    this.audio.unlock();
    this.pushUndoState();
    const m = this.metrics;
    // Clear existing grid & free props for a crisp fresh composition
    for (const c of this.grid) {
      c.kind = 'empty';
      c.hp = 0;
      c.maxHp = 0;
      c.stackLevel = 1;
      c.collapsed = false;
      c.erosion = 0;
    }
    this.clearFreeProps();

    // Sculpt a natural coastal ridge/terrace so randomized buildings sit cohesively & firmly!
    this.terrainOffset.fill(0);
    const themeIdx = Math.floor(Math.random() * 3); // 0: Benteng Klasik, 1: Desa Pesisir, 2: Pantai Liburan
    const ridgeZ = m.shoreZ - m.depth * 0.2;
    for (let iz = 0; iz < EROSION_GRID_SIZE; iz++) {
      const pz = m.minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      for (let ix = 0; ix < EROSION_GRID_SIZE; ix++) {
        const px = -m.halfW + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px / (m.width * 0.42);
        const dz = (pz - ridgeZ) / (m.depth * 0.22);
        const mound = Math.max(0, 1 - dx * dx - dz * dz);
        this.terrainOffset[iz * EROSION_GRID_SIZE + ix] = mound * (themeIdx === 0 ? 0.48 : 0.28);
      }
    }
    if (this.voxelSand?.isFullTerrain()) {
      this.voxelSand.refreshFloorBase(false);
      this.rebuildAllVoxelChunks();
    }
    this.updateBeachGeometryFromErosion();

    const pickCell = (gx: number, gz: number) =>
      this.grid.find(
        (c) =>
          c.gx === gx &&
          c.gz === gz &&
          c.kind === 'empty' &&
          this.effectiveGroundY(c.x, c.z) > m.waterLevel + 0.04,
      );

    const placeGrid = (gx: number, gz: number, kind: BuildableKind, stack = 1) => {
      const c = pickCell(gx, gz);
      if (!c) return;
      c.kind = kind;
      c.stackLevel = stack;
      c.maxHp = getMaxHpForKind(kind, this.tools.shovel, stack);
      c.hp = c.maxHp;
      c.collapseStyle = pickRandomCollapseStyle(kind);
      c.collapseDirX = (Math.random() - 0.5) * 1.4;
      c.collapseSeed = Math.random() * 100;
      this.moldSandFoundation(c.x, c.z, kind, false);
      if (isSandCastleKind(kind)) this.spawnBucketMoldAnimation(c.x, this.effectiveGroundY(c.x, c.z), c.z, kind, c.id);
    };

    const midX = Math.floor(m.cols / 2);
    const backRow = Math.max(1, Math.floor(m.rows * 0.22));
    const midRow = Math.min(m.rows - 2, backRow + 2);
    const frontRow = Math.min(m.rows - 1, midRow + 1);

    let themeName = 'Benteng Klasik';
    if (themeIdx === 0) {
      // Theme 0: Cohesive European Sandcastle Citadel with curtain walls, towers, gate, path & flanking pines
      placeGrid(midX, backRow, 'castle_fort', 1);
      if (midX - 1 >= 0) placeGrid(midX - 1, backRow, 'wall', 2);
      if (midX + 1 < m.cols) placeGrid(midX + 1, backRow, 'wall', 2);
      if (midX - 2 >= 0) {
        placeGrid(midX - 2, backRow, 'tower', 2);
        placeGrid(midX - 2, backRow + 1, 'wall', 1);
        placeGrid(midX - 2, midRow, 'tower', 2);
      }
      if (midX + 2 < m.cols) {
        placeGrid(midX + 2, backRow, 'tower', 2);
        placeGrid(midX + 2, backRow + 1, 'wall', 1);
        placeGrid(midX + 2, midRow, 'tower', 2);
      }
      if (midX - 1 >= 0) placeGrid(midX - 1, midRow, 'wall', 1);
      if (midX + 1 < m.cols) placeGrid(midX + 1, midRow, 'wall', 1);
      placeGrid(midX, midRow, 'castle_gate', 1);
      placeGrid(midX, frontRow, 'stepping_path', 1);
      // Flanking coastal pines & sea oats framing the citadel
      if (midX - 3 >= 0) {
        placeGrid(midX - 3, backRow, 'coastal_pine', 1);
        placeGrid(midX - 3, midRow, 'sea_oat', 1);
      }
      if (midX + 3 < m.cols) {
        placeGrid(midX + 3, backRow, 'coastal_pine', 1);
        placeGrid(midX + 3, midRow, 'hibiscus_bush', 1);
      }
      // Small sunny beach camp off to the right
      if (midX + 3 < m.cols) {
        placeGrid(midX + 3, frontRow, 'umbrella', 1);
        placeGrid(midX + 2, frontRow, 'beach_chair', 1);
      }
      if (midX - 2 >= 0) placeGrid(midX - 2, frontRow, 'lantern', 1);
      if (midX + 1 < m.cols) placeGrid(midX + 1, frontRow, 'flag', 1);
    } else if (themeIdx === 1) {
      // Theme 1: Cozy Coastal Fishing Village with wooden cabins, brick house, boardwalk, pier & lighthouse
      themeName = 'Desa Pesisir';
      if (midX - 2 >= 0) placeGrid(midX - 2, backRow, 'brick_house', 1);
      placeGrid(midX, backRow, 'wood_cabin', 1);
      if (midX + 2 < m.cols) placeGrid(midX + 2, backRow, 'stone_chapel', 1);
      for (let x = Math.max(0, midX - 2); x <= Math.min(m.cols - 1, midX + 2); x++) {
        placeGrid(x, backRow + 1, 'boardwalk', 1);
      }
      // Wooden pier reaching out to the sea from center
      for (let z = backRow + 2; z <= m.rows - 1; z++) {
        const c = this.grid.find((g) => g.gx === midX && g.gz === z);
        if (c && c.kind === 'empty') {
          c.kind = 'pier_deck';
          c.maxHp = getMaxHpForKind('pier_deck', this.tools.shovel, 1);
          c.hp = c.maxHp;
        }
      }
      if (midX - 3 >= 0) placeGrid(midX - 3, backRow + 1, 'mini_lighthouse', 1);
      if (midX + 1 < m.cols) placeGrid(midX + 1, midRow, 'crates_barrels', 1);
      if (midX - 1 >= 0) placeGrid(midX - 1, midRow, 'dock_bollard', 1);
      if (midX + 3 < m.cols) placeGrid(midX + 3, backRow + 1, 'lifeguard_tower', 1);
      if (midX + 2 < m.cols) placeGrid(midX + 2, frontRow, 'campfire', 1);
      if (midX - 2 >= 0) placeGrid(midX - 2, frontRow, 'tree', 1);
      if (midX + 3 < m.cols) placeGrid(midX + 3, backRow, 'sea_oat', 1);
    } else {
      // Theme 2: Playful Sunny Vacation Beach with sand domes, loungers, campfire, surfboards & green army/toys!
      themeName = 'Pantai Liburan';
      placeGrid(midX, backRow, 'sand_dome', 1);
      if (midX - 1 >= 0) placeGrid(midX - 1, backRow, 'sand_pyramid', 1);
      if (midX + 1 < m.cols) placeGrid(midX + 1, backRow, 'sand_arch', 1);
      // Beach lounge cluster
      if (midX - 2 >= 0) {
        placeGrid(midX - 2, midRow, 'umbrella', 1);
        placeGrid(midX - 3 >= 0 ? midX - 3 : midX - 2, frontRow, 'beach_towel', 1);
        placeGrid(midX - 1, midRow, 'beach_chair', 1);
      }
      // Surf & campfire zone (single real free-prop surfboard is placed once below)
      if (midX + 2 < m.cols) {
        placeGrid(midX + 2, midRow, 'campfire', 1);
        placeGrid(midX + 1, midRow, 'driftwood', 1);
      }
      // Toy patch near the shore!
      const shoreX = midX;
      const toyCoords: Array<[number, number, BuildableKind]> = [
        [shoreX, frontRow, 'sand_bucket'],
        [shoreX + 1, frontRow, 'beach_ball'],
        [shoreX - 2, backRow + 1, 'army_jeep'],
        [shoreX - 1, backRow + 1, 'army_soldier'],
        [shoreX + 1, backRow + 1, 'toy_car'],
        [shoreX + 2, backRow + 1, 'toy_robot'],
        [shoreX - 3, frontRow, 'motorbike'],
      ];
      for (const [tx, tz, tk] of toyCoords) {
        if (tx >= 0 && tx < m.cols && tz >= 0 && tz < m.rows) placeGrid(tx, tz, tk, 1);
      }
      if (midX - 3 >= 0) placeGrid(midX - 3, backRow, 'tree', 1);
      if (midX + 3 < m.cols) placeGrid(midX + 3, backRow, 'hibiscus_bush', 1);
    }

    // Scatter light natural shore boulders/shells on edges so composition feels grounded
    for (const c of this.grid) {
      if (c.kind !== 'empty') continue;
      if (this.effectiveGroundY(c.x, c.z) <= m.waterLevel + 0.08) continue;
      const isEdge = c.gx === 0 || c.gx === m.cols - 1;
      if (isEdge && Math.random() < 0.35) {
        placeGrid(c.gx, c.gz, Math.random() < 0.5 ? 'boulder_cluster' : 'sea_oat', 1);
      } else if (Math.random() < 0.08) {
        placeGrid(c.gx, c.gz, Math.random() < 0.5 ? 'shell' : 'starfish', 1);
      }
    }

    // Properly submerged living ocean reef ecosystem (seagrass, kelp, coral, anemone, boats, toys & sea fauna!)
    const waterZMin = m.shoreZ + 1.0;
    const waterZMax = m.maxZ - 0.9;
    const spawnInWater = (kind: BuildableKind, count: number, minDepth = 0.25) => {
      let placed = 0;
      for (let tries = 0; tries < count * 14 && placed < count; tries++) {
        const wx = (Math.random() - 0.5) * (m.width - 2.6);
        const wz = THREE.MathUtils.lerp(waterZMin, waterZMax, Math.random());
        if (this.effectiveGroundY(wx, wz) < m.waterLevel - minDepth) {
          this.spawnFreeProp(kind, wx, wz, Math.random() * Math.PI * 2, 0.85 + Math.random() * 0.32, false);
          placed++;
        }
      }
    };
    spawnInWater('seagrass_bed', 5, 0.22);
    spawnInWater('kelp_cluster', 4, 0.32);
    spawnInWater('fan_coral', 3, 0.28);
    spawnInWater('sea_anemone', 3, 0.26);
    spawnInWater('barnacle_rock', 2, 0.2);
    spawnInWater('fish_prop', 4, 0.42);
    spawnInWater('seahorse', 2, 0.38);
    spawnInWater('jellyfish', 2, 0.45);
    spawnInWater('dolphin', 1, 0.55);
    spawnInWater(themeIdx === 2 ? 'rubber_duck' : 'boat', 2, 0.32);
    if (themeIdx === 1) spawnInWater('fishing_boat', 1, 0.4);
    // Ensure lively autonomous boats, single shared real surfboard & drivable starter vehicles right on the diorama!
    this.surfboardRider = null;
    this.vehicleAi.clear();
    this.birdPerch.clear();
    this.insectState.clear();
    this.spawnFreeProp('fishing_boat', -3.6, m.shoreZ + 3.4, 0.85, 0.92, false);
    const sbPos = this.findDryLandPos(3.35, m.shoreZ - 1.55, 0.16);
    this.spawnFreeProp('surfboard', sbPos.x, sbPos.z, 0.28, 1.0, false);
    const trPos = this.findDryLandPos(-2.7, m.shoreZ - 2.35, 0.2);
    this.spawnFreeProp('toy_truck', trPos.x, trPos.z, 0.65, 1.15, false);
    const carPos = this.findDryLandPos(-0.85, m.shoreZ - 2.75, 0.2);
    this.spawnFreeProp('toy_car', carPos.x, carPos.z, 0.4, 1.15, false);
    const mbPos = this.findDryLandPos(2.4, m.shoreZ - 2.45, 0.2);
    this.spawnFreeProp('motorbike', mbPos.x, mbPos.z, -0.65, 1.12, false);

    // Free-soaring coastal birds overhead!
    for (let b = 0; b < 2; b++) {
      const bx = (b === 0 ? -0.32 : 0.34) * m.width * 0.8;
      const bz = m.shoreZ - 1.4 + b * 2.5;
      this.spawnFreeProp(b === 0 ? 'bird' : 'pelican', bx, bz, Math.random() * Math.PI * 2, 0.95 + Math.random() * 0.16, false);
    }

    this.updateBeachGeometryFromErosion();
    this.refreshAllCellVisuals();
    this.audio.playUpgrade();
    this.showToast(`Diorama "${themeName}" berhasil dibuat!`);
    this.persistAutoSave();
    this.emitHud();
  }

  private spawnBucketMoldAnimation(
    x: number,
    baseY: number,
    z: number,
    kind: BuildableKind,
    targetCellId?: string,
  ): void {
    const built = createSandBucketMoldMesh(kind, this.mats);
    built.group.position.set(x, baseY, z);
    this.dioramaRoot.add(built.group);
    this.bucketAnims.push({
      group: built.group,
      mat: built.mat,
      x,
      baseY,
      z,
      age: 0,
      duration: 1.05,
      targetCellId,
    });
    this.audio.playBucketLift();
  }

  private findNearestWaterPos(x: number, z: number, minDepth = 0.38): { x: number; z: number } {
    const m = this.metrics;
    const clampX = (vx: number) => THREE.MathUtils.clamp(vx, -m.halfW + 0.85, m.halfW - 0.85);
    const clampZ = (vz: number) => THREE.MathUtils.clamp(vz, m.minZ + 0.85, m.maxZ - 0.85);
    const sx = clampX(x);
    const sz = clampZ(z);
    if (this.waterHeightAt(sx, sz, this.elapsed) - this.effectiveGroundY(sx, sz) >= minDepth) {
      return { x: sx, z: sz };
    }
    // Search outward toward deeper ocean rings first
    for (let r = 0.9; r <= Math.max(m.width, m.depth); r += 0.95) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + Math.PI * 0.5;
        const cx = clampX(sx + Math.cos(a) * r);
        const cz = clampZ(sz + Math.sin(a) * r);
        if (this.waterHeightAt(cx, cz, this.elapsed) - this.effectiveGroundY(cx, cz) >= minDepth) {
          return { x: cx, z: cz };
        }
      }
    }
    return { x: sx, z: clampZ(Math.max(m.shoreZ + 2.2, m.maxZ - 2.6)) };
  }

  private findDryLandPos(x: number, z: number, maxDepth = 0.14): { x: number; z: number } {
    const m = this.metrics;
    const clampX = (vx: number) => THREE.MathUtils.clamp(vx, -m.halfW + 0.85, m.halfW - 0.85);
    const clampZ = (vz: number) => THREE.MathUtils.clamp(vz, m.minZ + 0.85, m.maxZ - 0.85);
    const sx = clampX(x);
    const sz = clampZ(z);
    if (this.waterHeightAt(sx, sz, this.elapsed) - this.effectiveGroundY(sx, sz) <= maxDepth) {
      return { x: sx, z: sz };
    }
    // Search landward (negative Z) first so characters step smoothly back onto dry sand
    for (let r = 0.7; r <= m.depth; r += 0.85) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
        const cx = clampX(sx + Math.cos(a) * r);
        const cz = clampZ(sz + Math.sin(a) * r);
        if (this.waterHeightAt(cx, cz, this.elapsed) - this.effectiveGroundY(cx, cz) <= maxDepth) {
          return { x: cx, z: cz };
        }
      }
    }
    return { x: sx, z: clampZ(Math.min(m.shoreZ - 1.5, m.keepZ + 3.2)) };
  }

  private computeFreePropMask(fp: FreePropEntity): number {
    if (!isConnectableKind(fp.kind)) return 0;
    const linkRange = this.metrics.cellSize * 1.48;
    let mask = 0;
    const cosR = Math.cos(-fp.baseRotY);
    const sinR = Math.sin(-fp.baseRotY);
    const checkPt = (ox: number, oz: number, otherKind: BuildableKind) => {
      if (!isConnectableKind(otherKind)) return;
      const dx = ox - fp.homeX;
      const dz = oz - fp.homeZ;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.25 || dist > linkRange) return;
      // Convert neighbor delta into the prop's local rotated frame so auto-connect wings align seamlessly
      const lx = dx * cosR - dz * sinR;
      const lz = dx * sinR + dz * cosR;
      const ang = Math.atan2(lx, -lz); // 0 = N (-Z), +PI/2 = E (+X)
      const norm = ((ang + Math.PI * 2) % (Math.PI * 2));
      const oct = Math.round(norm / (Math.PI / 4)) % 8;
      const bits = [DIR_N, DIR_NE, DIR_E, DIR_SE, DIR_S, DIR_SW, DIR_W, DIR_NW];
      mask |= bits[oct];
    };
    for (const other of this.freeProps) {
      if (other.id === fp.id) continue;
      checkPt(other.homeX, other.homeZ, other.kind);
    }
    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.collapsed) continue;
      checkPt(cell.x, cell.z, cell.kind);
    }
    return mask;
  }

  private rebuildFreePropVisual(fp: FreePropEntity, mask: number): void {
    fp.mask = mask;
    this.dioramaRoot.remove(fp.visual.group);
    this.disposePlacedVisual(fp.visual);
    const visual = createBuildableMesh(fp.kind, this.mats, mask, 1, false, fp.phase * 1.7);
    visual.group.scale.setScalar(fp.scale);
    visual.group.rotation.y = fp.rotY;
    const gy = this.effectiveGroundY(fp.x, fp.z);
    const wy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
    visual.group.position.set(fp.x, fp.buoyant ? Math.max(gy, wy - 0.05) : gy - 0.03, fp.z);
    this.dioramaRoot.add(visual.group);
    fp.visual = visual;
  }

  private refreshFreePropConnections(x: number, z: number): void {
    const r = this.metrics.cellSize * 1.6;
    for (const fp of this.freeProps) {
      if (!isConnectableKind(fp.kind)) continue;
      if (Math.hypot(fp.homeX - x, fp.homeZ - z) > r) continue;
      const nextMask = this.computeFreePropMask(fp);
      if (nextMask !== (fp.mask ?? 0)) {
        this.rebuildFreePropVisual(fp, nextMask);
      }
    }
  }

  private canPlaceAt(
    kind: BuildableKind,
    x: number,
    z: number,
  ): { ok: boolean; reason?: string; surface: 'sand' | 'water' } {
    const gy = this.effectiveGroundY(x, z);
    const wy = this.waterHeightAt(x, z, this.elapsed);
    const depth = wy - gy;
    const inWater = depth > 0.14;
    // Full sandbox placement freedom: users can place anywhere without rigid lockouts!
    // Gentle non-blocking feedback is still shown when sand structures touch seawater (waves erode them slowly).
    if (isSandCastleKind(kind) && depth > 0.08) {
      return { ok: true, reason: 'Pasir di air akan terkikis perlahan', surface: 'water' };
    }
    return { ok: true, surface: inWater ? 'water' : 'sand' };
  }

  private showBlockedHint(text: string, x: number, y: number, z: number): void {
    void text;
    void x;
    void y;
    void z;
    const now = performance.now();
    if (now - this.lastBlockedHintAt < 550) return;
    this.lastBlockedHintAt = now;
    this.audio.playRemove();
  }

  private spawnPlacementEffect(
    x: number,
    y: number,
    z: number,
    kind: BuildableKind,
    isWater: boolean,
    intensity = 1.0,
  ): void {
    const matClass = getAssetMaterialClass(kind);
    if (isWater) {
      const wy = this.waterHeightAt(x, z, this.elapsed);
      this.spawnWaterRipple(x, z, (matClass === 'vessel' ? 3.2 : 2.1) * intensity);
      this.spawnSplashPlume(x, wy + 0.06, z, Math.min(1.8, (matClass === 'vessel' ? 1.15 : 0.78) * intensity));
      this.spawnBurst(x, wy + 0.18, z, 0xe0f7ff, Math.max(4, Math.round(9 * intensity)));
      this.audio.playPropPlace('water');
    } else {
      const sandCol = SAND_PALETTES[this.sandPalette].particleHex;
      this.spawnSandDust(x, y + 0.06, z, Math.max(0.5, 0.72 * intensity), Math.max(3, Math.round(5 * intensity)));
      if (intensity > 0.85) {
        this.spawnBurst(x, y + 0.16, z, sandCol, Math.max(2, Math.round(3 * intensity)));
      }
      this.spawnSandClumps(x, y + 0.16, z, Math.max(2, Math.round(3 * intensity)), 1.6 + intensity * 0.9);
      const indent =
        matClass === 'stone' || matClass === 'brick' || matClass === 'vessel'
          ? 0.09
          : matClass === 'sand' || matClass === 'wood'
            ? 0.055
            : 0.025;
      if (matClass !== 'fauna') {
        this.erodeSandCircle(x, z, 0.85 * Math.min(1.5, intensity), indent * intensity);
      }
      if (isSandCastleKind(kind)) {
        this.spawnBucketMoldAnimation(x, y, z, kind);
      } else {
        this.audio.playPropPlace(this.propSoundMaterial(kind));
      }
    }
  }

  private getTrashMaterialForClass(matClass: string): TrashMaterialKind {
    if (matClass === 'brick') return 'brick';
    if (matClass === 'stone' || matClass === 'coral') return 'stone';
    if (matClass === 'wood' || matClass === 'vessel') return 'wood';
    if (matClass === 'sand' || matClass === 'earth') return 'sand';
    if (matClass === 'fabric') return 'fabric';
    if (matClass === 'foliage') return 'leaf';
    return 'plastic';
  }

  private spawnBeachTrash(
    x: number,
    y: number,
    z: number,
    kind: TrashMaterialKind,
    count = 4,
    spreadSpeed = 2.8,
  ): void {
    const m = this.metrics;
    for (let i = 0; i < count; i++) {
      if (this.beachTrash.length >= 96) {
        const oldest = this.beachTrash.shift();
        if (oldest) this.dioramaRoot.remove(oldest.mesh);
      }
      let geo: THREE.BufferGeometry = this.debrisGeo;
      let mat: THREE.Material = this.stoneTrashMat;
      let sx = 0.8 + Math.random() * 0.7;
      let sy = 0.65 + Math.random() * 0.6;
      let sz = 0.8 + Math.random() * 0.6;
      let buoyancy = 0.15;
      let mass = 1.6;
      if (kind === 'wood') {
        geo = this.plankGeo;
        mat = this.woodTrashMat;
        sx = 0.75 + Math.random() * 0.9;
        sy = 0.8 + Math.random() * 0.5;
        sz = 0.75 + Math.random() * 0.7;
        buoyancy = 0.9;
        mass = 0.7;
      } else if (kind === 'brick') {
        geo = this.brickGeo;
        mat = this.brickTrashMat;
        sx = 0.7 + Math.random() * 0.6;
        sy = 0.65 + Math.random() * 0.6;
        sz = 0.7 + Math.random() * 0.5;
        buoyancy = 0.05;
        mass = 2.1;
      } else if (kind === 'stone') {
        geo = this.clumpGeo;
        mat = this.stoneTrashMat;
        sx = 0.65 + Math.random() * 0.85;
        sy = 0.5 + Math.random() * 0.65;
        sz = 0.65 + Math.random() * 0.75;
        buoyancy = 0.03;
        mass = 2.4;
      } else if (kind === 'fabric') {
        geo = this.fabricGeo;
        mat = this.fabricTrashMat;
        sx = 0.75 + Math.random() * 0.75;
        sy = 0.85;
        sz = 0.75 + Math.random() * 0.65;
        buoyancy = 0.85;
        mass = 0.35;
      } else if (kind === 'plastic') {
        geo = this.plasticGeo;
        mat = this.plasticTrashMat;
        sx = 0.6 + Math.random() * 0.7;
        sy = 0.6 + Math.random() * 0.5;
        sz = 0.6 + Math.random() * 0.6;
        buoyancy = 0.95;
        mass = 0.4;
      } else if (kind === 'leaf') {
        geo = this.fabricGeo;
        mat = this.mats.foliage;
        sx = 0.55 + Math.random() * 0.5;
        sy = 0.65;
        sz = 0.4 + Math.random() * 0.35;
        buoyancy = 0.82;
        mass = 0.28;
      } else {
        geo = this.clumpGeo;
        mat = this.mats.sandWet;
        sx = 0.75 + Math.random() * 0.85;
        sy = 0.45 + Math.random() * 0.45;
        sz = 0.75 + Math.random() * 0.75;
        buoyancy = 0.04;
        mass = 1.4;
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = !this.isSoftwareGl;
      const px = THREE.MathUtils.clamp(x + (Math.random() - 0.5) * 0.95, -m.halfW + 0.45, m.halfW - 0.45);
      const pz = THREE.MathUtils.clamp(z + (Math.random() - 0.5) * 0.95, m.minZ + 0.45, m.maxZ - 0.45);
      const py = y + 0.15 + Math.random() * 0.65;
      mesh.position.set(px, py, pz);
      this.dioramaRoot.add(mesh);
      this.beachTrash.push({
        kind,
        x: px,
        y: py,
        z: pz,
        vx: (Math.random() - 0.5) * spreadSpeed,
        vy: 1.4 + Math.random() * 2.4,
        vz: (Math.random() - 0.5) * spreadSpeed + 0.45,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        vRotX: (Math.random() - 0.5) * 9.0,
        vRotY: (Math.random() - 0.5) * 7.0,
        vRotZ: (Math.random() - 0.5) * 8.0,
        scaleX: sx,
        scaleY: sy,
        scaleZ: sz,
        buoyancy,
        mass,
        burial: 0,
        wetness: 0.4,
        splashed: false,
        mesh,
      });
    }
  }

  private shatterFreePropAt(idx: number, manual = false): void {
    const fp = this.freeProps[idx];
    if (!fp) return;
    const matClass = getAssetMaterialClass(fp.kind);
    const trashKind = this.getTrashMaterialForClass(matClass);
    const count =
      matClass === 'wood' || matClass === 'brick' || matClass === 'stone' || matClass === 'vessel'
        ? 6
        : 4;
    const gy = this.effectiveGroundY(fp.x, fp.z);
    const py = Math.max(gy, fp.y);
    this.spawnBeachTrash(fp.x, py + 0.25, fp.z, trashKind, count, manual ? 3.8 : 2.8);
    if (matClass === 'sand') {
      this.spawnSandClumps(fp.x, py + 0.22, fp.z, 5, 2.5);
    } else if (matClass === 'brick' || matClass === 'stone') {
      this.spawnBurst(fp.x, py + 0.35, fp.z, matClass === 'brick' ? 0xc26148 : 0x9aa0a3, 10);
    } else {
      this.spawnBurst(fp.x, py + 0.35, fp.z, 0xe8e0d0, 8);
    }
    this.audio.playSandCollapse(matClass === 'stone' || matClass === 'brick' || matClass === 'wood');
    this.addWorldLabel('Hancur!', fp.x, py + 0.9, fp.z, '#fca5a5');
    if (this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id) {
      this.selectedObjRef = null;
    }
    if (this.surfboardRider?.boardId === fp.id) {
      this.surfboardRider = null;
    }
    this.vehicleAi.delete(fp.id);
    this.birdPerch.delete(fp.id);
    this.insectState.delete(fp.id);
    this.disposePlacedVisual(fp.visual);
    this.dioramaRoot.remove(fp.visual.group);
    if (fp.shadowMesh) {
      this.dioramaRoot.remove(fp.shadowMesh);
      (fp.shadowMesh.material as THREE.Material).dispose();
    }
    this.freeProps.splice(idx, 1);
  }

  private shatterCell(cell: GridCellState, manual = false): void {
    if (cell.kind === 'empty') return;
    const matClass = getAssetMaterialClass(cell.kind);
    const trashKind = this.getTrashMaterialForClass(matClass);
    const px = cell.x + cell.permPushX;
    const pz = cell.z + cell.permPushZ;
    const gy = this.effectiveGroundY(px, pz);
    const py = gy + (cell.offsetY ?? 0);
    const count =
      matClass === 'wood' || matClass === 'brick' || matClass === 'stone' || matClass === 'vessel'
        ? 6
        : 4;
    this.spawnBeachTrash(px, py + 0.3, pz, trashKind, count, manual ? 3.8 : 2.9);
    if (matClass === 'sand') {
      this.spawnSandClumps(px, py + 0.25, pz, 6, 2.6);
    } else {
      this.spawnBurst(px, py + 0.35, pz, matClass === 'brick' ? 0xc26148 : 0x9aa0a3, 10);
    }
    this.audio.playSandCollapse(true);
    this.addWorldLabel('Hancur!', px, py + 1.0, pz, '#fca5a5');
    const neighbors = this.getNeighborIds(cell);
    cell.kind = 'empty';
    cell.hp = 0;
    cell.maxHp = 0;
    cell.collapsed = false;
    cell.erosion = 0;
    cell.burial = 0;
    cell.offsetY = 0;
    cell.vy = 0;
    cell.suspended = false;
    cell.isAirborne = false;
    cell.permPushX = 0;
    cell.permPushZ = 0;
    cell.permTiltX = 0;
    cell.permTiltZ = 0;
    cell.permRotY = 0;
    cell.toppled = false;
    if (this.selectedObjRef?.source === 'cell' && this.selectedObjRef.id === cell.id) {
      this.selectedObjRef = null;
    }
    this.refreshCellsVisual(neighbors);
    this.supportCheckDirty = true;
  }

  private worldObstacleToBuildableKind(kind: WorldObstacle['kind']): BuildableKind {
    if (kind === 'keep') return 'castle_fort';
    if (kind === 'lighthouse') return 'mini_lighthouse';
    if (kind === 'palm') return 'tree';
    if (kind === 'shrub') return 'bush';
    return 'rockprop';
  }

  private worldObstacleDisplayName(obs: WorldObstacle): string {
    if (obs.kind === 'keep') return 'Kastil Utama (Bawaan)';
    if (obs.kind === 'lighthouse') return 'Mercusuar (Bawaan)';
    if (obs.kind === 'palm') return 'Pohon Kelapa (Bawaan)';
    if (obs.kind === 'shrub') return 'Semak Pantai (Bawaan)';
    return 'Batu Karang (Bawaan)';
  }

  private removeWorldObstacle(id: string, shatter = false): boolean {
    const idx = this.worldObstacles.findIndex((o) => o.id === id);
    if (idx < 0) return false;
    const obs = this.worldObstacles.splice(idx, 1)[0];
    this.worldRoot.remove(obs.mesh);
    this.disposeSubtree(obs.mesh);
    if (obs.foamCollar) {
      this.worldRoot.remove(obs.foamCollar);
      (obs.foamCollar.material as THREE.Material).dispose();
      obs.foamCollar = undefined;
    }
    if (obs.kind === 'palm') {
      this.palms = this.palms.filter((p) => p.group !== obs.mesh);
    } else if (obs.kind === 'shrub') {
      this.coastalShrubs = this.coastalShrubs.filter((s) => s !== obs.mesh);
    } else if (obs.kind === 'keep') {
      this.keepFlags = [];
      this.keepLanternLight = null;
    } else if (obs.kind === 'lighthouse') {
      this.lighthouseBeam = null;
      this.lighthouseLight = null;
      this.lighthouseSpot = null;
    }
    this.deletedWorldObstacles.add(id);
    if (this.selectedObjRef?.source === 'world' && this.selectedObjRef.id === id) {
      this.selectedObjRef = null;
    }
    this.fluidObstacleDirty = true;
    const gy = this.effectiveGroundY(obs.x, obs.z);
    const fxColor =
      obs.kind === 'keep'
        ? 0xe8d0a3
        : obs.kind === 'palm' || obs.kind === 'shrub'
          ? 0x4e8c45
          : 0x8f8a80;
    this.spawnBurst(obs.x, gy + (obs.offsetY ?? 0) + 0.65, obs.z, fxColor, shatter ? 18 : 10);
    if (shatter) {
      this.audio.playSandCollapse();
    }
    return true;
  }

  private removeDefaultSailboat(shatter = false): boolean {
    if (!this.sailboat) return false;
    const bx = this.boatX;
    const by = this.sailboat.position.y;
    const bz = this.boatZ;
    this.worldRoot.remove(this.sailboat);
    this.disposeSubtree(this.sailboat);
    this.sailboat = null;
    this.sailboatHullMat = null;
    this.sailboatWetMaterials = [];
    this.sailboatSailMesh = null;
    this.sailboatPennantMesh = null;
    if (this.boatShadowMesh) {
      this.worldRoot.remove(this.boatShadowMesh);
      (this.boatShadowMesh.material as THREE.Material).dispose();
      this.boatShadowMesh = null;
    }
    this.sailboatSelected = false;
    this.deletedWorldObstacles.add('default_sailboat');
    this.spawnBurst(bx, by + 0.45, bz, 0xb88655, shatter ? 16 : 9);
    if (shatter) {
      this.audio.playSandCollapse();
    } else {
      this.audio.playRemove();
    }
    return true;
  }

  private getSelectedObjectSnapshot(): SelectedObjectSnapshot | null {
    const ref = this.selectedObjRef;
    if (!ref) return null;
    if (ref.source === 'node') {
      const entry = this.fineCastleStamps.get(ref.id);
      if (!entry) return null;
      const r = entry.stamp.recipe;
      const gy = this.getTerrainGroundY(r.wx, r.wz);
      const wy = this.waterHeightAt(r.wx, r.wz, this.elapsed);
      const isSmartWall = r.kind === 'smart_wall';
      const targetEntry = r.connectedToId ? this.fineCastleStamps.get(r.connectedToId) : undefined;
      const canLinkNearby =
        !isSmartWall && isLinkableAnchorNode(r.kind)
          ? Boolean(this.findNearestLinkCandidate(r.id, r.wx, r.wz, 5.8))
          : false;
      const mappedKind: BuildableKind =
        r.kind === 'smart_wall' || r.kind === 'bucket'
          ? 'wall'
          : (r.kind as BuildableKind);
      return {
        id: r.id,
        source: 'node',
        kind: mappedKind,
        name: nodeShapeDisplayName(r.kind),
        material: 'sand',
        placementSurface: 'sand',
        x: Number(r.wx.toFixed(2)),
        y: Number(r.baseY.toFixed(2)),
        z: Number(r.wz.toFixed(2)),
        rotYDeg: Math.round(((r.rotY * 180) / Math.PI + 360) % 360),
        tiltXDeg: 0,
        tiltZDeg: 0,
        scale: Number(r.scale.toFixed(2)),
        hp: 100,
        maxHp: 100,
        burial: 0,
        wetness: wy > r.baseY - 0.05 ? 0.85 : 0.35,
        inWater: wy - gy > 0.08,
        isAirborne: r.baseY > gy + 0.16,
        suspended: r.baseY > gy + 0.16,
        toppled: false,
        isLiving: false,
        isBuildingNode: true,
        nodeShapeType: fineKindToNodeShapeType(r.kind),
        isSmartWall,
        lengthScale: Number((r.lengthScale ?? 1).toFixed(2)),
        heightScale: Number((r.heightScale ?? 1).toFixed(2)),
        wallThickness: r.wallThickness !== undefined ? Number(r.wallThickness.toFixed(2)) : undefined,
        crenellated: r.crenellated !== false,
        connectedToId: r.connectedToId,
        connectedToName: targetEntry ? nodeShapeDisplayName(targetEntry.stamp.recipe.kind) : undefined,
        linkType: r.linkType ?? 'straight',
        linkBend: Number((r.linkBend ?? (r.linkType === 'curve' ? 0.28 : 0)).toFixed(2)),
        canLinkNearby,
        autoLinkEnabled: this.nodeAutoLinkEnabled,
      };
    }
    if (ref.source === 'world') {
      const obs = this.worldObstacles.find((o) => o.id === ref.id);
      if (!obs) return null;
      const mappedKind = this.worldObstacleToBuildableKind(obs.kind);
      const gy = this.effectiveGroundY(obs.x, obs.z);
      const wy = this.waterHeightAt(obs.x, obs.z, this.elapsed);
      const y = gy + (obs.offsetY ?? 0);
      const maxHp = obs.kind === 'keep' ? Math.max(1, this.maxKeepHp) : Math.max(100, Math.round(obs.mass * 50));
      const hp = obs.kind === 'keep' ? Math.max(0, Math.round(this.keepHp)) : Math.max(0, Math.round(maxHp * (1 - Math.min(1, obs.damage))));
      return {
        id: obs.id,
        source: 'world',
        kind: mappedKind,
        name: this.worldObstacleDisplayName(obs),
        material: getAssetMaterialClass(mappedKind),
        placementSurface: 'sand',
        x: Number(obs.x.toFixed(2)),
        y: Number(y.toFixed(2)),
        z: Number(obs.z.toFixed(2)),
        rotYDeg: Math.round(((((obs.baseRotY ?? 0) + obs.restRotY) * 180) / Math.PI + 360) % 360),
        tiltXDeg: Math.round((obs.restTiltX * 180) / Math.PI),
        tiltZDeg: Math.round((obs.restTiltZ * 180) / Math.PI),
        scale: Number((obs.userScale ?? 1).toFixed(2)),
        hp,
        maxHp,
        burial: 0,
        wetness: Number(obs.wetness.toFixed(2)),
        inWater: wy - gy > 0.08,
        isAirborne: Boolean(obs.isAirborne),
        suspended: Boolean(obs.suspended),
        toppled: obs.toppled,
        isLiving: false,
      };
    }
    if (ref.source === 'free') {
      const fp = this.freeProps.find((p) => p.id === ref.id);
      if (!fp) return null;
      const spec = BUILD_CATALOG[fp.kind];
      const gy = this.effectiveGroundY(fp.x, fp.z);
      const wy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
      const living = isLivingKind(fp.kind);
      return {
        id: fp.id,
        source: 'free',
        kind: fp.kind,
        name: spec.name,
        material: getAssetMaterialClass(fp.kind),
        placementSurface: getPlacementSurface(fp.kind),
        x: Number(fp.x.toFixed(2)),
        y: Number(fp.y.toFixed(2)),
        z: Number(fp.z.toFixed(2)),
        rotYDeg: Math.round(((fp.rotY * 180) / Math.PI + 360) % 360),
        tiltXDeg: Math.round((fp.tiltX * 180) / Math.PI),
        tiltZDeg: Math.round((fp.tiltZ * 180) / Math.PI),
        scale: Number(fp.scale.toFixed(2)),
        hp: Math.max(0, Math.round(fp.hp)),
        maxHp: Math.round(fp.maxHp),
        burial: Number(fp.burial.toFixed(2)),
        wetness: Number(fp.wetness.toFixed(2)),
        inWater: wy - gy > 0.08,
        isAirborne: fp.isAirborne,
        suspended: fp.suspended,
        toppled: fp.toppled,
        isLiving: living,
        isControllable: isControllableVehicleKind(fp.kind),
        isBoat: isAutoBoatKind(fp.kind),
        boatOperational: isAutoBoatKind(fp.kind)
          ? isBoatOperational({
              inWater: wy - gy > 0.08,
              toppled: fp.toppled,
              tiltX: fp.tiltX,
              tiltZ: fp.tiltZ,
              erosion: fp.erosion,
              hp: fp.hp,
              maxHp: fp.maxHp,
              suspended: fp.suspended,
              isAirborne: fp.isAirborne,
              burial: fp.burial,
            })
          : undefined,
        ...(living
          ? {
              lifeStage: fp.lifeStage,
              lifeProgress: Number(Math.min(1, fp.lifeAge / Math.max(1, fp.lifeDuration)).toFixed(2)),
            }
          : {}),
      };
    }
    const cell = this.gridById.get(ref.id);
    if (!cell || cell.kind === 'empty') return null;
    const spec = BUILD_CATALOG[cell.kind];
    const px = cell.x + cell.permPushX;
    const pz = cell.z + cell.permPushZ;
    const gy = this.effectiveGroundY(px, pz);
    const wy = this.waterHeightAt(px, pz, this.elapsed);
    const y = gy + (cell.offsetY ?? 0);
    const cellLiving = isLivingKind(cell.kind);
    return {
      id: cell.id,
      source: 'cell',
      kind: cell.kind,
      name: spec.name,
      material: getAssetMaterialClass(cell.kind),
      placementSurface: getPlacementSurface(cell.kind),
      x: Number(px.toFixed(2)),
      y: Number(y.toFixed(2)),
      z: Number(pz.toFixed(2)),
      rotYDeg: Math.round(((cell.permRotY * 180) / Math.PI + 360) % 360),
      tiltXDeg: Math.round((cell.permTiltX * 180) / Math.PI),
      tiltZDeg: Math.round((cell.permTiltZ * 180) / Math.PI),
      scale: Number((cell.scale ?? 1).toFixed(2)),
      hp: Math.max(0, Math.round(cell.hp)),
      maxHp: Math.round(cell.maxHp || spec.baseHp),
      burial: Number((cell.burial ?? 0).toFixed(2)),
      wetness: Number(cell.wetness.toFixed(2)),
      inWater: wy - gy > 0.08,
      isAirborne: Boolean(cell.isAirborne),
      suspended: Boolean(cell.suspended),
      toppled: cell.toppled,
      isLiving: cellLiving,
      ...(cellLiving && cell.lifeDuration
        ? {
            lifeStage: cell.lifeStage ?? 'thriving',
            lifeProgress: Number(Math.min(1, (cell.lifeAge ?? 0) / Math.max(1, cell.lifeDuration)).toFixed(2)),
          }
        : {}),
    };
  }

  private pickExistingObjectAt(e: PointerEvent): { source: 'free' | 'cell' | 'world' | 'node'; id: string; x: number; y: number; z: number } | null {
    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    let best: { source: 'free' | 'cell' | 'world' | 'node'; id: string; x: number; y: number; z: number; dist: number } | null = null;

    this.fineCastleStamps.forEach(({ stamp, mesh }, id) => {
      if (!mesh.visible) return;
      const hits = this.raycaster.intersectObject(mesh, false);
      if (hits.length > 0 && (!best || hits[0].distance < best.dist)) {
        const r = stamp.recipe;
        best = { source: 'node', id, x: r.wx, y: r.baseY, z: r.wz, dist: hits[0].distance };
      }
    });
    for (const fp of this.freeProps) {
      const hits = this.raycaster.intersectObject(fp.visual.group, true);
      if (hits.length > 0 && (!best || hits[0].distance < best.dist)) {
        best = { source: 'free', id: fp.id, x: fp.x, y: fp.y, z: fp.z, dist: hits[0].distance };
      }
    }
    this.placedMap.forEach((rec, cellId) => {
      const cell = this.gridById.get(cellId);
      if (!cell || cell.kind === 'empty') return;
      const hits = this.raycaster.intersectObject(rec.visual.group, true);
      if (hits.length > 0 && (!best || hits[0].distance < best.dist)) {
        const px = cell.x + cell.permPushX;
        const pz = cell.z + cell.permPushZ;
        const gy = this.effectiveGroundY(px, pz);
        best = { source: 'cell', id: cell.id, x: px, y: gy + (cell.offsetY ?? 0), z: pz, dist: hits[0].distance };
      }
    });
    for (const obs of this.worldObstacles) {
      if (!obs.mesh.visible) continue;
      const hits = this.raycaster.intersectObject(obs.mesh, true);
      if (hits.length > 0 && (!best || hits[0].distance < best.dist)) {
        const gy = this.effectiveGroundY(obs.x, obs.z);
        best = { source: 'world', id: obs.id, x: obs.x, y: gy + (obs.offsetY ?? 0), z: obs.z, dist: hits[0].distance };
      }
    }
    return best ? { source: best.source, id: best.id, x: best.x, y: best.y, z: best.z } : null;
  }

  private spawnFreeProp(
    kind: BuildableKind,
    x: number,
    z: number,
    rotY = Math.random() * Math.PI * 2,
    scale = 1.0,
    playFx = true,
    bypassValidation = false,
  ): FreePropEntity | null {
    const px = THREE.MathUtils.clamp(x, -this.metrics.halfW + 0.16, this.metrics.halfW - 0.16);
    const pz = THREE.MathUtils.clamp(z, this.metrics.minZ + 0.16, this.metrics.maxZ - 0.16);
    const check = this.canPlaceAt(kind, px, pz);
    if (!bypassValidation && !check.ok) {
      if (playFx) {
        const gy = this.effectiveGroundY(px, pz);
        const wy = this.waterHeightAt(px, pz, this.elapsed);
        this.showBlockedHint(check.reason ?? 'Tidak bisa ditaruh di sini', px, Math.max(gy, wy), pz);
      }
      return null;
    }

    const id = `fp_${this.nextEntityId++}`;
    const gy = this.effectiveGroundY(px, pz);
    const wy = this.waterHeightAt(px, pz, this.elapsed);
    const buoyant = isBuoyantKind(kind);
    const isWater = check.surface === 'water';
    const maxHp = getMaxHpForKind(kind, this.tools.shovel, 1);
    const startY = buoyant ? Math.max(gy, wy - 0.05) : gy - 0.03;

    const fp: FreePropEntity = {
      id,
      kind,
      homeX: px,
      homeZ: pz,
      x: px,
      z: pz,
      y: startY,
      vx: 0,
      vz: 0,
      vy: 0,
      baseRotY: rotY,
      rotY,
      vRot: 0,
      scale: scale * getIdealBaseScale(kind),
      buoyant,
      wetness: isWater ? 0.65 : 0,
      erosion: 0,
      tiltX: 0,
      tiltZ: 0,
      vTiltX: 0,
      vTiltZ: 0,
      burial: 0,
      hp: maxHp,
      maxHp,
      isAirborne: false,
      suspended: false,
      toppled: false,
      phase: Math.random() * Math.PI * 2,
      visual: null as unknown as BuildableVisual,
      mask: 0,
      lifeAge: playFx ? 0 : getLifeDurationForKind(kind) * (0.28 + Math.random() * 0.2),
      lifeDuration: getLifeDurationForKind(kind) * (0.85 + Math.random() * 0.35),
      lifeStage: playFx ? 'growing' : 'thriving',
      smoothErosion: 0,
      wakeTimer: Math.random() * 0.6,
    };
    const mask = this.computeFreePropMask(fp);
    fp.mask = mask;
    const visual = createBuildableMesh(kind, this.mats, mask, 1, false, fp.phase * 1.7);
    visual.group.scale.setScalar(scale);
    visual.group.rotation.y = rotY;
    visual.group.position.set(px, startY, pz);
    this.dioramaRoot.add(visual.group);
    fp.visual = visual;

    // Sun-aligned ground/seabed soft shadow for ALL free-placed props!
    const shMat = new THREE.MeshBasicMaterial({
      alphaMap: this.textures.shadowBlobAlpha,
      color: buoyant || kind === 'fish_prop' || kind === 'manta_ray' ? 0x091d2f : 0x162436,
      transparent: true,
      opacity: (kind === 'bird' || kind === 'pelican' ? 0.26 : buoyant ? 0.38 : 0.3) * (this.isSoftwareGl ? 1.0 : 0.42),
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(this.shadowBlobGeo, shMat);
    const sp = getAssetShadowProfile(kind, 1);
    if (kind === 'fish_prop' || kind === 'manta_ray') shadowMesh.scale.set(0.65 * scale, 1, 1.05 * scale);
    else if (kind === 'bird') shadowMesh.scale.set(1.25 * scale, 1, 0.85 * scale);
    else shadowMesh.scale.set(sp.rx * scale, 1, sp.rz * scale);
    shadowMesh.renderOrder = 2;
    this.dioramaRoot.add(shadowMesh);
    fp.shadowMesh = shadowMesh;

    this.freeProps.push(fp);
    if (isConnectableKind(kind)) {
      this.refreshFreePropConnections(px, pz);
    }
    if (playFx && !isWater && this.needsSandFoundation(kind)) {
      this.moldSandFoundation(px, pz, kind, true);
    }

    if (playFx) {
      this.spawnPlacementEffect(px, startY, pz, kind, isWater, scale);
    }
    return fp;
  }

  public setSoundEnabled(on: boolean): void {
    this.audio.setEnabled(on);
    this.emitHud();
  }

  public setVolume(vol: number): void {
    const clamped = Math.max(0, Math.min(1, vol));
    this.audio.setVolume(clamped);
    try {
      localStorage.setItem('benteng_pasir_volume_v1', String(clamped));
    } catch {
      // ignore storage errors
    }
    this.emitHud();
  }

  public upgradeTool(key: keyof ToolLevels): void {
    this.audio.unlock();
    const spec = TOOL_UPGRADES.find((t) => t.key === key);
    if (!spec) return;
    const current = this.tools[key];
    if (current >= spec.maxLevel) return;
    const cost = this.mode === 'sandbox' ? 0 : getToolUpgradeCost(spec, current);
    if (this.coins < cost) return;
    this.coins -= cost;
    this.tools[key] = current + 1;
    this.audio.playUpgrade();
    this.persistAutoSave();
    this.emitHud();
  }

  public repairAll(): void {
    this.audio.unlock();
    const totalCost = this.mode === 'sandbox' ? 0 : this.getRepairAllCost();
    if (this.mode === 'defense' && totalCost > 0 && this.coins < totalCost) return;
    this.coins -= totalCost;
    let restored = 0;
    const rebuiltIds = new Set<string>();
    for (const c of this.grid) {
      if (
        c.kind !== 'empty' &&
        (c.collapsed ||
          c.hp < c.maxHp ||
          c.wetness > 0.05 ||
          c.waterStain > 0.05 ||
          c.erosion > 0.02 ||
          Math.abs(c.permPushX) > 0.02 ||
          Math.abs(c.permPushZ) > 0.02 ||
          Math.abs(c.permTiltX) > 0.02 ||
          Math.abs(c.permTiltZ) > 0.02 ||
          c.toppled)
      ) {
        const wasCollapsed = c.collapsed;
        c.hp = c.maxHp;
        c.wetness = 0;
        c.wetHeight = 0;
        c.waterStain = 0;
        c.erosion = 0;
        c.collapsed = false;
        c.tiltAngle = 0;
        c.tiltVel = 0;
        c.fallProgress = 0;
        c.hitShake = 0;
        c.wavePushX = 0;
        c.wavePushZ = 0;
        c.wavePushVx = 0;
        c.wavePushVz = 0;
        c.permPushX = 0;
        c.permPushZ = 0;
        c.permTiltX = 0;
        c.permTiltZ = 0;
        c.permRotY = 0;
        c.toppled = false;
        c.moundRise = 1;
        c.collapseStyle = pickRandomCollapseStyle(c.kind);
        c.collapseDirX = (Math.random() - 0.5) * 1.4;
        if (wasCollapsed) {
          this.getNeighborIds(c).forEach((id) => rebuiltIds.add(id));
        }
        restored++;
        this.spawnBurst(c.x, groundHeightAt(c.x, c.z, this.metrics, this.landscape) + 0.8, c.z, 0x4ade80, 6);
      }
    }
    if (rebuiltIds.size > 0) {
      this.refreshCellsVisual(Array.from(rebuiltIds));
    }
    // Clear scattered fallen sand clumps when restoring all castles
    for (const sc of this.sandClumps) {
      this.dioramaRoot.remove(sc.mesh);
    }
    this.sandClumps = [];
    this.keepHp = this.maxKeepHp;

    const sandWasEroded = this.getSandErosionPercent() > 0;
    this.sandErosion.fill(0);
    this.sandErosionDirty = false;
    this.updateBeachGeometryFromErosion();

    this.clearPuddles();
    for (const obs of this.worldObstacles) {
      obs.wetness = 0;
      obs.wetHeight = 0.25;
      obs.waterStain = 0;
      obs.erosion = 0;
      obs.damage = 0;
      if (obs.damageUniform) obs.damageUniform.value = 0;
      obs.snowWash = 0;
      obs.driftX = 0;
      obs.driftZ = 0;
      obs.vx = 0;
      obs.vz = 0;
      obs.restTiltX = 0;
      obs.restTiltZ = 0;
      obs.restRotY = 0;
      obs.toppled = false;
      obs.x = obs.homeX;
      obs.z = obs.homeZ;
      obs.tiltAngle = 0;
      obs.tiltVel = 0;
      obs.hitShake = 0;
      obs.mesh.position.set(obs.homeX, obs.baseY, obs.homeZ);
      obs.mesh.rotation.set(0, obs.baseRotY ?? 0, 0);
      if (obs.kind === 'rock' || obs.kind === 'shrub') {
        obs.mesh.scale.setScalar(1);
      } else if (obs.kind === 'lighthouse') {
        obs.mesh.scale.setScalar(obs.baseScaleY);
      }
      if (obs.kind === 'palm' && obs.palmFronds) {
        obs.palmFronds.forEach((pivot) => {
          pivot.visible = true;
          pivot.scale.setScalar(1);
        });
        if (obs.palmCrown) {
          obs.palmCrown.rotation.x = 0;
        }
      }
      if (obs.wetMat && obs.baseHex !== undefined && obs.baseRoughness !== undefined) {
        obs.wetMat.color.setHex(obs.baseHex);
        obs.wetMat.roughness = obs.baseRoughness;
      }
      if (obs.wetMaterials) {
        for (const wm of obs.wetMaterials) {
          wm.mat.color.setHex(wm.baseHex);
          wm.mat.roughness = wm.baseRoughness;
        }
      }
      if (obs.wetUniforms) {
        obs.wetUniforms.uWet.value = 0;
        obs.wetUniforms.uStain.value = 0;
        obs.wetUniforms.uErosion.value = 0;
      }
      this.applyMeltAttachments(obs.meltAttachments, 0, false);
      this.applySnowWash(obs.snowMeshes, 0);
      if (obs.wetBaseRing) {
        (obs.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = 0;
      }
      if (obs.foamCollarMat) {
        obs.foamCollarMat.opacity = 0;
      }
    }
    this.placedMap.forEach((rec) => {
      rec.snowWash = 0;
      this.applySnowWash(rec.visual.snowMeshes, 0);
    });
    for (const fp of this.freeProps) {
      const wasFreeDirty =
        fp.wetness > 0.05 ||
        fp.erosion > 0.02 ||
        Math.hypot(fp.x - fp.homeX, fp.z - fp.homeZ) > 0.08 ||
        Math.abs(fp.tiltX) > 0.04 ||
        Math.abs(fp.tiltZ) > 0.04;
      fp.x = fp.homeX;
      fp.z = fp.homeZ;
      fp.vx = 0;
      fp.vz = 0;
      fp.rotY = fp.baseRotY;
      fp.vRot = 0;
      fp.wetness = 0;
      fp.erosion = 0;
      fp.dissolve = 0;
      fp.tiltX = 0;
      fp.tiltZ = 0;
      const fpGy = this.effectiveGroundY(fp.homeX, fp.homeZ);
      const fpWy = this.waterHeightAt(fp.homeX, fp.homeZ, this.elapsed);
      fp.visual.group.visible = true;
      fp.visual.group.position.set(fp.homeX, fp.buoyant ? Math.max(fpGy, fpWy - 0.05) : fpGy - 0.03, fp.homeZ);
      fp.visual.group.rotation.set(0, fp.baseRotY, 0);
      fp.visual.group.scale.setScalar(fp.scale);
      if (fp.visual.wetUniforms) {
        fp.visual.wetUniforms.uWet.value = 0;
        fp.visual.wetUniforms.uStain.value = 0;
        fp.visual.wetUniforms.uErosion.value = 0;
      }
      if (fp.visual.wetMaterials) {
        for (const wm of fp.visual.wetMaterials) {
          wm.mat.color.setHex(wm.baseHex);
          wm.mat.roughness = wm.baseRoughness;
        }
      }
      if (fp.visual.wetBaseRing) {
        (fp.visual.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = 0;
      }
      this.applyMeltAttachments(fp.visual.meltAttachments, 0, false);
      if (wasFreeDirty) {
        restored++;
      }
    }
    for (const lp of this.looseProps) {
      lp.wetness = 0;
      lp.erosion = 0;
      lp.vx = 0;
      lp.vz = 0;
      lp.vRot = 0;
      lp.rollAngle = 0;
      lp.pitchAngle = 0;
      lp.mat.color.setHex(lp.baseHex);
      lp.mat.roughness = lp.baseRoughness;
      lp.mesh.scale.setScalar(lp.baseScale);
    }
    this.boatWetness = 0;
    this.boatX = this.boatHomeX;
    this.boatZ = this.boatHomeZ;
    this.boatVx = 0;
    this.boatVz = 0;
    this.boatRollVel = 0;
    this.boatPitchVel = 0;
    for (const wm of this.sailboatWetMaterials) {
      wm.mat.color.setHex(wm.baseHex);
      wm.mat.roughness = wm.baseRoughness;
    }

    this.wetBuffer.fill(0);
    this.updateWetnessTexture(0.016);
    if (restored > 0 || sandWasEroded || totalCost > 0 || this.mode === 'sandbox') {
      this.audio.playUpgrade();
      this.persistAutoSave();
      this.emitHud();
    }
  }

  public getRepairAllCost(): number {
    if (this.mode === 'sandbox') return 0;
    let total = 0;
    for (const c of this.grid) {
      if (c.kind !== 'empty' && (c.collapsed || c.hp < c.maxHp || c.erosion > 0.08)) {
        const missingRatio = c.collapsed
          ? 1.0
          : Math.max(c.maxHp > 0 ? (c.maxHp - c.hp) / c.maxHp : 0, c.erosion * 0.7);
        const unitCost = getEffectiveCost(BUILD_CATALOG[c.kind].cost, this.tools.bucket);
        total += Math.max(4, Math.round(unitCost * 0.45 * missingRatio));
      }
    }
    if (this.keepHp < this.maxKeepHp) {
      total += Math.max(8, Math.round(((this.maxKeepHp - this.keepHp) / this.maxKeepHp) * 35));
    }
    return total;
  }

  public saveToSlot(slotIndex: number): boolean {
    const snap = buildSnapshot({
      label: `Slot ${slotIndex + 1} · ${this.mode === 'sandbox' ? 'Sandbox' : `Gel ${this.wave}`}`,
      mode: this.mode,
      dioramaSize: this.dioramaSize,
      customCols: this.customCols,
      customRows: this.customRows,
      oceanScale: this.oceanScale,
      lushness: this.lushness,
      sandPalette: this.sandPalette,
      customWaterColor: this.customWaterColor,
      waterClarity: this.waterClarity,
      waterDepthContrast: this.waterDepthContrast,
      coins: this.coins,
      wave: this.wave,
      bestWave: this.bestWave,
      keepHp: this.keepHp,
      maxKeepHp: this.maxKeepHp,
      season: this.season,
      timeOfDay: this.timeOfDay,
      autoTimeCycle: this.autoTimeCycle,
      seaStateMode: this.seaStateMode,
      wavePowerMode: this.wavePowerMode,
      weatherMode: this.weatherMode,
      autoWeather: this.autoWeather,
      landscape: this.landscape,
      scenario: this.scenario,
      sunCustom: this.sunCustom,
      sunAzimuth: this.sunAzimuth,
      sunElevation: this.sunElevation,
      tools: this.tools,
      grid: this.grid,
      freeProps: this.freeProps.map((p) => ({
        id: p.id,
        kind: p.kind,
        x: p.x,
        z: p.z,
        rotY: p.rotY,
        scale: p.scale,
      })),
      terrainOffset: this.terrainOffset,
      voxelSand: this.voxelSand?.hasAnyEdits() ? this.voxelSand.serializeSparse(55000) : undefined,
      fineCastles: this.fineCastleStamps.size > 0 ? this.serializeFineCastleRecipes() : undefined,
      deletedWorldObstacles: this.deletedWorldObstacles.size > 0 ? Array.from(this.deletedWorldObstacles) : undefined,
      erosionEnabled: this.erosionEnabled,
      waterViscosity: this.waterViscosity,
      bottlesFound: this.bottlesFound,
    });
    const res = saveSlotSnapshotResult(slotIndex, snap);
    if (res === 'ok') {
      this.quotaWarnShown = false;
      this.showToast(`Tersimpan di Slot ${slotIndex + 1}.`);
      this.audio.playPlace();
      this.emitHud();
      return true;
    }
    if (res === 'quota') {
      this.showToast('Penyimpanan penuh — hapus slot lama atau ratakan Voxel 3D.');
    } else {
      this.showToast('Gagal menyimpan ke slot.');
    }
    return false;
  }

  public loadFromSlot(slotIndex: number): boolean {
    const snap = loadSlotSnapshot(slotIndex);
    if (!snap) return false;
    this.applySnapshot(snap);
    this.phase = 'prep';
    this.persistAutoSave();
    this.showToast(`Slot ${slotIndex + 1} berhasil dimuat.`);
    this.audio.playCoin(1.1);
    this.emitHud();
    return true;
  }

  public hasAutoSave(): boolean {
    return loadAutoSnapshot() !== null;
  }

  public resetCamera(): void {
    this.idleOrbitActive = false;
    this.applyCameraBounds(true);
  }

  private showToast(_msg: string): void {
    // Pop-up toast text suppressed per user preference for clean immersive viewport
    this.waveClearToast = null;
    this.toastTimer = 0;
  }

  // --- Gameplay Spawners ---
  private spawnCrab(kind: CrabKind): void {
    const m = this.metrics;
    const visual = createCrabMesh(kind, this.mats);
    const laneX = (Math.random() - 0.5) * (m.cols * m.cellSize * 0.85);
    const startZ = m.shoreZ + 0.85;
    visual.group.position.set(laneX, this.effectiveGroundY(laneX, startZ), startZ);
    visual.group.userData.crabId = this.nextEntityId;
    this.dioramaRoot.add(visual.group);

    const waveScale = 1 + (this.wave - 1) * 0.22;
    const stats =
      kind === 'king'
        ? { hp: Math.round(180 * waveScale), speed: 1.05, damage: 28, reward: 65 }
        : kind === 'claw'
          ? { hp: Math.round(68 * waveScale), speed: 1.45, damage: 18, reward: 22 }
          : { hp: Math.round(36 * waveScale), speed: 2.05, damage: 10, reward: 12 };

    this.crabs.push({
      id: this.nextEntityId++,
      kind,
      hp: stats.hp,
      maxHp: stats.hp,
      speed: stats.speed,
      damage: stats.damage,
      reward: stats.reward,
      attackCooldown: 0.6,
      x: laneX,
      z: startZ,
      targetX: THREE.MathUtils.clamp(laneX * 0.55, -3.5, 3.5),
      visual,
      hitFlash: 0,
      wobblePhase: Math.random() * Math.PI * 2,
      pushVx: 0,
      pushVz: 0,
      wetness: 0.45,
      tiltAngle: 0,
      tiltVel: 0,
    });
  }

  private spawnWaveSurge(
    big = false,
    forcedPower?: ActiveWavePower,
    isTsunami = false,
    isTrailing = false,
    heightMul = 1.0,
  ): void {
    const m = this.metrics;
    const powerKey: ActiveWavePower = forcedPower ?? this.resolveActiveWavePower(big);
    const preset = WAVE_POWER_PRESETS[powerKey];
    const width = m.width - 0.025;
    const waveCols = Math.max(28, Math.min(60, Math.round(m.width * 1.9)));
    const scaleH = preset.heightScale * (isTsunami ? 1.25 : 1.0) * heightMul;
    const isStrongOrBig = !isTrailing && (big || isTsunami || powerKey === 'strong' || powerKey === 'storm');
    const zStart = m.maxZ - 0.25;
    const speedMul = isTrailing ? Math.max(0.76, 0.72 + heightMul * 0.28) : 1.0;
    const baseSpeed = ((isTsunami ? 5.9 : 4.25 * preset.speedScale) + Math.min(this.wave * 0.22, 1.8)) * speedMul;
    const baseEnergy = preset.energyScale * (isTsunami ? 1.85 : 1.0) * (isTrailing ? Math.max(0.45, heightMul * 0.92) : 1.0);

    this.oceanChop = Math.max(
      this.oceanChop,
      Math.min(2.1, (0.35 + preset.power * (isTsunami ? 1.35 : 0.85)) * (isTrailing ? 0.65 : 1.0)),
    );

    const colX = new Float32Array(waveCols);
    const colZ = new Float32Array(waveCols);
    const colSpeed = new Float32Array(waveCols);
    const colEnergy = new Float32Array(waveCols);
    const colBlocked = new Float32Array(waveCols);
    const colBackwash = new Float32Array(waveCols);
    const colDone = new Uint8Array(waveCols);
    const colHitIds: Array<Set<string>> = [];

    for (let c = 0; c < waveCols; c++) {
      const t = c / (waveCols - 1);
      const x = THREE.MathUtils.lerp(-width / 2, width / 2, t);
      colX[c] = x;
      colZ[c] = zStart + Math.sin(t * Math.PI * 1.9 + this.elapsed * 0.55) * (isTsunami ? 0.14 : 0.2);
      colSpeed[c] = baseSpeed * (0.94 + Math.sin(t * Math.PI) * 0.12);
      colEnergy[c] = baseEnergy;
      colBlocked[c] = 0;
      colBackwash[c] = 0;
      colDone[c] = 0;
      colHitIds.push(new Set());
    }

    const waveEntity: WaveSurgeEntity = {
      id: this.nextEntityId++,
      cols: waveCols,
      width,
      isBig: isStrongOrBig,
      isTsunami,
      isTrailing,
      powerKey,
      power: preset.power * (isTsunami ? 1.7 : 1.0) * heightMul,
      erosionScale: preset.erosionScale * (isTsunami ? 1.55 : 1.0) * heightMul,
      damageScale: preset.damageScale * (isTsunami ? 1.45 : 1.0) * heightMul,
      sprayScale: preset.sprayScale * (isTsunami ? 1.65 : 1.0) * (isTrailing ? Math.max(0.5, heightMul) : 1.0),
      puddleScale: preset.puddleScale * (isTsunami ? 1.4 : 1.0) * heightMul,
      scaleH,
      birthAge: 0,
      mistAccum: 0,
      colX,
      colZ,
      colSpeed,
      colEnergy,
      colBlocked,
      colBackwash,
      colDone,
      colHitIds,
      hitCellIds: new Set(),
      hitWorldIds: new Set(),
      hitKeep: false,
      hitBoat: false,
    };
    this.waves.push(waveEntity);

    // Inject real physical rolling wave crest + matched inward momentum directly into the unified 2D ocean fluid!
    if (this.fluidGrid) {
      const m = this.metrics;
      const liveShoreZ = this.shorelineZAt(0, this.elapsed);
      const oceanSpan = Math.max(3.2, m.maxZ - liveShoreZ);
      const maxBand = Math.max(1.8, oceanSpan * 0.45);
      const rawBand = isTsunami ? 4.4 : powerKey === 'storm' ? 3.5 : powerKey === 'strong' ? 2.6 : 2.1;
      const bandDepthZ = Math.min(rawBand, maxBand);
      const scaleMul = isTrailing ? Math.max(0.42, heightMul) : heightMul;
      const fHeight =
        (isTsunami ? 1.55 : powerKey === 'storm' ? 1.15 : powerKey === 'strong' ? 0.88 : powerKey === 'normal' ? 0.56 : 0.34) *
        scaleMul;
      const fMomentum =
        (isTsunami ? 12.0 : powerKey === 'storm' ? 9.5 : powerKey === 'strong' ? 7.2 : powerKey === 'normal' ? 4.8 : 2.8) *
        (isTrailing ? Math.max(0.45, heightMul * 0.85) : heightMul);
      const wavePower = preset.power * (isTsunami ? 1.65 : 1.0) * heightMul;
      this.fluidGrid.injectWave({
        height: fHeight * (isTsunami || powerKey === 'storm' ? 0.55 : 0.9),
        momentum: fMomentum,
        bandDepthZ,
        power: wavePower,
        isBore: isTsunami || powerKey === 'storm' || powerKey === 'strong',
      });
      // Feed a sustained rolling bore wall for tsunami, storm, and flood surges so crests never collapse into brief needles
      if (isTsunami || powerKey === 'storm' || (this.scenario === 'flood' && powerKey === 'strong')) {
        this.fluidGrid.startSustainedSurge({
          height: isTsunami ? 1.52 * scaleMul : powerKey === 'storm' ? 1.05 * scaleMul : 0.9 * scaleMul,
          duration: isTsunami ? 1.8 : 1.35,
          bandDepthZ: Math.min(isTsunami ? 4.2 : 3.2, oceanSpan * 0.42),
          power: wavePower,
        });
      }
    }

    // Real ocean momentum: big/strong/storm/tsunami waves leave trailing secondary swells & smaller after-waves!
    if (isStrongOrBig) {
      this.afterWaveEnergy = Math.max(this.afterWaveEnergy, isTsunami ? 1.0 : powerKey === 'storm' ? 0.88 : 0.72);
      if (this.trailingWaveQueue.length < 4) {
        if (isTsunami) {
          this.trailingWaveQueue.push(
            { delay: 2.9, powerKey: 'normal', heightMul: 0.66 },
            { delay: 6.0, powerKey: 'normal', heightMul: 0.44 },
            { delay: 9.4, powerKey: 'gentle', heightMul: 0.30 },
          );
        } else if (powerKey === 'storm') {
          this.trailingWaveQueue.push(
            { delay: 2.5, powerKey: 'normal', heightMul: 0.60 },
            { delay: 5.3, powerKey: 'gentle', heightMul: 0.42 },
            { delay: 8.1, powerKey: 'gentle', heightMul: 0.28 },
          );
        } else {
          this.trailingWaveQueue.push(
            { delay: 2.3, powerKey: 'gentle', heightMul: 0.56 },
            { delay: 5.0, powerKey: 'gentle', heightMul: 0.35 },
          );
        }
      }
    } else if (!isTrailing) {
      this.afterWaveEnergy = Math.max(this.afterWaveEnergy, 0.26);
    }

    if (!isTsunami) {
      this.audio.playWaveCrash(preset.audioScale * (isTrailing ? heightMul * 0.68 : 1.0));
    }
  }

  private spawnCollectible(forcedKind?: CollectibleKind): void {
    if (this.mode === 'sandbox') {
      if (forcedKind && forcedKind !== 'bottle') return;
      const bottleCount = this.collectibles.filter((c) => c.kind === 'bottle').length;
      if (bottleCount >= 2 || this.collectibles.length >= 6) return;
      forcedKind = 'bottle';
    } else if (this.collectibles.length >= 6) {
      return;
    }
    const m = this.metrics;
    let kind: CollectibleKind = forcedKind || 'coin';
    if (!forcedKind) {
      const r = Math.random();
      if (r < 0.45) kind = 'coin';
      else if (r < 0.75) kind = 'pearl';
      else if (r < 0.91) kind = 'starfish';
      else kind = 'bottle';
    }
    const x = (Math.random() - 0.5) * (m.width - 2.6);
    const z = m.shoreZ - 1.5 + Math.random() * 1.4;
    const baseY = Math.max(m.waterLevel + 0.08, this.effectiveGroundY(x, z));
    const mesh = createCollectibleMesh(kind, this.mats);
    mesh.position.set(x, baseY, z);
    const id = this.nextEntityId++;
    mesh.traverse((child) => {
      child.userData.collectibleId = id;
    });
    this.dioramaRoot.add(mesh);

    this.collectibles.push({
      id,
      kind,
      x,
      z,
      vx: 0,
      vz: 0,
      wetTilt: 0,
      baseY,
      age: 0,
      maxAge: 22,
      mesh,
    });
  }

  private getSedimentMaterial(kind: SedimentKind, colorHex: number): THREE.MeshStandardMaterial {
    const key = `${kind}_${colorHex}`;
    let mat = this.sedimentMatCache.get(key);
    if (!mat) {
      const prof = SEDIMENT_PROFILES[kind];
      mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: prof.roughness,
        metalness: prof.metalness,
        transparent: prof.opacity < 0.99,
        opacity: prof.opacity,
      });
      this.sedimentMatCache.set(key, mat);
      this.sharedMatSet.add(mat);
    }
    return mat;
  }

  private spawnSandClumps(
    x: number,
    y: number,
    z: number,
    count: number,
    spreadSpeed = 2.2,
    sourceMaterial: VoxelMaterial = VoxelMaterial.DrySand,
    spawnChance = DEFAULT_MACRO_SPAWN_CHANCE,
  ): void {
    const m = this.metrics;
    for (let i = 0; i < count; i++) {
      if (spawnChance < 0.999 && !shouldSpawnMacroSediment(spawnChance)) continue;
      if (this.sandClumps.length >= 48) {
        // Evict the oldest macro sediment grain first so persistent rock/wood debris stay intact.
        const oldestIdx = this.sandClumps.findIndex((c) => Boolean(c.sedimentKind));
        if (oldestIdx >= 0) {
          const [oldest] = this.sandClumps.splice(oldestIdx, 1);
          this.dioramaRoot.remove(oldest.mesh);
        } else {
          continue;
        }
      }
      const kind = pickSedimentKind(Math.random, sourceMaterial);
      const spec = sampleSedimentSpec(kind, Math.random);
      const mat = this.getSedimentMaterial(kind, spec.color);
      const mesh = new THREE.Mesh(this.clumpGeo, mat);
      // Scale relative to clumpGeo radius (0.032) so macro specks stay subtle (~15–25% of legacy clumps!)
      const unitScale = spec.size / 0.032;
      const sx = unitScale * spec.profile.aspectX * (0.85 + Math.random() * 0.35);
      const sy = unitScale * spec.profile.aspectY * (0.85 + Math.random() * 0.3);
      const sz = unitScale * spec.profile.aspectZ * (0.85 + Math.random() * 0.35);
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      const ox = (Math.random() - 0.5) * 0.68;
      const oz = (Math.random() - 0.5) * 0.68;
      const px = THREE.MathUtils.clamp(x + ox, -m.halfW + 0.5, m.halfW - 0.5);
      const pz = THREE.MathUtils.clamp(z + oz, m.minZ + 0.6, m.maxZ - 0.5);
      const py = y + Math.random() * 0.25;
      mesh.position.set(px, py, pz);
      this.dioramaRoot.add(mesh);

      this.sandClumps.push({
        x: px,
        y: py,
        z: pz,
        vx: (Math.random() - 0.5) * spreadSpeed * 0.62,
        vy: 0.55 + Math.random() * (spec.profile.floats ? 0.9 : 1.15),
        vz: -(0.22 + Math.random() * spreadSpeed * 0.35),
        rotX: spec.profile.alignsToSlope ? (Math.random() - 0.5) * 0.22 : Math.random() * Math.PI,
        rotY: Math.random() * Math.PI * 2,
        rotZ: spec.profile.alignsToSlope ? (Math.random() - 0.5) * 0.22 : Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * (spec.profile.alignsToSlope ? 2.2 : 6.0),
        scaleX: sx,
        scaleY: sy,
        scaleZ: sz,
        age: 0,
        maxAge: spec.maxAge,
        splashed: false,
        isWet: false,
        sedimentKind: kind,
        gravityMul: spec.profile.gravityMul,
        swashDrag: spec.profile.swashDrag,
        floats: spec.profile.floats,
        alignsToSlope: spec.profile.alignsToSlope,
        mesh,
      });
    }
  }

  private spawnDebris(
    x: number,
    y: number,
    z: number,
    kind: 'sand' | 'rock' | 'leaf' | 'wood',
    count = 3,
    spreadSpeed = 2.8,
  ): void {
    if (kind === 'sand') {
      this.spawnSandClumps(x, y, z, count, spreadSpeed, VoxelMaterial.DrySand, DEFAULT_MACRO_SPAWN_CHANCE);
      return;
    }
    const m = this.metrics;
    const mat =
      kind === 'rock'
        ? this.mats.rock
        : kind === 'leaf'
          ? this.mats.foliage
          : this.mats.driftwood;
    for (let i = 0; i < count; i++) {
      if (this.sandClumps.length >= 78) {
        const oldest = this.sandClumps.shift();
        if (oldest) this.dioramaRoot.remove(oldest.mesh);
      }
      const mesh = new THREE.Mesh(this.debrisGeo, mat);
      const sx = kind === 'leaf' ? 0.9 + Math.random() * 0.7 : kind === 'wood' ? 1.4 + Math.random() * 0.9 : 0.65 + Math.random() * 0.75;
      const sy = kind === 'leaf' ? 0.25 + Math.random() * 0.2 : 0.45 + Math.random() * 0.5;
      const sz = kind === 'wood' ? 0.45 + Math.random() * 0.35 : 0.65 + Math.random() * 0.6;
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = !this.isSoftwareGl;
      const px = THREE.MathUtils.clamp(x + (Math.random() - 0.5) * 0.85, -m.halfW + 0.5, m.halfW - 0.5);
      const pz = THREE.MathUtils.clamp(z + (Math.random() - 0.5) * 0.85, m.minZ + 0.6, m.maxZ - 0.5);
      const py = y + Math.random() * 0.65;
      mesh.position.set(px, py, pz);
      this.dioramaRoot.add(mesh);
      this.sandClumps.push({
        x: px,
        y: py,
        z: pz,
        vx: (Math.random() - 0.5) * spreadSpeed,
        vy: (kind === 'leaf' ? 2.2 : 1.5) + Math.random() * 2.4,
        vz: -(0.7 + Math.random() * spreadSpeed * 0.7),
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * (kind === 'leaf' ? 11.5 : 8.0),
        scaleX: sx,
        scaleY: sy,
        scaleZ: sz,
        age: 0,
        maxAge: 26 + Math.random() * 14,
        splashed: false,
        isWet: true,
        mesh,
      });
    }
  }

  private spawnWaterRipple(x: number, z: number, maxScale = 2.6): void {
    let mat: THREE.MeshBasicMaterial;
    if (this.waterRipples.length >= 22) {
      const oldest = this.waterRipples.shift();
      if (oldest) {
        this.dioramaRoot.remove(oldest.mesh);
        this.rippleMatPool.push(oldest.mat);
      }
    }
    const pooled = this.rippleMatPool.pop();
    if (pooled) {
      mat = pooled;
      mat.opacity = 0.68;
    } else {
      mat = new THREE.MeshBasicMaterial({
        color: 0xe6fbff,
        alphaMap: this.textures.rippleAlpha,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
    }
    const mesh = new THREE.Mesh(this.rippleGeo, mat);
    mesh.position.set(x, this.waterHeightAt(x, z, this.elapsed) + 0.05, z);
    mesh.renderOrder = 8;
    this.dioramaRoot.add(mesh);
    this.waterRipples.push({
      x,
      z,
      age: 0,
      maxAge: 1.35,
      maxScale,
      mesh,
      mat,
    });
  }

  private clearWaterRipples(): void {
    for (const wr of this.waterRipples) {
      this.dioramaRoot.remove(wr.mesh);
      this.rippleMatPool.push(wr.mat);
    }
    this.waterRipples = [];
  }

  private attachFoamCollar(obs: WorldObstacle): void {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf4fcff,
      alphaMap: this.textures.collarFoamAlpha,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const mesh = new THREE.Mesh(this.foamCollarGeo, mat);
    const sx = obs.kind === 'keep' ? (obs.halfW ?? obs.radius) * 2.55 : obs.radius * 2.95;
    const sz = obs.kind === 'keep' ? (obs.halfD ?? obs.radius) * 2.55 : obs.radius * 2.95;
    mesh.scale.set(sx, 1, sz);
    mesh.position.set(obs.x, obs.baseY + 0.04, obs.z);
    mesh.visible = false;
    mesh.renderOrder = 6;
    this.worldRoot.add(mesh);
    obs.foamCollar = mesh;
    obs.foamCollarMat = mat;
  }

  private spawnPuddle(x: number, z: number, sizeScale = 1.0, maxAge?: number): void {
    const m = this.metrics;
    const px = THREE.MathUtils.clamp(x, -m.halfW + 0.85, m.halfW - 0.85);
    const pz = THREE.MathUtils.clamp(z, m.minZ + 0.85, m.shoreZ + 0.9);
    // Avoid stacking nearly identical puddles on top of each other
    for (const existing of this.puddles) {
      if (Math.hypot(existing.x - px, existing.z - pz) < 0.85) {
        existing.age = Math.max(0, existing.age - 14);
        existing.radiusX = Math.min(2.6, existing.radiusX + 0.14 * sizeScale);
        existing.radiusZ = Math.min(2.2, existing.radiusZ + 0.12 * sizeScale);
        existing.mesh.scale.set(existing.radiusX * 2, 1, existing.radiusZ * 2);
        return;
      }
    }
    if (this.puddles.length >= 26) {
      const oldest = this.puddles.shift();
      if (oldest) {
        this.dioramaRoot.remove(oldest.mesh);
        this.puddleMatPool.push(oldest.mat);
      }
    }
    // Mix of small coastal pools (0.55–0.95) and large pools (1.25–2.25)
    const isLarge = Math.random() < (sizeScale > 1.15 ? 0.52 : 0.28);
    const rx = (isLarge ? 1.18 + Math.random() * 0.72 : 0.52 + Math.random() * 0.42) * sizeScale;
    const rz = rx * (0.68 + Math.random() * 0.36);
    const baseOpacity = isLarge ? 0.46 + Math.random() * 0.12 : 0.36 + Math.random() * 0.12;
    const puddleCol = this.currentWaterColor.clone().lerp(this.currentSkyHorizon, 0.28).lerp(new THREE.Color(0x526b78), 0.38);
    let mat = this.puddleMatPool.pop();
    if (mat) {
      mat.color.copy(puddleCol);
      mat.opacity = baseOpacity;
    } else {
      mat = new THREE.MeshBasicMaterial({
        color: puddleCol,
        alphaMap: this.textures.puddleAlpha,
        transparent: true,
        opacity: baseOpacity,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
    }
    const mesh = new THREE.Mesh(this.puddleGeo, mat);
    const rotY = Math.random() * Math.PI * 2;
    mesh.position.set(px, this.effectiveGroundY(px, pz) + 0.032, pz);
    mesh.rotation.y = rotY;
    mesh.scale.set(rx * 2, 1, rz * 2);
    mesh.renderOrder = 3;
    this.dioramaRoot.add(mesh);
    this.puddles.push({
      x: px,
      z: pz,
      radiusX: rx,
      radiusZ: rz,
      rotY,
      age: 0,
      maxAge: maxAge ?? (isLarge ? 18 + Math.random() * 8 : 10 + Math.random() * 6),
      baseOpacity,
      mesh,
      mat,
    });
  }

  private clearPuddles(): void {
    for (const p of this.puddles) {
      this.dioramaRoot.remove(p.mesh);
      this.puddleMatPool.push(p.mat);
    }
    this.puddles = [];
  }

  private acquireParticleSprite(
    colorHex: number,
    opacity: number,
    renderOrder: number,
    blending: THREE.Blending = THREE.NormalBlending,
  ): { sprite: THREE.Sprite; mat: THREE.SpriteMaterial } {
    const pooled = this.particlePool.pop();
    if (pooled) {
      pooled.mat.color.setHex(colorHex);
      pooled.mat.opacity = opacity;
      pooled.mat.blending = blending;
      pooled.mat.needsUpdate = true;
      pooled.sprite.renderOrder = renderOrder;
      pooled.sprite.visible = true;
      return pooled;
    }
    const mat = new THREE.SpriteMaterial({
      color: colorHex,
      map: this.textures.softParticleMap,
      transparent: true,
      opacity,
      blending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.renderOrder = renderOrder;
    return { sprite, mat };
  }

  private spawnSplashPlume(x: number, y: number, z: number, intensity = 1.0): void {
    const cap = this.getParticleCap('splash');
    if (this.particles.length >= cap) return;
    const densityMult = this.graphics.particleDensity === 'low' ? 0.5 : this.graphics.particleDensity === 'medium' ? 0.75 : 1.0;
    const mistCount = Math.max(2, Math.min(11, Math.round(5.0 * intensity * densityMult)));
    for (let i = 0; i < mistCount; i++) {
      if (this.particles.length >= cap) break;
      const colorHex = i % 3 === 0 ? 0xe4f3f8 : 0xf2f9fb;
      const opacity = Math.min(0.46, 0.24 + intensity * 0.14);
      const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, opacity, 9);
      const size = (0.62 + Math.random() * 0.56) * Math.min(1.65, 0.85 + intensity * 0.42);
      sp.scale.setScalar(size);
      const ox = (Math.random() - 0.5) * 0.95 * intensity;
      const oz = (Math.random() - 0.5) * 0.72;
      sp.position.set(x + ox, y + 0.08 + Math.random() * 0.22, z + oz);
      this.dioramaRoot.add(sp);
      const spread = 1.85 + intensity * 1.35;
      this.particles.push({
        x: sp.position.x,
        y: sp.position.y,
        z: sp.position.z,
        vx: (Math.random() - 0.5) * spread,
        vy: (1.25 + Math.random() * 1.55) * Math.min(1.45, 0.78 + intensity * 0.34),
        vz: (Math.random() - 0.32) * 1.6 * intensity,
        age: 0,
        maxAge: 0.78 + Math.random() * 0.48,
        size,
        sprite: sp,
        mat,
      });
    }
    this.spawnBurst(x, y + 0.18, z, 0xedf6f9, Math.max(1, Math.round(3 * Math.min(1.5, intensity) * densityMult)));
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count = 8): void {
    const cap = this.getParticleCap('burst');
    if (this.particles.length >= cap) return;
    const densityMult = this.graphics.particleDensity === 'low' ? 0.5 : this.graphics.particleDensity === 'medium' ? 0.78 : 1.0;
    const actualCount = Math.max(1, Math.round(count * densityMult));
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= cap) break;
      const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, 0.62, 7);
      sp.position.set(x, y, z);
      const s = 0.32 + Math.random() * 0.38;
      sp.scale.setScalar(s);
      this.dioramaRoot.add(sp);
      this.particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 3.1,
        vy: 1.2 + Math.random() * 2.1,
        vz: (Math.random() - 0.5) * 3.1,
        age: 0,
        maxAge: 0.62 + Math.random() * 0.38,
        size: s,
        kind: 'burst',
        baseOpacity: 0.62,
        sprite: sp,
        mat,
      });
    }
  }

  private spawnSmokeWisp(x: number, y: number, z: number, scale = 1.0): void {
    const cap = this.getParticleCap('splash');
    if (this.particles.length >= cap) return;
    // Warm amber-tinted firelit smoke at night/sunset so plumes remain soft and legible
    const colorHex =
      this.timeOfDay === 'night'
        ? 0xcab196
        : this.timeOfDay === 'sunset'
          ? 0xc8b5a0
          : Math.random() < 0.3
            ? 0xb8afa3
            : 0xa8a49e;
    const baseOp = this.timeOfDay === 'night' ? 0.20 : 0.24;
    const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, baseOp, 7, THREE.NormalBlending);
    const s = (0.28 + Math.random() * 0.2) * scale;
    sp.position.set(x + (Math.random() - 0.5) * 0.08, y, z + (Math.random() - 0.5) * 0.08);
    sp.scale.setScalar(s);
    this.dioramaRoot.add(sp);
    this.particles.push({
      x: sp.position.x,
      y: sp.position.y,
      z: sp.position.z,
      vx: this.windVecX * 0.55 + (Math.random() - 0.5) * 0.14,
      vy: 0.52 + Math.random() * 0.28,
      vz: this.windVecZ * 0.55 + (Math.random() - 0.5) * 0.14,
      age: 0,
      maxAge: 1.85 + Math.random() * 0.9,
      size: s,
      kind: 'smoke',
      phase: Math.random() * Math.PI * 2,
      baseOpacity: baseOp,
      sprite: sp,
      mat,
    });
  }

  private spawnSeaSprayMist(x: number, y: number, z: number, intensity = 0.5): void {
    const cap = this.getParticleCap('splash');
    if (this.particles.length >= cap) return;
    const baseOp = Math.min(0.24, 0.10 + intensity * 0.14);
    const colorHex = this.timeOfDay === 'sunset' ? 0xf2e4d8 : this.timeOfDay === 'night' ? 0xcad6e2 : 0xeef7fa;
    const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, baseOp, 7, THREE.NormalBlending);
    const s = 0.48 + Math.random() * 0.42 + intensity * 0.25;
    sp.position.set(x, y, z);
    sp.scale.setScalar(s);
    this.dioramaRoot.add(sp);
    this.particles.push({
      x,
      y,
      z,
      vx: this.windVecX * 0.85 + (Math.random() - 0.5) * 0.35,
      vy: 0.24 + Math.random() * 0.22 + intensity * 0.18,
      vz: -0.45 - Math.random() * 0.35 + this.windVecZ * 0.45,
      age: 0,
      maxAge: 1.45 + Math.random() * 0.75,
      size: s,
      kind: 'smoke',
      phase: Math.random() * Math.PI * 2,
      baseOpacity: baseOp,
      sprite: sp,
      mat,
    });
  }

  private spawnLeafFlutter(x: number, y: number, z: number, isFlower = false): void {
    const cap = this.getParticleCap('burst');
    if (this.particles.length >= cap) return;
    const colorHex = isFlower
      ? 0xe8a0b0
      : this.season === 'autumn'
        ? 0xd98a4e
        : this.season === 'spring'
          ? 0xdf9eb2
          : 0x7ea15b;
    const baseOp = 0.78;
    const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, baseOp, 8, THREE.NormalBlending);
    const s = 0.11 + Math.random() * 0.06;
    sp.position.set(x, y, z);
    sp.scale.setScalar(s);
    this.dioramaRoot.add(sp);
    this.particles.push({
      x,
      y,
      z,
      vx: this.windVecX * 1.15 + (Math.random() - 0.5) * 0.45,
      vy: -0.28 - Math.random() * 0.18,
      vz: this.windVecZ * 1.15 + (Math.random() - 0.5) * 0.35,
      age: 0,
      maxAge: 2.2 + Math.random() * 1.2,
      size: s,
      kind: 'sandDust',
      phase: Math.random() * Math.PI * 2,
      baseOpacity: baseOp,
      sprite: sp,
      mat,
    });
  }

  private spawnEmberSpark(x: number, y: number, z: number): void {
    const cap = this.getParticleCap('splash');
    if (this.particles.length >= cap) return;
    const colorHex = Math.random() < 0.5 ? 0xffb347 : 0xff6b2b;
    const baseOp = 0.92;
    const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, baseOp, 10, THREE.AdditiveBlending);
    const s = 0.09 + Math.random() * 0.08;
    sp.position.set(x + (Math.random() - 0.5) * 0.12, y, z + (Math.random() - 0.5) * 0.12);
    sp.scale.setScalar(s);
    this.dioramaRoot.add(sp);
    this.particles.push({
      x: sp.position.x,
      y: sp.position.y,
      z: sp.position.z,
      vx: this.windVecX * 0.35 + (Math.random() - 0.5) * 0.45,
      vy: 0.85 + Math.random() * 0.65,
      vz: this.windVecZ * 0.35 + (Math.random() - 0.5) * 0.45,
      age: 0,
      maxAge: 0.85 + Math.random() * 0.65,
      size: s,
      kind: 'ember',
      phase: Math.random() * Math.PI * 2,
      baseOpacity: baseOp,
      sprite: sp,
      mat,
    });
  }

  private spawnSandDust(x: number, y: number, z: number, radius = 0.8, count = 4): void {
    const cap = this.getParticleCap('burst');
    if (this.particles.length >= cap) return;
    const densityMult = this.graphics.particleDensity === 'low' ? 0.5 : this.graphics.particleDensity === 'medium' ? 0.78 : 1.0;
    const actualCount = Math.max(1, Math.round(count * densityMult));
    const colorHex = SAND_PALETTES[this.sandPalette].particleHex;
    for (let i = 0; i < actualCount; i++) {
      if (this.particles.length >= cap) break;
      const baseOp = 0.38;
      const { sprite: sp, mat } = this.acquireParticleSprite(colorHex, baseOp, 7, THREE.NormalBlending);
      const ang = Math.random() * Math.PI * 2;
      const rOff = Math.random() * radius * 0.45;
      const px = x + Math.cos(ang) * rOff;
      const pz = z + Math.sin(ang) * rOff;
      const s = 0.28 + Math.random() * 0.34;
      sp.position.set(px, y + 0.08, pz);
      sp.scale.setScalar(s);
      this.dioramaRoot.add(sp);
      this.particles.push({
        x: px,
        y: y + 0.08,
        z: pz,
        vx: Math.cos(ang) * (0.45 + Math.random() * 0.85) + this.windVecX * 0.25,
        vy: 0.42 + Math.random() * 0.72,
        vz: Math.sin(ang) * (0.45 + Math.random() * 0.85) + this.windVecZ * 0.25,
        age: 0,
        maxAge: 0.65 + Math.random() * 0.42,
        size: s,
        kind: 'sandDust',
        phase: Math.random() * Math.PI * 2,
        baseOpacity: baseOp,
        sprite: sp,
        mat,
      });
    }
  }

  private addWorldLabel(_text: string, _x: number, _y: number, _z: number, _color: string): void {
    // Floating pop-up world labels intentionally disabled (no destruction/water-damage pop-ups)
  }

  private collectItem(item: CollectibleEntity): void {
    const info = COLLECTIBLE_REWARDS[item.kind];
    const mult = 1 + (this.tools.bell - 1) * 0.25;
    const gain = Math.round(info.baseCoins * mult);
    this.coins += gain;
    if (info.healKeep > 0 && this.keepHp < this.maxKeepHp) {
      this.keepHp = Math.min(this.maxKeepHp, this.keepHp + info.healKeep);
      this.addWorldLabel(`+${gain} · +${info.healKeep} HP`, item.x, item.baseY + 1.4, item.z, '#67e8f9');
    } else {
      this.addWorldLabel(`+${gain}`, item.x, item.baseY + 1.25, item.z, '#fde047');
    }
    this.spawnBurst(item.x, item.baseY + 0.5, item.z, item.kind === 'bottle' ? 0x67e8f9 : 0xfde047, 10);
    this.audio.playCoin(item.kind === 'bottle' ? 1.3 : item.kind === 'starfish' ? 1.15 : 1.0);
    if (item.kind === 'bottle') {
      const note = getBottleNoteByIndex(this.bottlesFound);
      this.bottlesFound++;
      this.showToast(`Botol #${note.id}: "${note.title}" — ${note.body}`);
    }
    this.dioramaRoot.remove(item.mesh);
    this.disposeSubtree(item.mesh);
    this.collectibles = this.collectibles.filter((c) => c.id !== item.id);
    this.persistAutoSave();
    this.emitHud();
  }

  private damageCrab(crab: CrabEntity, dmg: number, fromClick = false): void {
    crab.hp -= dmg;
    crab.hitFlash = 0.14;
    crab.z += fromClick ? 0.55 : 0.16;
    const cy = this.effectiveGroundY(crab.x, crab.z);
    if (crab.hp <= 0) {
      this.coins += crab.reward;
      this.audio.playCrabHit(true);
      this.spawnBurst(crab.x, cy + 0.45, crab.z, 0xe86b4f, 10);
      this.addWorldLabel(`+${crab.reward}`, crab.x, cy + 1.1, crab.z, '#fde047');
      this.dioramaRoot.remove(crab.visual.group);
      this.disposeSubtree(crab.visual.group);
      this.crabs = this.crabs.filter((c) => c.id !== crab.id);
      if (fromClick) this.emitHud();
    } else {
      this.audio.playCrabHit(false);
      this.spawnBurst(crab.x, cy + 0.4, crab.z, 0xf5d6a0, 4);
    }
  }

  private handleCellClick(cell: GridCellState): void {
    if (this.phase === 'idle' || this.phase === 'gameover') return;
    this.audio.unlock();
    const y = this.effectiveGroundY(cell.x, cell.z);
    const isFree = this.mode === 'sandbox';

    if (this.selectedTool === 'remove') {
      if (cell.kind === 'empty') return;
      this.pushUndoState();
      if (!isFree) {
        const unitCost = getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket);
        const totalInvested = unitCost * (1 + (cell.stackLevel - 1) * 0.85);
        const refund = Math.round(totalInvested * (cell.collapsed ? 0.35 : 0.6));
        this.coins += refund;
      }
      cell.kind = 'empty';
      cell.hp = 0;
      cell.maxHp = 0;
      cell.stackLevel = 1;
      cell.wetness = 0;
      cell.wetHeight = 0;
      cell.waterStain = 0;
      cell.erosion = 0;
      cell.collapsed = false;
      cell.tiltAngle = 0;
      cell.tiltVel = 0;
      cell.fallProgress = 0;
      cell.hitShake = 0;
      cell.wavePushX = 0;
      cell.wavePushZ = 0;
      cell.wavePushVx = 0;
      cell.wavePushVz = 0;
      cell.permPushX = 0;
      cell.permPushZ = 0;
      cell.permTiltX = 0;
      cell.permTiltZ = 0;
      cell.permRotY = 0;
      cell.toppled = false;
      cell.offsetY = 0;
      cell.vy = 0;
      cell.vTiltX = 0;
      cell.vTiltZ = 0;
      cell.burial = 0;
      cell.isAirborne = false;
      cell.suspended = false;
      if (this.selectedObjRef?.source === 'cell' && this.selectedObjRef.id === cell.id) {
        this.selectedObjRef = null;
      }
      this.refreshCellsVisual(this.getNeighborIds(cell));
      this.supportCheckDirty = true;
      this.spawnBurst(cell.x, y + 0.5, cell.z, 0xe6dfd0, 8);
      this.audio.playRemove();
      this.persistAutoSave();
      this.emitHud();
      return;
    }

    if (this.selectedTool === 'repair') {
      if (
        cell.kind === 'empty' ||
        (!cell.collapsed &&
          !cell.toppled &&
          (cell.burial ?? 0) <= 0.04 &&
          cell.fallProgress <= 0 &&
          cell.hp >= cell.maxHp &&
          cell.erosion <= 0.02 &&
          cell.wetness <= 0.05)
      )
        return;
      const missingRatio = cell.collapsed
        ? 1
        : Math.max(cell.maxHp > 0 ? (cell.maxHp - cell.hp) / cell.maxHp : 0, cell.erosion * 0.6, (cell.burial ?? 0) * 0.4);
      const unitCost = getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket);
      const repairCost = isFree ? 0 : Math.max(4, Math.round(unitCost * 0.45 * missingRatio));
      if (!isFree && this.coins < repairCost) {
        return;
      }
      const wasCollapsed = cell.collapsed;
      this.coins -= repairCost;
      cell.hp = cell.maxHp;
      cell.wetness = 0;
      cell.wetHeight = 0;
      cell.waterStain = 0;
      cell.erosion = 0;
      cell.collapsed = false;
      cell.tiltAngle = 0;
      cell.tiltVel = 0;
      cell.fallProgress = 0;
      cell.hitShake = 0;
      cell.wavePushX = 0;
      cell.wavePushZ = 0;
      cell.wavePushVx = 0;
      cell.wavePushVz = 0;
      cell.permTiltX = 0;
      cell.permTiltZ = 0;
      cell.toppled = false;
      cell.offsetY = 0;
      cell.vy = 0;
      cell.vTiltX = 0;
      cell.vTiltZ = 0;
      cell.burial = 0;
      cell.isAirborne = false;
      cell.suspended = false;
      if (wasCollapsed) this.refreshCellsVisual(this.getNeighborIds(cell));
      this.spawnBurst(cell.x, y + 0.8, cell.z, 0x4ade80, 7);
      this.audio.playUpgrade();
      this.persistAutoSave();
      this.emitHud();
      return;
    }

    if (this.selectedTool === 'inspect' || this.selectedTool === 'move' || this.isSculptTool(this.selectedTool)) return;

    const buildKind = this.selectedTool;
    const spec = BUILD_CATALOG[buildKind];
    if (!spec) return;

    const targetCell = cell;
    const check = this.canPlaceAt(buildKind, targetCell.x, targetCell.z);
    if (!check.ok) {
      const wy = this.waterHeightAt(targetCell.x, targetCell.z, this.elapsed);
      this.showBlockedHint(check.reason ?? 'Tidak bisa ditaruh di sini', targetCell.x, Math.max(y, wy), targetCell.z);
      return;
    }
    const ty = this.effectiveGroundY(targetCell.x, targetCell.z);

    // Stamp ALL sand buildings from the Kastil menu directly into unified 3D voxel sand!
    if (this.isVoxelCastleKind(buildKind) && this.voxelSand) {
      if (this.findOverlappingFineCastle(buildKind as FineCastleKind, targetCell.x, targetCell.z, 0.72)) {
        this.showToast('Sudah ada bangunan serupa tepat di titik ini.');
        return;
      }
      const cost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
      if (!isFree && this.coins < cost) return;
      this.pushUndoState();
      this.coins -= cost;
      const rotRad = (this.placeRotation * Math.PI) / 180;
      this.stampVoxelCastleKind(buildKind, targetCell.x, targetCell.z, rotRad, this.placeScale, targetCell.stackLevel);
      this.persistAutoSave();
      this.emitHud();
      return;
    }

    // Vertical Stacking & Seamless Overwrite Merging!
    if (targetCell.kind !== 'empty') {
      if (targetCell.collapsed) {
        const repairCost = isFree
          ? 0
          : Math.max(6, Math.round(getEffectiveCost(BUILD_CATALOG[targetCell.kind].cost, this.tools.bucket) * 0.45));
        if (!isFree && this.coins < repairCost) {
          return;
        }
        this.coins -= repairCost;
        targetCell.hp = targetCell.maxHp;
        targetCell.wetness = 0;
        targetCell.wetHeight = 0;
        targetCell.waterStain = 0;
        targetCell.erosion = 0;
        targetCell.collapsed = false;
        targetCell.tiltAngle = 0;
        targetCell.tiltVel = 0;
        targetCell.fallProgress = 0;
        targetCell.hitShake = 0;
        targetCell.permTiltX = 0;
        targetCell.permTiltZ = 0;
        targetCell.toppled = false;
        targetCell.offsetY = 0;
        targetCell.vy = 0;
        targetCell.burial = 0;
        targetCell.suspended = false;
        targetCell.isAirborne = false;
        this.refreshCellsVisual(this.getNeighborIds(targetCell));
        this.spawnBurst(targetCell.x, ty + 0.8, targetCell.z, 0x4ade80, 8);
        this.audio.playUpgrade();
        this.persistAutoSave();
        this.emitHud();
        return;
      }

      if (targetCell.kind === buildKind && spec.stackable && targetCell.stackLevel < 3) {
        const stackCost = isFree ? 0 : Math.round(getEffectiveCost(spec.cost, this.tools.bucket) * 0.85);
        if (!isFree && this.coins < stackCost) {
          return;
        }
        this.coins -= stackCost;
        targetCell.stackLevel += 1;
        targetCell.maxHp = getMaxHpForKind(buildKind, this.tools.shovel, targetCell.stackLevel);
        targetCell.hp = targetCell.maxHp;
        targetCell.erosion = 0;
        targetCell.wetness = 0;
        targetCell.wetHeight = 0;
        targetCell.waterStain = 0;
        targetCell.collapsed = false;
        targetCell.tiltAngle = 0;
        targetCell.tiltVel = 0;
        targetCell.fallProgress = 0;
        targetCell.hitShake = 0;
        targetCell.toppled = false;
        targetCell.burial = 0;
        targetCell.offsetY = 0;
        targetCell.vy = 0;
        targetCell.suspended = false;
        targetCell.isAirborne = false;
        this.refreshCellsVisual(this.getNeighborIds(targetCell));
        this.spawnBurst(targetCell.x, ty + 1.2 + (targetCell.stackLevel - 1) * 0.65, targetCell.z, 0xefe8d9, 10);
        this.audio.playUpgrade();
        this.persistAutoSave();
        this.emitHud();
        return;
      }

      // Allow overwriting & fusing a different building right on top of an occupied cell!
      if (targetCell.kind !== buildKind && (isFree || this.coins >= getEffectiveCost(spec.cost, this.tools.bucket))) {
        const ovCost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
        this.pushUndoState();
        this.coins -= ovCost;
        const maxHp = getMaxHpForKind(buildKind, this.tools.shovel, 1);
        targetCell.kind = buildKind;
        targetCell.hp = maxHp;
        targetCell.maxHp = maxHp;
        targetCell.stackLevel = 1;
        targetCell.wetness = 0;
        targetCell.wetHeight = 0;
        targetCell.waterStain = 0;
        targetCell.erosion = 0;
        targetCell.collapsed = false;
        targetCell.tiltAngle = 0;
        targetCell.tiltVel = 0;
        targetCell.fallProgress = 0;
        targetCell.hitShake = 0;
        targetCell.collapseStyle = pickRandomCollapseStyle(buildKind);
        targetCell.collapseDirX = (Math.random() - 0.5) * 1.4;
        targetCell.collapseSeed = Math.random() * 100;
        targetCell.wavePushX = 0;
        targetCell.wavePushZ = 0;
        targetCell.wavePushVx = 0;
        targetCell.wavePushVz = 0;
        targetCell.permPushX = 0;
        targetCell.permPushZ = 0;
        targetCell.permTiltX = 0;
        targetCell.permTiltZ = 0;
        targetCell.permRotY = 0;
        targetCell.toppled = false;
        targetCell.offsetY = 0;
        targetCell.vy = 0;
        targetCell.vTiltX = 0;
        targetCell.vTiltZ = 0;
        targetCell.burial = 0;
        targetCell.isAirborne = false;
        targetCell.suspended = false;
        targetCell.moundRise = 1;
        this.refreshCellsVisual(this.getNeighborIds(targetCell));
        if (isSandCastleKind(buildKind)) {
          this.spawnBucketMoldAnimation(targetCell.x, ty, targetCell.z, buildKind, targetCell.id);
        } else {
          const isWaterSpot = this.waterHeightAt(targetCell.x, targetCell.z, this.elapsed) > ty + 0.04;
          this.spawnPlacementEffect(targetCell.x, ty, targetCell.z, buildKind, isWaterSpot, 1.0);
        }
        this.persistAutoSave();
        this.emitHud();
        return;
      }

      // Quick-repair only when genuinely damaged or eroded (not merely damp from tide)
      if (targetCell.hp < targetCell.maxHp || targetCell.erosion > 0.05) {
        const missingRatio = Math.max(
          targetCell.maxHp > 0 ? (targetCell.maxHp - targetCell.hp) / targetCell.maxHp : 0,
          targetCell.erosion * 0.5,
        );
        const unitCost = getEffectiveCost(BUILD_CATALOG[targetCell.kind].cost, this.tools.bucket);
        const repairCost = isFree ? 0 : Math.max(4, Math.round(unitCost * 0.45 * missingRatio));
        if (this.coins >= repairCost) {
          this.coins -= repairCost;
          targetCell.hp = targetCell.maxHp;
          targetCell.wetness = 0;
          targetCell.wetHeight = 0;
          targetCell.waterStain = 0;
          targetCell.erosion = 0;
          targetCell.tiltAngle = 0;
          targetCell.tiltVel = 0;
          targetCell.fallProgress = 0;
          targetCell.hitShake = 0;
          targetCell.wavePushX = 0;
          targetCell.wavePushZ = 0;
          targetCell.wavePushVx = 0;
          targetCell.wavePushVz = 0;
          this.spawnBurst(targetCell.x, ty + 0.7, targetCell.z, 0x4ade80, 6);
          this.audio.playUpgrade();
          this.persistAutoSave();
          this.emitHud();
        }
      }
      return;
    }

    const cost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
    if (!isFree && this.coins < cost) {
      return;
    }

    this.pushUndoState();
    this.coins -= cost;
    const maxHp = getMaxHpForKind(buildKind, this.tools.shovel, 1);
    targetCell.kind = buildKind;
    targetCell.hp = maxHp;
    targetCell.maxHp = maxHp;
    targetCell.stackLevel = 1;
    targetCell.wetness = 0;
    targetCell.wetHeight = 0;
    targetCell.waterStain = 0;
    targetCell.erosion = 0;
    targetCell.collapsed = false;
    targetCell.tiltAngle = 0;
    targetCell.tiltVel = 0;
    targetCell.fallProgress = 0;
    targetCell.hitShake = 0;
    targetCell.collapseStyle = pickRandomCollapseStyle(buildKind);
    targetCell.collapseDirX = (Math.random() - 0.5) * 1.4;
    targetCell.collapseSeed = Math.random() * 100;
    targetCell.wavePushX = 0;
    targetCell.wavePushZ = 0;
    targetCell.wavePushVx = 0;
    targetCell.wavePushVz = 0;
    targetCell.moundRise = 1;
    this.refreshCellsVisual(this.getNeighborIds(targetCell));
    if (isSandCastleKind(buildKind)) {
      this.spawnBucketMoldAnimation(targetCell.x, ty, targetCell.z, buildKind, targetCell.id);
    } else {
      this.audio.playPropPlace(this.propSoundMaterial(buildKind));
    }
    this.spawnBurst(targetCell.x, ty + 0.45, targetCell.z, 0xe8e0d0, 9);
    this.persistAutoSave();
    this.emitHud();
  }

  private damageCell(cell: GridCellState, dmg: number): void {
    if (this.mode === 'sandbox' || cell.kind === 'empty' || cell.collapsed) return;
    cell.hp -= dmg;
    cell.hitShake = 0.85;
    const y = this.effectiveGroundY(cell.x, cell.z);
    if (cell.maxHp > 0) {
      const hpRatio = Math.max(0, cell.hp / cell.maxHp);
      cell.erosion = Math.max(cell.erosion, (1 - hpRatio) * 0.9);
    }
    if (cell.hp <= 0) {
      cell.hp = 0;
      cell.erosion = 1;
      cell.collapsed = true;
      cell.moundRise = 0.65;
      cell.fallProgress = 0;
      this.spawnSandClumps(cell.x, y + 0.4, cell.z, 6, 2.8);
      this.spawnBurst(cell.x, y + 0.5, cell.z, SAND_PALETTES[this.sandPalette].particleHex, 12);
      this.audio.playSandCollapse(cell.collapseStyle === 'topple');
      this.refreshCellsVisual(this.getNeighborIds(cell));
      this.supportCheckDirty = true;
      this.persistAutoSave();
      this.emitHud();
    }
  }

  private getDecorBonusTotal(): number {
    let total = 0;
    for (const c of this.grid) {
      if (c.kind !== 'empty' && !c.collapsed) {
        total += BUILD_CATALOG[c.kind].coinBonusPerWave || 0;
      }
    }
    return total;
  }

  // --- Events ---
  private updateMouse(e: PointerEvent): void {
    if (!this.cachedCanvasRect) {
      this.cachedCanvasRect = this.renderer.domElement.getBoundingClientRect();
    }
    const rect = this.cachedCanvasRect;
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    _mouse.x = ((e.clientX - rect.left) / w) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / h) * 2 + 1;
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    this.boundResize = () => {
      if (this.disposed) return;
      this.cachedCanvasRect = null;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.syncComposerSize(w, h);
    };
    this.boundScroll = () => {
      this.cachedCanvasRect = null;
    };
    this.boundBlur = () => {
      this.keysDown.clear();
      this.explorerTouchMove.x = 0;
      this.explorerTouchMove.z = 0;
      this.vehicleTouchInput.throttle = 0;
      this.vehicleTouchInput.steer = 0;
      if (this.explorerLookDragging) {
        this.explorerLookDragging = false;
        this.controls.enabled = this.explorer.cameraView === 'orbit';
      }
    };
    this.boundVisibilityChange = () => {
      if (document.hidden) {
        this.boundBlur();
        this.flushAutoSaveNow();
      }
    };
    this.boundPageHide = () => {
      this.flushAutoSaveNow();
    };

    this.boundPointerDown = (e: PointerEvent) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      if (this.explorer.active && this.explorer.cameraView !== 'orbit' && e.button === 0 && !this.isDraggingObject) {
        if (this.isDesktopPointer() && !this.pointerLocked) {
          this.requestExplorerPointerLock();
        }
        this.explorerLookDragging = true;
        this.explorerLastPtr = { x: e.clientX, y: e.clientY };
        this.controls.enabled = false;
        return;
      }
      if (e.button !== 0 || this.phase === 'idle' || this.phase === 'gameover') return;
      if (this.activeVoxelTool !== 'none') {
        const detailHit = this.raycastVoxelTargetDetailed(e);
        if (!detailHit) return;
        this.audio.unlock();
        if (this.activeVoxelTool === 'draw_wall') {
          this.ensureDraftWallGhost();
          this.draftWallPhase = 'drawing';
          this.draftWallRawPoints = [{ x: detailHit.point.x, z: detailHit.point.z }];
          this.draftWallSpline = [];
          this.controls.enabled = false;
          this.draftWallGhost?.updateLineOnly([
            { pos: { x: detailHit.point.x, y: this.getTerrainGroundY(detailHit.point.x, detailHit.point.z), z: detailHit.point.z }, angle: 0, arcLen: 0 },
          ]);
          this.emitHud();
          return;
        }
        // Defer pushing Undo until voxels actually change (no wasted Undo slots on empty clicks!)
        this.pendingVoxelUndo = this.captureHistoryState();
        if (
          this.activeVoxelTool === 'scoop' ||
          this.activeVoxelTool === 'deposit' ||
          this.activeVoxelTool === 'sprayer' ||
          this.activeVoxelTool === 'rake'
        ) {
          this.isVoxelDragging = true;
          this.voxelDragAccum = 0;
          this.controls.enabled = false;
        }
        this.applyVoxelToolAtPointer(detailHit.point, detailHit.fineCastleId, detailHit.fineCastleKind);
        return;
      }
      // 1. Check 3D Gizmo handles first (only in Inspect/Move mode when Voxel 3D tool is inactive)
      if (
        this.buildingGizmo &&
        this.selectedObjRef &&
        this.activeVoxelTool === 'none' &&
        (this.selectedTool === 'inspect' || this.selectedTool === 'move')
      ) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        const gPart = this.buildingGizmo.pick(this.raycaster);
        if (gPart) {
          const sel = this.getSelectedObjectSnapshot();
          if (sel) {
            this.audio.unlock();
            // Defer pushing Undo until actual drag movement occurs (prevents wasted slots on taps)
            this.pendingGizmoUndo = this.captureHistoryState();
            this.activeGizmoPart = gPart;
            this.buildingGizmo.setActivePart(gPart);
            this.controls.enabled = false;
            this.gizmoDragStartPos.set(sel.x, sel.y, sel.z);
            this.gizmoDragStartRotY = (sel.rotYDeg * Math.PI) / 180;
            this.gizmoDragPreviewOffset.set(0, 0, 0);
            this.gizmoDragPreviewRotDelta = 0;
            this.gizmoExpandPreviewPoints = null;
            this.gizmoExpandSnapTargetId = null;
            if (sel.source === 'node') {
              const ent = this.fineCastleStamps.get(sel.id);
              this.gizmoDragStartLength = ent?.stamp.recipe.lengthScale ?? 1;
            }
            if (gPart === 'move_y') {
              const camDir = new THREE.Vector3();
              this.camera.getWorldDirection(camDir);
              camDir.y = 0;
              if (camDir.lengthSq() < 1e-4) camDir.set(0, 0, 1);
              camDir.normalize();
              this.dragPlane.setFromNormalAndCoplanarPoint(camDir, this.gizmoDragStartPos);
            } else {
              this.dragPlane.set(new THREE.Vector3(0, 1, 0), -sel.y);
            }
            if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
              this.gizmoDragStartHit.copy(_rayHit);
              this.gizmoDragStartAngle = Math.atan2(_rayHit.x - sel.x, _rayHit.z - sel.z);
            } else {
              this.gizmoDragStartHit.copy(this.gizmoDragStartPos);
              this.gizmoDragStartAngle = 0;
            }
            this.audio.playBucketLift();
            return;
          }
        }
      }
      if (this.selectedTool === 'move') {
        const picked = this.pickExistingObjectAt(e);
        if (picked) {
          this.audio.unlock();
          this.pushUndoState();
          this.selectedObjRef = { source: picked.source, id: picked.id };
          this.isDraggingObject = true;
          this.controls.enabled = false;
          const gy = this.effectiveGroundY(picked.x, picked.z);
          this.dragLiftY = picked.source === 'node' ? picked.y : Math.max(picked.y, gy + 1.35);
          this.dragPlane.set(new THREE.Vector3(0, 1, 0), -this.dragLiftY);
          this.gizmoDragStartPos.set(picked.x, picked.y, picked.z);
          this.gizmoDragPreviewOffset.set(0, 0, 0);
          this.updateMouse(e);
          this.raycaster.setFromCamera(_mouse, this.camera);
          if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
            this.dragOffsetX = picked.x - _rayHit.x;
            this.dragOffsetZ = picked.z - _rayHit.z;
          } else {
            this.dragOffsetX = 0;
            this.dragOffsetZ = 0;
          }
          if (picked.source === 'free') {
            const fp = this.freeProps.find((p) => p.id === picked.id);
            if (fp) {
              fp.y = this.dragLiftY;
              fp.vy = 0;
              fp.suspended = true;
              fp.isAirborne = false;
              fp.burial = Math.max(0, fp.burial - 0.5);
            }
          } else if (picked.source === 'world') {
            const obs = this.worldObstacles.find((o) => o.id === picked.id);
            if (obs) {
              obs.offsetY = this.dragLiftY - gy;
              obs.vy = 0;
              obs.suspended = true;
              obs.isAirborne = false;
            }
          } else if (picked.source === 'node') {
            // Smooth 60 FPS mesh drag offset; exact SDF re-rasterizes on pointerup
            this.gizmoDragPreviewOffset.set(0, 0, 0);
          } else {
            const cell = this.gridById.get(picked.id);
            if (cell) {
              cell.offsetY = this.dragLiftY - gy;
              cell.vy = 0;
              cell.suspended = true;
              cell.isAirborne = false;
              cell.burial = Math.max(0, (cell.burial ?? 0) - 0.5);
            }
          }
          this.audio.playBucketLift();
          this.emitHud();
          return;
        }
      }
      if (this.isSculptTool(this.selectedTool)) {
        const hit = this.raycastBeach(e);
        if (!hit) return;
        this.flattenTargetY = hit.y;
        this.pushUndoState();
        this.isSculptDragging = true;
        this.controls.enabled = false;
        this.applySculptAtPointer(e);
        return;
      }
      if (
        this.buildBrushMode !== 'click' &&
        this.selectedTool !== 'inspect' &&
        this.selectedTool !== 'move' &&
        this.selectedTool !== 'repair' &&
        this.selectedTool !== 'remove'
      ) {
        const hit = this.raycastBeach(e);
        if (!hit) return;
        this.audio.unlock();
        this.isBuildDragging = true;
        this.buildStrokePushed = false;
        this.lastDrawPos = null;
        this.lastDrawGrid = null;
        this.lastScatterPos = null;
        this.controls.enabled = false;
        this.applyBuildDragAtPointer(e, true);
        return;
      }
      // Direct pointer water drag: hold Shift + drag on open water (keeps normal inspect-mode orbit & object clicks unobstructed!)
      if (
        !this.explorer.active &&
        this.activeVoxelTool === 'none' &&
        this.fluidGrid &&
        e.shiftKey
      ) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        const waterY = this.metrics.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset;
        this.dragPlane.set(new THREE.Vector3(0, 1, 0), -waterY);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
          const m = this.metrics;
          if (Math.abs(_rayHit.x) <= m.halfW && _rayHit.z >= m.minZ && _rayHit.z <= m.maxZ) {
            const sample = this.fluidGrid.sampleInto(_rayHit.x, _rayHit.z, _fluidSample);
            if (sample.depth > 0.025) {
              this.audio.unlock();
              this.isWaterDragging = true;
              this.controls.enabled = false;
              this.lastWaterDragPt = new THREE.Vector2(_rayHit.x, _rayHit.z);
              this.fluidGrid.interactWithWater(_rayHit.x, _rayHit.z, 0, 0, 1.65, 0.36);
              this.spawnWaterRipple(_rayHit.x, _rayHit.z, 1.1);
              this.lastWaterDragRippleAt = performance.now();
              return;
            }
          }
        }
      }
    };

    this.boundWheel = (e: WheelEvent) => {
      if (!this.isDraggingObject && this.explorer.active && this.explorer.cameraView === 'third') {
        // Mouse wheel zooms the third-person follow camera
        e.preventDefault();
        const step = e.deltaY > 0 ? 1.12 : 1 / 1.12;
        this.explorerCamDist = THREE.MathUtils.clamp(this.explorerCamDist * step, 1.8, 9);
        return;
      }
      if (!this.isDraggingObject || !this.selectedObjRef) {
        // Proportional distance-scaled zoom for silky close-up inspection
        e.preventDefault();
        e.stopPropagation();
        this.focusAnimActive = false;
        this.idleOrbitActive = false;
        const offset = _rayHit.copy(this.camera.position).sub(this.controls.target);
        const curDist = offset.length();
        if (curDist > 1e-4) {
          const nextDist = computeProportionalZoomDistance(
            curDist,
            e.deltaY,
            this.controls.minDistance,
            this.controls.maxDistance,
          );
          offset.multiplyScalar(nextDist / curDist);
          this.camera.position.copy(this.controls.target).add(offset);
          this.controls.update();
        }
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY < 0 ? 0.45 : -0.45;
      this.dragLiftY = THREE.MathUtils.clamp(this.dragLiftY + delta, 0.0, 8.8);
      this.dragPlane.set(new THREE.Vector3(0, 1, 0), -this.dragLiftY);
      const ref = this.selectedObjRef;
      if (ref.source === 'free') {
        const fp = this.freeProps.find((p) => p.id === ref.id);
        if (fp) {
          fp.y = this.dragLiftY;
          fp.vy = 0;
        }
      } else if (ref.source === 'world') {
        const obs = this.worldObstacles.find((o) => o.id === ref.id);
        if (obs) {
          const gy = this.effectiveGroundY(obs.x, obs.z);
          obs.offsetY = THREE.MathUtils.clamp(this.dragLiftY - gy, -1.0, 8.5);
          obs.vy = 0;
        }
      } else if (ref.source === 'node') {
        const entry = this.fineCastleStamps.get(ref.id);
        if (entry) {
          this.gizmoDragPreviewOffset.y = this.dragLiftY - this.gizmoDragStartPos.y;
          entry.mesh.position.copy(this.gizmoDragPreviewOffset);
        }
      } else {
        const cell = this.gridById.get(ref.id);
        if (cell) {
          const gy = this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ);
          cell.offsetY = THREE.MathUtils.clamp(this.dragLiftY - gy, -1.0, 8.5);
          cell.vy = 0;
        }
      }
      this.emitHud();
    };

    this.boundPointerMove = (e: PointerEvent) => {
      if (this.explorerLookDragging && this.explorer.active && this.explorer.cameraView !== 'orbit') {
        const dx = e.clientX - this.explorerLastPtr.x;
        const dy = e.clientY - this.explorerLastPtr.y;
        this.explorerLastPtr = { x: e.clientX, y: e.clientY };
        this.addExplorerLookDelta(dx, dy);
        return;
      }
      // Live 3D Gizmo drag (Move X/Y/Z arrows, Rotate ring, [+] Expand / Smart-Link handle)
      if (this.activeGizmoPart && this.selectedObjRef) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        const ref = this.selectedObjRef;
        const part = this.activeGizmoPart;
        const m = this.metrics;

        const commitPendingGizmoUndo = () => {
          if (this.pendingGizmoUndo) {
            this.undoStack.push(this.pendingGizmoUndo);
            if (this.undoStack.length > 24) this.undoStack.shift();
            this.redoStack.length = 0;
            this.pendingGizmoUndo = null;
          }
        };

        if (part === 'rotate_y') {
          if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
            const ang = Math.atan2(_rayHit.x - this.gizmoDragStartPos.x, _rayHit.z - this.gizmoDragStartPos.z);
            let deltaAng = ang - this.gizmoDragStartAngle;
            // Normalize across ±π seam so dragging past behind the object never snaps 360°
            deltaAng = Math.atan2(Math.sin(deltaAng), Math.cos(deltaAng));
            const rawRotY = this.gizmoDragStartRotY + deltaAng;
            const nextRotY = e.shiftKey
              ? snapAngleRad(rawRotY, Math.PI / 12, true)
              : ref.source === 'node'
                ? applySnapToPositionAndRotation(0, 0, rawRotY, this.nodeEditSnapMode, 0.8, Math.PI / 4).rotY
                : rawRotY;
            const effectiveDelta = nextRotY - this.gizmoDragStartRotY;
            if (Math.abs(effectiveDelta) > 0.008) commitPendingGizmoUndo();
            if (ref.source === 'free') {
              const fp = this.freeProps.find((p) => p.id === ref.id);
              if (fp) {
                fp.rotY = nextRotY;
                fp.baseRotY = nextRotY;
              }
            } else if (ref.source === 'world') {
              const obs = this.worldObstacles.find((o) => o.id === ref.id);
              if (obs) obs.restRotY = nextRotY - (obs.baseRotY ?? 0);
            } else if (ref.source === 'node') {
              const entry = this.fineCastleStamps.get(ref.id);
              if (entry) {
                this.gizmoDragPreviewRotDelta = effectiveDelta;
                const r = entry.stamp.recipe;
                // Rotate live mesh smoothly around node pivot (r.wx, r.baseY, r.wz)
                const cosD = Math.cos(effectiveDelta);
                const sinD = Math.sin(effectiveDelta);
                entry.mesh.rotation.y = effectiveDelta;
                entry.mesh.position.set(
                  r.wx - (r.wx * cosD + r.wz * sinD),
                  0,
                  r.wz - (-r.wx * sinD + r.wz * cosD),
                );
              }
            } else {
              const cell = this.gridById.get(ref.id);
              if (cell) cell.permRotY = nextRotY;
            }
          }
          canvas.style.cursor = 'ew-resize';
          return;
        }

        if (part === 'move_x' || part === 'move_z' || part === 'move_y') {
          if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
            const worldDx = _rayHit.x - this.gizmoDragStartHit.x;
            const worldDz = _rayHit.z - this.gizmoDragStartHit.z;
            let dx = 0;
            let dz = 0;
            if (part === 'move_x' || part === 'move_z') {
              // Project pointer movement onto the rotated local gizmo axis shown on screen
              const localDelta = computeLocalAxisDelta(worldDx, worldDz, part, this.gizmoDragStartRotY);
              dx = localDelta.dx;
              dz = localDelta.dz;
            }
            const dy = part === 'move_y' ? _rayHit.y - this.gizmoDragStartHit.y : 0;
            if (dx * dx + dy * dy + dz * dz > 0.0004) commitPendingGizmoUndo();
            let rawNx = THREE.MathUtils.clamp(this.gizmoDragStartPos.x + dx, -m.halfW + 0.35, m.halfW - 0.35);
            let rawNz = THREE.MathUtils.clamp(this.gizmoDragStartPos.z + dz, m.minZ + 0.35, m.maxZ - 0.35);
            if (ref.source === 'node' && (part === 'move_x' || part === 'move_z')) {
              const snapped = applySnapToPositionAndRotation(rawNx, rawNz, this.gizmoDragStartRotY, this.nodeEditSnapMode, 0.8, Math.PI / 4);
              rawNx = THREE.MathUtils.clamp(snapped.x, -m.halfW + 0.35, m.halfW - 0.35);
              rawNz = THREE.MathUtils.clamp(snapped.z, m.minZ + 0.35, m.maxZ - 0.35);
            }
            const nx = rawNx;
            const ny = THREE.MathUtils.clamp(this.gizmoDragStartPos.y + dy, m.floorY + 0.3, 8.8);
            const nz = rawNz;
            if (ref.source === 'free') {
              const fp = this.freeProps.find((p) => p.id === ref.id);
              if (fp) {
                fp.x = nx;
                fp.y = ny;
                fp.z = nz;
                fp.homeX = nx;
                fp.homeZ = nz;
                fp.vy = 0;
                if (part === 'move_y') {
                  const gy = this.effectiveGroundY(nx, nz);
                  fp.suspended = ny > gy + 0.08;
                }
              }
            } else if (ref.source === 'world') {
              const obs = this.worldObstacles.find((o) => o.id === ref.id);
              if (obs) {
                obs.x = nx;
                obs.z = nz;
                obs.homeX = nx;
                obs.homeZ = nz;
                obs.driftX = 0;
                obs.driftZ = 0;
                const gy = this.effectiveGroundY(nx, nz);
                obs.offsetY = part === 'move_y' ? ny - gy : (obs.offsetY ?? 0);
                obs.vy = 0;
                if (part === 'move_y') {
                  obs.suspended = ny > gy + 0.08;
                }
                this.fluidObstacleDirty = true;
              }
            } else if (ref.source === 'node') {
              const entry = this.fineCastleStamps.get(ref.id);
              if (entry) {
                const r = entry.stamp.recipe;
                const oldGroundY = this.getTerrainGroundY(r.wx, r.wz);
                const wasGrounded = Math.abs(r.baseY - oldGroundY) < 0.25;
                const targetY =
                  part === 'move_y'
                    ? ny
                    : wasGrounded
                      ? this.getTerrainGroundY(nx, nz)
                      : this.gizmoDragStartPos.y;
                this.gizmoDragPreviewOffset.set(
                  nx - this.gizmoDragStartPos.x,
                  targetY - this.gizmoDragStartPos.y,
                  nz - this.gizmoDragStartPos.z,
                );
                entry.mesh.position.copy(this.gizmoDragPreviewOffset);
              }
            } else {
              const cell = this.gridById.get(ref.id);
              if (cell) {
                cell.permPushX = nx - cell.x;
                cell.permPushZ = nz - cell.z;
                const gy = this.effectiveGroundY(nx, nz);
                if (part === 'move_y') {
                  cell.offsetY = ny - gy;
                  cell.suspended = ny > gy + 0.08;
                }
                cell.vy = 0;
              }
            }
          }
          canvas.style.cursor = part === 'move_y' ? 'ns-resize' : 'move';
          return;
        }

        if (part === 'expand' && ref.source === 'node' && this.buildingGizmo) {
          const entry = this.fineCastleStamps.get(ref.id);
          if (entry && this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
            const r = entry.stamp.recipe;
            const tx = THREE.MathUtils.clamp(_rayHit.x, -m.halfW + 0.45, m.halfW - 0.45);
            const tz = THREE.MathUtils.clamp(_rayHit.z, m.minZ + 0.45, m.maxZ - 0.45);
            if (r.kind === 'wall') {
              // Live wall length stretch preview along wall's local X axis
              const dx = tx - r.wx;
              const dz = tz - r.wz;
              const proj = Math.abs(dx * Math.cos(r.rotY) + dz * Math.sin(r.rotY));
              const halfLen = Math.max(0.9, proj);
              const dirX = Math.cos(r.rotY) * halfLen;
              const dirZ = Math.sin(r.rotY) * halfLen;
              const pts = generateSmartLinkPath(
                { position: { x: r.wx - dirX, y: r.baseY, z: r.wz - dirZ }, linkType: 'straight' },
                { position: { x: r.wx + dirX, y: r.baseY, z: r.wz + dirZ }, linkType: 'straight' },
                (x, z) => this.getTerrainGroundY(x, z),
                8,
              );
              this.gizmoExpandPreviewPoints = pts;
              this.gizmoExpandSnapTargetId = null;
              this.buildingGizmo.showLinkPreview(pts, 1.38 * r.scale * (r.heightScale ?? 1), null);
            } else {
              // Check magnetic snap against nearby linkable nodes!
              const exclude = new Set<string>([ref.id]);
              const snapCand = this.findNearestLinkCandidate(ref.id, tx, tz, 2.55, 0.0, exclude);
              const endX = snapCand ? snapCand.wx : tx;
              const endZ = snapCand ? snapCand.wz : tz;
              const endY = this.getTerrainGroundY(endX, endZ);
              const startY = this.getTerrainGroundY(r.wx, r.wz);
              const linkType: SmartLinkType = r.linkType ?? 'curve';
              const pts = generateSmartLinkPath(
                { position: { x: r.wx, y: startY, z: r.wz }, linkType, linkBend: r.linkBend },
                { position: { x: endX, y: endY, z: endZ }, linkType, linkBend: r.linkBend },
                (x, z) => this.getTerrainGroundY(x, z),
                14,
              );
              this.gizmoExpandPreviewPoints = pts;
              this.gizmoExpandSnapTargetId = snapCand ? snapCand.id : null;
              this.buildingGizmo.showLinkPreview(
                pts,
                1.32 * r.scale,
                snapCand
                  ? {
                      x: snapCand.wx,
                      y: this.getTerrainGroundY(snapCand.wx, snapCand.wz),
                      z: snapCand.wz,
                      radius: getNodeRadius(snapCand.kind, snapCand.scale),
                    }
                  : null,
              );
            }
          }
          canvas.style.cursor = this.gizmoExpandSnapTargetId ? 'pointer' : 'crosshair';
          return;
        }
      }
      if (this.isDraggingObject && this.selectedObjRef) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        this.dragPlane.set(new THREE.Vector3(0, 1, 0), -this.dragLiftY);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
          const m = this.metrics;
          const nx = THREE.MathUtils.clamp(_rayHit.x + this.dragOffsetX, -m.halfW + 0.35, m.halfW - 0.35);
          const nz = THREE.MathUtils.clamp(_rayHit.z + this.dragOffsetZ, m.minZ + 0.35, m.maxZ - 0.35);
          const ref = this.selectedObjRef;
          if (ref.source === 'free') {
            const fp = this.freeProps.find((p) => p.id === ref.id);
            if (fp) {
              fp.x = nx;
              fp.z = nz;
              fp.homeX = nx;
              fp.homeZ = nz;
              fp.y = this.dragLiftY;
              fp.vx = 0;
              fp.vz = 0;
              fp.vy = 0;
            }
          } else if (ref.source === 'world') {
            const obs = this.worldObstacles.find((o) => o.id === ref.id);
            if (obs) {
              obs.x = nx;
              obs.z = nz;
              obs.homeX = nx;
              obs.homeZ = nz;
              obs.driftX = 0;
              obs.driftZ = 0;
              obs.vx = 0;
              obs.vz = 0;
              const gy = this.effectiveGroundY(nx, nz);
              obs.offsetY = THREE.MathUtils.clamp(this.dragLiftY - gy, -1.0, 8.5);
              obs.vy = 0;
              this.fluidObstacleDirty = true;
            }
          } else if (ref.source === 'node') {
            const entry = this.fineCastleStamps.get(ref.id);
            if (entry) {
              this.gizmoDragPreviewOffset.set(
                nx - this.gizmoDragStartPos.x,
                this.dragLiftY - this.gizmoDragStartPos.y,
                nz - this.gizmoDragStartPos.z,
              );
              entry.mesh.position.copy(this.gizmoDragPreviewOffset);
            }
          } else {
            const cell = this.gridById.get(ref.id);
            if (cell) {
              cell.permPushX = nx - cell.x;
              cell.permPushZ = nz - cell.z;
              const gy = this.effectiveGroundY(nx, nz);
              cell.offsetY = THREE.MathUtils.clamp(this.dragLiftY - gy, -1.0, 8.5);
              cell.vy = 0;
            }
          }
          canvas.style.cursor = 'grabbing';
        }
        return;
      }
      // Subtle hover glow over active 3D Gizmo handles (only in Inspect/Move mode)
      if (
        this.buildingGizmo &&
        this.selectedObjRef &&
        this.activeVoxelTool === 'none' &&
        (this.selectedTool === 'inspect' || this.selectedTool === 'move')
      ) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        const hPart = this.buildingGizmo.pick(this.raycaster);
        this.buildingGizmo.setHoverPart(hPart);
        if (hPart) {
          canvas.style.cursor =
            hPart === 'rotate_y' ? 'ew-resize' : hPart === 'move_y' ? 'ns-resize' : hPart === 'expand' ? 'crosshair' : 'move';
          return;
        }
      }
      if (this.draftWallPhase === 'drawing' && this.activeVoxelTool === 'draw_wall') {
        const detailHit = this.raycastVoxelTargetDetailed(e);
        if (detailHit) {
          const last = this.draftWallRawPoints[this.draftWallRawPoints.length - 1];
          if (!last || Math.hypot(detailHit.point.x - last.x, detailHit.point.z - last.z) >= 0.14) {
            this.draftWallRawPoints.push({ x: detailHit.point.x, z: detailHit.point.z });
            this.draftWallSpline = buildDraftWallPath(
              this.draftWallRawPoints,
              this.draftWallStyle,
              (x, z) => this.getTerrainGroundY(x, z),
            );
            this.ensureDraftWallGhost().updateLineOnly(this.draftWallSpline);
          }
        }
        return;
      }
      if (
        this.isVoxelDragging &&
        (this.activeVoxelTool === 'scoop' ||
          this.activeVoxelTool === 'deposit' ||
          this.activeVoxelTool === 'sprayer' ||
          this.activeVoxelTool === 'rake')
      ) {
        const hit = this.raycastVoxelTarget(e);
        if (hit) {
          this.voxelDragAccum += 1;
          if (this.voxelDragAccum % 2 === 1) {
            this.applyVoxelToolAtPointer(hit);
          }
          if (this.voxelPreviewMesh) {
            this.voxelPreviewMesh.visible = true;
            this.voxelPreviewMesh.position.copy(hit);
            const vTool = this.activeVoxelTool;
            this.voxelPreviewMesh.scale.setScalar(
              vTool === 'scoop' ? 0.62 : vTool === 'sprayer' ? 0.95 : vTool === 'rake' ? 0.92 : 0.56,
            );
            (this.voxelPreviewMesh.material as THREE.MeshBasicMaterial).color.setHex(
              vTool === 'scoop' ? 0xd94836 : vTool === 'sprayer' ? 0x38bdf8 : vTool === 'rake' ? 0xd97706 : 0x1b82d1,
            );
          }
        }
        return;
      }
      if (this.isSculptDragging && this.isSculptTool(this.selectedTool)) {
        this.applySculptAtPointer(e);
        return;
      }
      if (this.isBuildDragging && this.buildBrushMode !== 'click') {
        this.applyBuildDragAtPointer(e, false);
        return;
      }
      if (this.isWaterDragging && this.fluidGrid) {
        this.updateMouse(e);
        this.raycaster.setFromCamera(_mouse, this.camera);
        const waterY = this.metrics.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset;
        this.dragPlane.set(new THREE.Vector3(0, 1, 0), -waterY);
        if (this.raycaster.ray.intersectPlane(this.dragPlane, _rayHit)) {
          const m = this.metrics;
          const px = THREE.MathUtils.clamp(_rayHit.x, -m.halfW + 0.1, m.halfW - 0.1);
          const pz = THREE.MathUtils.clamp(_rayHit.z, m.minZ + 0.1, m.maxZ - 0.1);
          const dx = this.lastWaterDragPt ? px - this.lastWaterDragPt.x : 0;
          const dz = this.lastWaterDragPt ? pz - this.lastWaterDragPt.y : 0;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.04) {
            this.fluidGrid.interactWithWater(px, pz, dx, dz, 1.65, Math.min(0.95, 0.25 + dist * 0.55));
            this.lastWaterDragPt = this.lastWaterDragPt
              ? this.lastWaterDragPt.set(px, pz)
              : new THREE.Vector2(px, pz);
            const nowR = performance.now();
            if (nowR - this.lastWaterDragRippleAt > 120) {
              this.lastWaterDragRippleAt = nowR;
              this.spawnWaterRipple(px, pz, Math.min(1.6, 0.85 + dist * 0.4));
            }
          }
        }
        return;
      }
      const now = performance.now();
      if (now - this.lastHoverAt < 45) return;
      this.lastHoverAt = now;
      if (this.phase === 'idle' || this.phase === 'gameover') {
        this.previewGroup.visible = false;
        if (this.shovelMesh) this.shovelMesh.visible = false;
        return;
      }
      this.updateMouse(e);
      this.raycaster.setFromCamera(_mouse, this.camera);

      // Hover preview for Voxel 3D sculpting tools (hits both beach AND existing voxel sand surfaces!)
      if (this.activeVoxelTool !== 'none') {
        if (this.shovelMesh) this.shovelMesh.visible = false;
        this.previewGroup.visible = false;
        const hit = this.raycastVoxelTarget(e);
        if (this.voxelPreviewMesh) this.voxelPreviewMesh.visible = false;
        if (this.voxelBoxPreviewMesh) this.voxelBoxPreviewMesh.visible = false;
        if (this.voxelCylPreviewMesh) this.voxelCylPreviewMesh.visible = false;
        if (this.voxelConePreviewMesh) this.voxelConePreviewMesh.visible = false;
        this.hideGhostPreview();
        if (hit) {
          const tool = this.activeVoxelTool;
          const baseY = this.effectiveGroundY(hit.x, hit.z);
          const rotRad = (this.placeRotation * Math.PI) / 180;
          const valid =
            tool === 'scoop' || tool === 'deposit' || tool === 'sprayer' || tool === 'rake' || tool === 'draw_wall'
              ? true
              : baseY > this.metrics.waterLevel + this.seaLevelOffset - 0.12;
          if (
            tool === 'wall' ||
            tool === 'arch' ||
            tool === 'square_tower' ||
            tool === 'tower' ||
            tool === 'bucket' ||
            tool === 'pyramid' ||
            tool === 'cone_spire' ||
            tool === 'dome'
          ) {
            this.updateGhostPreview(tool, hit.x, baseY, hit.z, rotRad, this.placeScale, valid);
          } else if (this.voxelPreviewMesh) {
            this.voxelPreviewMesh.visible = true;
            this.voxelPreviewMesh.position.copy(hit);
            this.voxelPreviewMesh.scale.setScalar(
              tool === 'scoop' ? 0.62 : tool === 'sprayer' ? 0.95 : tool === 'rake' ? 0.92 : 0.56,
            );
            (this.voxelPreviewMesh.material as THREE.MeshBasicMaterial).color.setHex(
              tool === 'scoop' ? 0xd94836 : tool === 'sprayer' ? 0x38bdf8 : tool === 'rake' ? 0xd97706 : 0x1b82d1,
            );
          }
          canvas.style.cursor = valid ? 'crosshair' : 'not-allowed';
        } else {
          canvas.style.cursor = 'default';
        }
        return;
      }

      // Hover feedback in Move / Pick Up tool
      if (this.selectedTool === 'move') {
        if (this.shovelMesh) this.shovelMesh.visible = false;
        const hovered = this.pickExistingObjectAt(e);
        if (hovered) {
          this.previewGroup.visible = true;
          this.previewGroup.position.set(hovered.x, hovered.y + 0.09, hovered.z);
          this.previewRing.scale.setScalar(1.05);
          this.previewArrow.visible = false;
          (this.previewRing.material as THREE.MeshBasicMaterial).color.setHex(0x38bdf8);
          canvas.style.cursor = 'grab';
        } else {
          this.previewGroup.visible = false;
          canvas.style.cursor = 'default';
        }
        return;
      }

      // Show animated 3D Shovel tool cursor during dig/raise/flatten/smooth terrain sculpting!
      if (this.isSculptTool(this.selectedTool)) {
        const terrainHit = this.raycastBeach(e);
        if (terrainHit) {
          if (!this.shovelMesh) {
            this.shovelMesh = createShovelToolMesh(this.mats);
            this.scene.add(this.shovelMesh);
          }
          this.shovelMesh.visible = true;
          this.shovelMesh.position.set(terrainHit.x, terrainHit.y + 0.08, terrainHit.z);
          this.previewGroup.visible = true;
          this.previewGroup.position.set(terrainHit.x, terrainHit.y + 0.09, terrainHit.z);
          this.previewGroup.rotation.y = 0;
          this.previewArrow.visible = false;
          this.previewRing.scale.setScalar(this.brushRadius * 0.92);
          const ringColor =
            this.selectedTool === 'dig'
              ? 0x38bdf8
              : this.selectedTool === 'raise'
                ? 0xf59e0b
                : this.selectedTool === 'flatten'
                  ? 0x10b981
                  : 0xa78bfa;
          (this.previewRing.material as THREE.MeshBasicMaterial).color.setHex(ringColor);
          canvas.style.cursor = 'crosshair';
        } else {
          if (this.shovelMesh) this.shovelMesh.visible = false;
          this.previewGroup.visible = false;
        }
        return;
      } else {
        if (this.shovelMesh) this.shovelMesh.visible = false;
        this.previewRing.scale.setScalar(1.0);
        this.previewGroup.rotation.y = 0;
        this.previewArrow.visible = false;
      }

      // Free placement & free removal preview anywhere on sand or ocean!
      if (
        this.placementMode === 'free' &&
        this.selectedTool !== 'repair' &&
        this.selectedTool !== 'inspect'
      ) {
        const hit = this.raycastBeach(e);
        if (hit) {
          if (this.selectedTool === 'remove') {
            const picked = this.pickExistingObjectAt(e);
            if (picked && (picked.source === 'free' || picked.source === 'world' || picked.source === 'node')) {
              const ny = Math.max(this.effectiveGroundY(picked.x, picked.z), this.waterHeightAt(picked.x, picked.z, this.elapsed));
              const obs = picked.source === 'world' ? this.worldObstacles.find((o) => o.id === picked.id) : null;
              const fp = picked.source === 'free' ? this.freeProps.find((p) => p.id === picked.id) : null;
              const nd = picked.source === 'node' ? this.fineCastleStamps.get(picked.id) : null;
              const ringScale = nd
                ? Math.max(0.85, getNodeRadius(nd.stamp.recipe.kind, nd.stamp.recipe.scale))
                : obs
                  ? Math.max(0.85, obs.radius * 0.62 * (obs.userScale ?? 1))
                  : 0.95 * (fp?.scale ?? 1);
              this.previewGroup.position.set(picked.x, ny + 0.1, picked.z);
              this.previewRing.scale.setScalar(ringScale);
              this.previewArrow.visible = false;
              this.previewGroup.visible = true;
              (this.previewRing.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
              canvas.style.cursor = 'pointer';
              return;
            }
            const near = this.freeProps.find((p) => Math.hypot(p.x - hit.x, p.z - hit.z) < 1.35);
            if (near) {
              const ny = Math.max(this.effectiveGroundY(near.x, near.z), this.waterHeightAt(near.x, near.z, this.elapsed));
              this.previewGroup.position.set(near.x, ny + 0.1, near.z);
              this.previewRing.scale.setScalar(0.95 * near.scale);
              this.previewArrow.visible = false;
              this.previewGroup.visible = true;
              (this.previewRing.material as THREE.MeshBasicMaterial).color.setHex(0xef4444);
              canvas.style.cursor = 'pointer';
              return;
            }
          } else {
            const check = this.canPlaceAt(this.selectedTool, hit.x, hit.z);
            let rotRad = (this.placeRotation * Math.PI) / 180;
            if (this.isVoxelCastleKind(this.selectedTool as BuildableKind)) {
              let gx = hit.x;
              let gz = hit.z;
              let baseY = this.effectiveGroundY(gx, gz);
              if (this.voxelSand?.hasAnyEdits() && Math.abs(rotRad) < 0.01) {
                const hoverHit = this.raycastVoxelTargetDetailed(e);
                if (hoverHit && hoverHit.fineCastleId) {
                  const placement = resolveSmartPlacement(
                    { x: hoverHit.point.x, y: hoverHit.point.y, z: hoverHit.point.z },
                    {
                      type: fineKindToHitObjectType(hoverHit.fineCastleKind),
                      id: hoverHit.fineCastleId,
                    },
                    fineKindToNodeShapeType(this.selectedTool as FineCastleKind),
                    (x, z) => this.getTerrainGroundY(x, z),
                  );
                  if (placement.mode === 'insert_in_wall' && placement.splitWallId) {
                    const wallEntry = this.fineCastleStamps.get(placement.splitWallId);
                    if (wallEntry) {
                      rotRad = this.computeWallInsertRotation(wallEntry.stamp.recipe, rotRad);
                      gx = placement.finalPos.x;
                      gz = placement.finalPos.z;
                      baseY = placement.finalPos.y;
                    }
                  }
                }
              }
              this.updateGhostPreview(this.selectedTool, gx, baseY, gz, rotRad, this.placeScale, check.ok);
            } else {
              this.hideGhostPreview();
            }
            const col = !check.ok ? 0xef4444 : check.surface === 'water' ? 0x06b6d4 : 0x22c55e;
            this.previewGroup.position.set(hit.x, Math.max(hit.y, this.waterHeightAt(hit.x, hit.z, this.elapsed)) + 0.08, hit.z);
            this.previewGroup.rotation.y = rotRad;
            this.previewRing.scale.setScalar(0.85 * this.placeScale);
            this.previewArrow.position.z = 0.88 * this.placeScale + 0.16;
            this.previewArrow.visible = true;
            this.previewGroup.visible = true;
            (this.previewRing.material as THREE.MeshBasicMaterial).color.setHex(col);
            (this.previewArrow.material as THREE.MeshBasicMaterial).color.setHex(col);
            canvas.style.cursor = check.ok ? 'pointer' : 'not-allowed';
            return;
          }
        }
      }
      this.hideGhostPreview();

      const collHits = this.raycaster.intersectObjects(
        this.collectibles.map((c) => c.mesh),
        true,
      );
      if (collHits.length > 0) {
        canvas.style.cursor = 'pointer';
        this.previewGroup.visible = false;
        return;
      }

      const crabHits = this.raycaster.intersectObjects(
        this.crabs.map((c) => c.visual.group),
        true,
      );
      if (crabHits.length > 0) {
        canvas.style.cursor = 'crosshair';
        this.previewGroup.visible = false;
        return;
      }

      const tileHits = this.raycaster.intersectObjects(Array.from(this.tileMeshes.values()), false);
      if (tileHits.length > 0) {
        const cellId = tileHits[0].object.userData.cellId as string;
        const cell = this.grid.find((c) => c.id === cellId);
        if (cell) {
          const y = this.effectiveGroundY(cell.x, cell.z);
          this.previewGroup.position.set(cell.x, Math.max(y, this.waterHeightAt(cell.x, cell.z, this.elapsed)) + 0.08, cell.z);
          this.previewGroup.visible = this.selectedTool !== 'inspect';
          const ringMat = this.previewRing.material as THREE.MeshBasicMaterial;
          if (this.selectedTool === 'remove') {
            ringMat.color.setHex(cell.kind !== 'empty' ? 0xef4444 : 0x94a3b8);
          } else if (this.selectedTool === 'repair') {
            const needsRepair =
              cell.kind !== 'empty' &&
              (cell.collapsed ||
                cell.fallProgress > 0 ||
                cell.hp < cell.maxHp ||
                cell.erosion > 0.02 ||
                cell.wetness > 0.05);
            ringMat.color.setHex(needsRepair ? 0x22c55e : 0x94a3b8);
          } else if (this.selectedTool !== 'inspect' && !this.isSculptTool(this.selectedTool)) {
            const spec = BUILD_CATALOG[this.selectedTool];
            const cost = this.mode === 'sandbox' ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
            const canStack = cell.kind === this.selectedTool && !!spec.stackable && cell.stackLevel < 3;
            const check = this.canPlaceAt(this.selectedTool, cell.x, cell.z);
            const canAfford = this.mode === 'sandbox' || this.coins >= cost;
            const valid = (cell.kind === 'empty' || canStack) && canAfford && check.ok;
            ringMat.color.setHex(!check.ok ? 0xef4444 : valid ? (check.surface === 'water' ? 0x06b6d4 : 0x22c55e) : 0xf59e0b);
            canvas.style.cursor = check.ok ? 'pointer' : 'not-allowed';
            return;
          }
          canvas.style.cursor = 'pointer';
          return;
        }
      }
      this.previewGroup.visible = false;
      canvas.style.cursor = 'grab';
    };

    this.boundPointerUp = (e: PointerEvent) => {
      if (this.explorerLookDragging) {
        this.explorerLookDragging = false;
        this.controls.enabled = this.explorer.cameraView === 'orbit';
        return;
      }
      if (this.isWaterDragging) {
        this.isWaterDragging = false;
        this.lastWaterDragPt = null;
        this.controls.enabled = true;
        return;
      }
      if (this.activeGizmoPart && this.selectedObjRef) {
        const part = this.activeGizmoPart;
        const ref = this.selectedObjRef;
        this.activeGizmoPart = null;
        this.controls.enabled = true;
        this.buildingGizmo?.setActivePart(null);
        this.buildingGizmo?.showLinkPreview(null);

        if (ref.source === 'node') {
          const entry = this.fineCastleStamps.get(ref.id);
          if (entry) {
            const r = entry.stamp.recipe;
            if (part === 'rotate_y' && Math.abs(this.gizmoDragPreviewRotDelta) > 0.01) {
              this.rebuildFineCastleNode(ref.id, { ...r, rotY: this.gizmoDragStartRotY + this.gizmoDragPreviewRotDelta });
            } else if (part === 'move_x' || part === 'move_y' || part === 'move_z') {
              const off = this.gizmoDragPreviewOffset;
              if (off.lengthSq() > 0.0004) {
                const nx = r.wx + off.x;
                const nz = r.wz + off.z;
                const oldGroundY = this.getTerrainGroundY(r.wx, r.wz);
                const wasGrounded = Math.abs(r.baseY - oldGroundY) < 0.25;
                const nextBaseY =
                  part === 'move_y'
                    ? r.baseY + off.y
                    : wasGrounded
                      ? this.getTerrainGroundY(nx, nz)
                      : r.baseY + off.y;
                this.rebuildFineCastleNode(ref.id, {
                  ...r,
                  wx: nx,
                  baseY: nextBaseY,
                  wz: nz,
                });
                this.refreshConnectedSmartWalls(ref.id);
              } else {
                entry.mesh.position.set(0, 0, 0);
              }
            } else if (part === 'expand' && this.gizmoExpandPreviewPoints && this.gizmoExpandPreviewPoints.length >= 2) {
              if (this.pendingGizmoUndo) {
                this.undoStack.push(this.pendingGizmoUndo);
                if (this.undoStack.length > 24) this.undoStack.shift();
                this.redoStack.length = 0;
                this.pendingGizmoUndo = null;
              }
              const pts = this.gizmoExpandPreviewPoints;
              const endPt = pts[pts.length - 1].pos;
              if (r.kind === 'wall') {
                const fullLen = pts[pts.length - 1].arcLen;
                const nextLenScale = THREE.MathUtils.clamp(fullLen / Math.max(1.2, 2.85 * r.scale), 0.65, 3.2);
                this.rebuildFineCastleNode(ref.id, { ...r, lengthScale: nextLenScale });
                this.showToast(`Panjang tembok: ${nextLenScale.toFixed(1)}×`);
              } else if (this.gizmoExpandSnapTargetId && this.fineCastleStamps.has(this.gizmoExpandSnapTargetId)) {
                const wallId = this.createSmartWallLink(ref.id, this.gizmoExpandSnapTargetId, r.linkType ?? 'curve', r.linkBend);
                if (wallId) {
                  this.selectedObjRef = { source: 'node', id: wallId };
                  this.audio.playPlace();
                  this.showToast('Tembok pintar tersambung mengikuti kontur pasir!');
                }
              } else {
                const dist = Math.hypot(endPt.x - r.wx, endPt.z - r.wz);
                if (dist >= 1.9) {
                  const newBaseY = this.getTerrainGroundY(endPt.x, endPt.z);
                  const newId = `fc-${this.fineCastleSeq++}`;
                  const tris = this.addFineCastleStamp('tower', endPt.x, newBaseY, endPt.z, 0, r.scale, 1, newId, undefined, true);
                  if (tris > 0) {
                    const wallId = this.createSmartWallLink(ref.id, newId, r.linkType ?? 'curve', r.linkBend);
                    this.selectedObjRef = { source: 'node', id: wallId ?? newId };
                    this.fluidObstacleDirty = true;
                    this.audio.playPlace();
                    this.showToast('Menara & tembok sambung otomatis dibuat!');
                  }
                }
              }
            }
          }
        }
        this.pendingGizmoUndo = null;
        this.gizmoDragPreviewOffset.set(0, 0, 0);
        this.gizmoDragPreviewRotDelta = 0;
        this.gizmoExpandPreviewPoints = null;
        this.gizmoExpandSnapTargetId = null;
        this.persistAutoSave();
        this.emitHud();
        return;
      }
      if (this.isDraggingObject && this.selectedObjRef) {
        const dragDist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
        const ref = this.selectedObjRef;
        this.isDraggingObject = false;
        this.controls.enabled = true;
        // Release object -> if dragged, drop from air with full gravity physics!
        if (dragDist > 6) {
          if (ref.source === 'free') {
            const fp = this.freeProps.find((p) => p.id === ref.id);
            if (fp) {
              fp.suspended = false;
              fp.isAirborne = true;
              fp.vy = -0.35;
            }
          } else if (ref.source === 'world') {
            const obs = this.worldObstacles.find((o) => o.id === ref.id);
            if (obs) {
              obs.suspended = false;
              obs.isAirborne = true;
              obs.vy = -0.35;
            }
          } else if (ref.source === 'node') {
            const entry = this.fineCastleStamps.get(ref.id);
            if (entry) {
              const r = entry.stamp.recipe;
              const nx = r.wx + this.gizmoDragPreviewOffset.x;
              const nz = r.wz + this.gizmoDragPreviewOffset.z;
              const gy = this.getTerrainGroundY(nx, nz);
              this.rebuildFineCastleNode(ref.id, { ...r, wx: nx, baseY: gy, wz: nz });
              this.refreshConnectedSmartWalls(ref.id);
            }
            this.gizmoDragPreviewOffset.set(0, 0, 0);
          } else {
            const cell = this.gridById.get(ref.id);
            if (cell) {
              cell.suspended = false;
              cell.isAirborne = true;
              cell.vy = -0.35;
            }
          }
        } else if (ref.source === 'node') {
          const entry = this.fineCastleStamps.get(ref.id);
          if (entry) entry.mesh.position.set(0, 0, 0);
          this.gizmoDragPreviewOffset.set(0, 0, 0);
        }
        this.persistAutoSave();
        this.emitHud();
        return;
      }
      if (this.draftWallPhase === 'drawing') {
        this.controls.enabled = true;
        this.draftWallSpline = buildDraftWallPath(
          this.draftWallRawPoints,
          this.draftWallStyle,
          (x, z) => this.getTerrainGroundY(x, z),
        );
        const totalArc = this.draftWallSpline.length > 0 ? this.draftWallSpline[this.draftWallSpline.length - 1].arcLen : 0;
        if (this.draftWallSpline.length >= 2 && totalArc >= 0.75) {
          this.draftWallPhase = 'adjusting';
          const clamped = clampWallDimensions(this.draftWallWidth, this.draftWallHeight);
          this.draftWallWidth = clamped.width;
          this.draftWallHeight = clamped.height;
          this.ensureDraftWallGhost().updateGhostVolume(
            this.draftWallSpline,
            this.draftWallWidth,
            this.draftWallHeight,
            this.draftWallStyle === 'crenellation',
          );
          this.showToast('Sesuaikan lebar, tinggi, atau gaya tembok lalu klik Pasang.');
          this.emitHud();
        } else {
          this.cancelDraftWall(true);
        }
        return;
      }
      if (this.isVoxelDragging) {
        this.isVoxelDragging = false;
        this.hasLastRake = false;
        this.pendingVoxelUndo = null;
        this.controls.enabled = true;
        this.rebuildDirtyVoxelChunks(24);
        this.persistAutoSave();
        this.emitHud();
        return;
      }
      if (this.isSculptDragging) {
        this.isSculptDragging = false;
        this.controls.enabled = true;
        this.updateBeachGeometryFromErosion();
        this.persistAutoSave();
        this.emitHud();
        return;
      }
      if (this.isBuildDragging) {
        this.isBuildDragging = false;
        this.buildStrokePushed = false;
        this.lastDrawPos = null;
        this.lastDrawGrid = null;
        this.lastScatterPos = null;
        this.controls.enabled = true;
        this.persistAutoSave();
        this.emitHud();
        return;
      }
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 7) return;
      if (this.phase === 'idle' || this.phase === 'gameover') return;
      // Never fire Kastil / grid / free placement while a Voxel 3D tool is active
      if (this.activeVoxelTool !== 'none') return;

      this.updateMouse(e);
      this.raycaster.setFromCamera(_mouse, this.camera);

      // Click-to-select any placed object in Move or Inspect mode
      if (this.selectedTool === 'move' || this.selectedTool === 'inspect') {
        const collHitsSel = this.raycaster.intersectObjects(
          this.collectibles.map((c) => c.mesh),
          true,
        );
        if (collHitsSel.length > 0) {
          const cid = collHitsSel[0].object.userData.collectibleId as number;
          const item = this.collectibles.find((c) => c.id === cid);
          if (item) {
            this.collectItem(item);
            return;
          }
        }
        const picked = this.pickExistingObjectAt(e);
        if (picked) {
          if (picked.source === 'cell') {
            const cell = this.gridById.get(picked.id);
            if (cell && cell.kind !== 'empty' && isControllableVehicleKind(cell.kind)) {
              this.promoteAndDriveVehicle({ source: 'cell', id: cell.id });
              return;
            }
            if (cell && cell.kind === 'sluice_gate') {
              if (this.sluiceOpenIds.has(cell.id)) {
                this.sluiceOpenIds.delete(cell.id);
                this.showToast('Pintu Air ditutup');
              } else {
                this.sluiceOpenIds.add(cell.id);
                this.showToast('Pintu Air dibuka');
              }
              this.syncFluidObstacles();
              this.audio.unlock();
              return;
            }
            if (cell && cell.kind === 'water_pump') {
              if (this.pumpOffIds.has(cell.id)) {
                this.pumpOffIds.delete(cell.id);
                this.showToast('Pompa Air menyala');
              } else {
                this.pumpOffIds.add(cell.id);
                this.showToast('Pompa Air mati');
              }
              this.audio.unlock();
              return;
            }
          } else {
            const fp = this.freeProps.find((p) => p.id === picked.id);
            if (fp && fp.kind === 'sluice_gate') {
              if (this.sluiceOpenIds.has(fp.id)) {
                this.sluiceOpenIds.delete(fp.id);
                this.showToast('Pintu Air ditutup');
              } else {
                this.sluiceOpenIds.add(fp.id);
                this.showToast('Pintu Air dibuka');
              }
              this.syncFluidObstacles();
              this.audio.unlock();
              return;
            }
            if (fp && fp.kind === 'water_pump') {
              if (this.pumpOffIds.has(fp.id)) {
                this.pumpOffIds.delete(fp.id);
                this.showToast('Pompa Air menyala');
              } else {
                this.pumpOffIds.add(fp.id);
                this.showToast('Pompa Air mati');
              }
              this.audio.unlock();
              return;
            }
          }
          this.sailboatSelected = false;
          this.selectedObjRef = { source: picked.source, id: picked.id };
          this.audio.unlock();
          this.emitHud();
          return;
        }
        if (this.sailboat && this.raycaster.intersectObject(this.sailboat, true).length > 0) {
          this.selectedObjRef = null;
          this.sailboatSelected = true;
          this.audio.unlock();
          this.emitHud();
          return;
        }
        if (this.selectedObjRef || this.sailboatSelected) {
          this.selectedObjRef = null;
          this.sailboatSelected = false;
          this.emitHud();
        }
        return;
      }

      // Handle manual FREE placement anywhere inside diorama!
      if (
        this.placementMode === 'free' &&
        !this.isSculptTool(this.selectedTool) &&
        this.selectedTool !== 'repair'
      ) {
        if (this.selectedTool === 'remove') {
          const picked = this.pickExistingObjectAt(e);
          if (picked && picked.source === 'node') {
            this.pushUndoState();
            if (this.removeFineCastleNode(picked.id, false)) {
              this.audio.playRemove();
              this.persistAutoSave();
              this.emitHud();
              return;
            }
          }
          if (picked && picked.source === 'world') {
            this.pushUndoState();
            if (this.removeWorldObstacle(picked.id, false)) {
              this.audio.playRemove();
              this.persistAutoSave();
              this.emitHud();
              return;
            }
          }
          if (this.sailboat && this.raycaster.intersectObject(this.sailboat, true).length > 0) {
            this.pushUndoState();
            if (this.removeDefaultSailboat(false)) {
              this.persistAutoSave();
              this.emitHud();
              return;
            }
          }
          if (picked && picked.source === 'free') {
            const idx = this.freeProps.findIndex((p) => p.id === picked.id);
            if (idx >= 0) {
              this.pushUndoState();
              const rem = this.freeProps.splice(idx, 1)[0];
              if (this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === rem.id) {
                this.selectedObjRef = null;
              }
              this.dioramaRoot.remove(rem.visual.group);
              this.disposePlacedVisual(rem.visual);
              if (rem.shadowMesh) {
                this.dioramaRoot.remove(rem.shadowMesh);
                (rem.shadowMesh.material as THREE.Material).dispose();
              }
              if (isConnectableKind(rem.kind)) {
                this.refreshFreePropConnections(rem.homeX, rem.homeZ);
              }
              this.audio.playRemove();
              this.persistAutoSave();
              this.emitHud();
              return;
            }
          }
          const hit = this.raycastBeach(e);
          if (hit) {
            const idx = this.freeProps.findIndex((p) => Math.hypot(p.x - hit.x, p.z - hit.z) < 1.35);
            if (idx >= 0) {
              this.pushUndoState();
              const rem = this.freeProps.splice(idx, 1)[0];
              if (this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === rem.id) {
                this.selectedObjRef = null;
              }
              this.dioramaRoot.remove(rem.visual.group);
              this.disposePlacedVisual(rem.visual);
              if (rem.shadowMesh) {
                this.dioramaRoot.remove(rem.shadowMesh);
                (rem.shadowMesh.material as THREE.Material).dispose();
              }
              if (isConnectableKind(rem.kind)) {
                this.refreshFreePropConnections(rem.homeX, rem.homeZ);
              }
              this.audio.playRemove();
              this.persistAutoSave();
              this.emitHud();
              return;
            }
          }
        } else {
          const isVoxelCastle = this.isVoxelCastleKind(this.selectedTool as BuildableKind);
          const canSitOnVoxel =
            isVoxelCastle ||
            this.selectedTool === 'flag' ||
            this.selectedTool === 'lantern' ||
            this.selectedTool === 'stone_lantern' ||
            this.selectedTool === 'tiki_torch' ||
            this.selectedTool === 'shell' ||
            this.selectedTool === 'starfish' ||
            this.selectedTool === 'sand_bucket' ||
            this.selectedTool === 'rubber_duck';
          const detailHit = canSitOnVoxel && this.voxelSand?.hasAnyEdits()
            ? this.raycastVoxelTargetDetailed(e)
            : null;
          const hit = detailHit ? detailHit.point : this.raycastBeach(e);
          if (hit) {
            this.audio.unlock();
            const rotRad = (this.placeRotation * Math.PI) / 180;
            if (isVoxelCastle && this.voxelSand) {
              const fineKind = this.selectedTool as FineCastleKind;
              const check = this.canPlaceAt(this.selectedTool as BuildableKind, hit.x, hit.z);
              if (!check.ok) {
                const wy = this.waterHeightAt(hit.x, hit.z, this.elapsed);
                this.showBlockedHint(check.reason ?? 'Tidak bisa ditaruh di sini', hit.x, Math.max(hit.y, wy), hit.z);
                return;
              }
              const placement = resolveSmartPlacement(
                { x: hit.x, y: hit.y, z: hit.z },
                {
                  type: fineKindToHitObjectType(detailHit?.fineCastleKind),
                  id: detailHit?.fineCastleId ?? undefined,
                },
                fineKindToNodeShapeType(fineKind),
                (x, z) => this.getTerrainGroundY(x, z),
              );
              if (placement.mode === 'insert_in_wall' && placement.splitWallId) {
                this.pushUndoState();
                this.insertNodeAndSplitWall(fineKind, placement.splitWallId, placement.finalPos.x, placement.finalPos.y, placement.finalPos.z, rotRad, this.placeScale);
                this.persistAutoSave();
                this.emitHud();
                return;
              }
              if (placement.mode === 'ground' && this.findOverlappingFineCastle(fineKind, hit.x, hit.z, 0.72)) {
                this.showToast('Sudah ada bangunan serupa tepat di titik ini.');
                return;
              }
              this.pushUndoState();
              if (placement.mode === 'stack_on_top') {
                const tris = this.addFineCastleStamp(fineKind, placement.finalPos.x, placement.finalPos.y, placement.finalPos.z, rotRad, this.placeScale, 2, undefined, undefined, true);
                if (tris > 0) {
                  this.fluidObstacleDirty = true;
                  this.audio.playPlace();
                  this.showToast('Menara ditumpuk di atas menara!');
                }
              } else {
                this.stampVoxelCastleKind(this.selectedTool as BuildableKind, hit.x, hit.z, rotRad, this.placeScale, 1);
              }
              this.persistAutoSave();
              this.emitHud();
              return;
            }
            const spawned = this.spawnFreeProp(this.selectedTool, hit.x, hit.z, rotRad, this.placeScale, true);
            if (spawned) {
              const gy = this.effectiveGroundY(hit.x, hit.z);
              if (canSitOnVoxel && hit.y > gy + 0.14) {
                spawned.y = hit.y;
                spawned.suspended = true;
              }
              this.pushUndoState();
              this.persistAutoSave();
              this.emitHud();
            }
            return;
          }
        }
      }

      const collHits = this.raycaster.intersectObjects(
        this.collectibles.map((c) => c.mesh),
        true,
      );
      if (collHits.length > 0) {
        const cid = collHits[0].object.userData.collectibleId as number;
        const item = this.collectibles.find((c) => c.id === cid);
        if (item) {
          this.collectItem(item);
          return;
        }
      }

      const crabHits = this.raycaster.intersectObjects(
        this.crabs.map((c) => c.visual.group),
        true,
      );
      if (crabHits.length > 0) {
        let obj: THREE.Object3D | null = crabHits[0].object;
        while (obj && obj.userData.crabId === undefined) obj = obj.parent;
        if (obj) {
          const crab = this.crabs.find((c) => c.id === obj!.userData.crabId);
          if (crab) {
            this.damageCrab(crab, 22 + (this.tools.mallet - 1) * 14, true);
            return;
          }
        }
      }

      if (this.selectedTool === 'remove') {
        const pickedRem = this.pickExistingObjectAt(e);
        if (pickedRem && pickedRem.source === 'node') {
          this.pushUndoState();
          if (this.removeFineCastleNode(pickedRem.id, false)) {
            this.audio.playRemove();
            this.persistAutoSave();
            this.emitHud();
            return;
          }
        }
        if (pickedRem && pickedRem.source === 'world') {
          this.pushUndoState();
          if (this.removeWorldObstacle(pickedRem.id, false)) {
            this.audio.playRemove();
            this.persistAutoSave();
            this.emitHud();
            return;
          }
        }
        if (this.sailboat && this.raycaster.intersectObject(this.sailboat, true).length > 0) {
          this.pushUndoState();
          if (this.removeDefaultSailboat(false)) {
            this.persistAutoSave();
            this.emitHud();
            return;
          }
        }
      }

      const tileHits = this.raycaster.intersectObjects(Array.from(this.tileMeshes.values()), false);
      if (tileHits.length > 0) {
        const cellId = tileHits[0].object.userData.cellId as string;
        const cell = this.gridById.get(cellId);
        if (cell) this.handleCellClick(cell);
      }
    };

    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.webglError = 'Koneksi grafis 3D terputus sementara.';
      this.emitHud();
    };
    this.boundContextRestored = () => {
      this.webglError = null;
      this.cachedCanvasRect = null;
      this.emitHud();
    };

    this.boundPointerLockChange = () => {
      const wasLocked = this.pointerLocked;
      const locked = document.pointerLockElement === canvas;
      this.pointerLocked = locked;
      this.pointerLockRequestPending = false;
      if (locked) {
        this.explorerLookDragging = false;
        this.controls.enabled = false;
      } else {
        if (wasLocked) {
          this.pointerLockExitAt = performance.now();
        }
        this.controls.enabled = !this.explorer.active || this.explorer.cameraView === 'orbit';
      }
    };
    this.boundPointerLockError = () => {
      this.pointerLockRequestPending = false;
      this.pointerLockExitAt = performance.now();
    };
    this.boundMouseMoveLocked = (e: MouseEvent) => {
      if (!this.pointerLocked || !this.explorer.active || this.explorer.cameraView === 'orbit') return;
      this.addExplorerLookDelta(e.movementX, e.movementY);
    };

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('scroll', this.boundScroll, { passive: true });
    document.addEventListener('visibilitychange', this.boundVisibilityChange);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
    document.addEventListener('pointerlockerror', this.boundPointerLockError);
    document.addEventListener('mousemove', this.boundMouseMoveLocked);
    window.addEventListener('pagehide', this.boundPageHide);
    window.addEventListener('blur', this.boundBlur);
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    canvas.addEventListener('pointermove', this.boundPointerMove);
    canvas.addEventListener('pointerup', this.boundPointerUp);
    canvas.addEventListener('pointercancel', this.boundPointerUp);
    this.boundDblClick = (e: MouseEvent) => {
      if (this.inputBlocked || this.phase === 'idle' || this.explorer.active) return;
      const pe = e as unknown as PointerEvent;
      const picked = this.pickExistingObjectAt(pe);
      if (picked) {
        this.sailboatSelected = false;
        this.selectedObjRef = { source: picked.source, id: picked.id };
        const pos = new THREE.Vector3();
        if (this.getSelectedObjectWorldPos(pos)) {
          this.focusCameraOnWorldPos(pos.x, pos.y, pos.z, 3.0);
        }
        this.emitHud();
        return;
      }
      const beachHit = this.raycastBeach(pe);
      if (beachHit) {
        this.focusCameraOnWorldPos(beachHit.x, beachHit.y + 0.4, beachHit.z, 3.0);
      }
    };
    canvas.addEventListener('dblclick', this.boundDblClick);
    this.boundKeyDown = (e: KeyboardEvent) => {
      if (this.inputBlocked) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const code = e.code;
      const isArrowKey =
        code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight';
      if (!this.explorer.active) {
        if (code === 'KeyF' && !e.repeat) {
          const pos = new THREE.Vector3();
          if (this.getSelectedObjectWorldPos(pos)) {
            e.preventDefault();
            this.focusCameraOnWorldPos(pos.x, pos.y, pos.z, 3.0);
            return;
          }
          if (this.sailboatSelected && this.sailboat) {
            e.preventDefault();
            this.focusCameraOnWorldPos(
              this.sailboat.position.x,
              this.sailboat.position.y + 0.7,
              this.sailboat.position.z,
              3.2,
            );
            return;
          }
          // Fallback: focus gently onto diorama sandcastle center
          e.preventDefault();
          this.focusCameraOnWorldPos(0, 0.75, 0.4, 3.4);
          return;
        }
        if ((code === 'Delete' || code === 'Backspace') && !e.repeat) {
          if (this.selectedObjRef) {
            e.preventDefault();
            this.deleteSelectedObject();
            return;
          }
          if (this.sailboatSelected && this.sailboat) {
            e.preventDefault();
            this.pushUndoState();
            this.removeDefaultSailboat(false);
            this.persistAutoSave();
            this.emitHud();
            return;
          }
        }
        if ((code === 'KeyQ' || code === 'KeyE') && !e.repeat && this.selectedObjRef) {
          const sel = this.getSelectedObjectSnapshot();
          if (sel) {
            e.preventDefault();
            this.pushUndoState();
            const step = code === 'KeyQ' ? -15 : 15;
            this.setSelectedObjectRotation(sel.rotYDeg + step);
            return;
          }
        }
        if (isArrowKey && this.selectedObjRef?.source === 'free') {
          const sel = this.freeProps.find((p) => p.id === this.selectedObjRef?.id);
          if (sel && isControllableVehicleKind(sel.kind)) {
            e.preventDefault();
          }
        }
        this.keysDown.add(code);
        return;
      }
      this.keysDown.add(code);
      if (code === 'Space' || isArrowKey) {
        e.preventDefault();
      }
      if (code === 'Space' && !e.repeat) {
        this.explorer.triggerAction('jump');
        this.emitHud();
      } else if (code === 'KeyC' && !e.repeat) {
        this.explorer.triggerAction(this.explorer.inWater ? 'dive' : 'crouch');
        this.emitHud();
      } else if (code === 'KeyF' && !e.repeat) {
        this.triggerExplorerAction('pickup');
      } else if (code === 'KeyE' && !e.repeat) {
        this.triggerExplorerAction('wave');
      } else if (code === 'KeyV' && !e.repeat) {
        const order: ExplorerCameraView[] = ['orbit', 'third', 'first'];
        const next = order[(order.indexOf(this.explorer.cameraView) + 1) % order.length];
        this.setExplorerCameraView(next);
      } else if (code === 'KeyB' && !e.repeat) {
        this.triggerExplorerAction('surf');
      } else if (code === 'KeyG' && !e.repeat) {
        this.triggerExplorerAction('play_ball');
      } else if (code === 'KeyH' && !e.repeat) {
        this.triggerExplorerAction('play_sand');
      }
    };
    this.boundKeyUp = (e: KeyboardEvent) => {
      this.keysDown.delete(e.code);
    };
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    canvas.addEventListener('wheel', this.boundWheel, { passive: false });
    canvas.addEventListener('webglcontextlost', this.boundContextLost);
    canvas.addEventListener('webglcontextrestored', this.boundContextRestored);
  }

  private getActiveBuildKind(): BuildableKind | null {
    if (
      this.selectedTool === 'inspect' ||
      this.selectedTool === 'move' ||
      this.selectedTool === 'repair' ||
      this.selectedTool === 'remove' ||
      this.isSculptTool(this.selectedTool)
    ) {
      return null;
    }
    return this.selectedTool;
  }

  private bresenhamGridLine(
    x0: number,
    z0: number,
    x1: number,
    z1: number,
  ): Array<{ gx: number; gz: number }> {
    const out: Array<{ gx: number; gz: number }> = [];
    let cx = x0;
    let cz = z0;
    const dx = Math.abs(x1 - x0);
    const dz = Math.abs(z1 - z0);
    const sx = x0 < x1 ? 1 : -1;
    const sz = z0 < z1 ? 1 : -1;
    let err = dx - dz;
    for (let i = 0; i < 64; i++) {
      out.push({ gx: cx, gz: cz });
      if (cx === x1 && cz === z1) break;
      const e2 = err * 2;
      if (e2 > -dz) {
        err -= dz;
        cx += sx;
      }
      if (e2 < dx) {
        err += dx;
        cz += sz;
      }
    }
    return out;
  }

  private needsSandFoundation(kind: BuildableKind): boolean {
    return (
      kind === 'wall' ||
      kind === 'breakwater' ||
      kind === 'tower' ||
      kind === 'turret' ||
      kind === 'castle_gate' ||
      kind === 'castle_bridge' ||
      kind === 'castle_fort' ||
      kind === 'sand_dome' ||
      kind === 'sand_pyramid' ||
      kind === 'sand_arch' ||
      kind === 'brick_wall' ||
      kind === 'brick_house' ||
      kind === 'stone_wall' ||
      kind === 'stone_chapel' ||
      kind === 'wood_wall' ||
      kind === 'wood_cabin' ||
      kind === 'earth_house' ||
      kind === 'ruin_column' ||
      kind === 'mini_lighthouse' ||
      kind === 'lifeguard_tower' ||
      kind === 'boardwalk' ||
      kind === 'stepping_path' ||
      kind === 'sand_stairs' ||
      kind === 'beach_cabana' ||
      kind === 'stone_lantern' ||
      kind === 'campfire' ||
      kind === 'tiki_torch' ||
      kind === 'sea_anchor' ||
      kind === 'boulder_cluster' ||
      kind === 'mossy_arch' ||
      kind === 'rockprop' ||
      kind === 'reef_rock' ||
      kind === 'barnacle_rock' ||
      kind === 'wind_chime' ||
      kind === 'umbrella' ||
      kind === 'beach_chair' ||
      kind === 'crates_barrels' ||
      kind === 'dock_bollard' ||
      kind === 'sand_bucket' ||
      kind === 'flag' ||
      kind === 'lantern' ||
      kind === 'bush' ||
      kind === 'tree' ||
      kind === 'coastal_pine' ||
      kind === 'hibiscus_bush' ||
      kind === 'tussock_flowers' ||
      kind === 'grass' ||
      kind === 'sea_oat' ||
      kind === 'driftwood'
    );
  }

  private isUnifiedSandKind(kind: BuildableKind | 'empty'): boolean {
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
      kind === 'sand_stairs' ||
      kind === 'turret'
    );
  }

  private isVoxelCastleKind(kind: BuildableKind | 'empty'): boolean {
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
      kind === 'sand_stairs'
    );
  }

  /** Stamps ANY sand building from the Kastil menu as an adaptive high-resolution Dual Contouring voxel mold! */
  private stampVoxelCastleKind(
    kind: BuildableKind,
    wx: number,
    wz: number,
    rotY = 0,
    scale = 1,
    stackLevel = 1,
  ): number {
    if (!this.voxelGroup || !this.voxelSandMat) return 0;
    const baseY = this.effectiveGroundY(wx, wz);
    const s = THREE.MathUtils.clamp(scale, 0.55, 1.8);
    const fineKind = kind as FineCastleKind;
    if (this.findOverlappingFineCastle(fineKind, wx, wz, 0.72)) {
      this.showToast('Sudah ada bangunan serupa tepat di titik ini.');
      return 0;
    }
    const tris = this.addFineCastleStamp(fineKind, wx, baseY, wz, rotY, s, stackLevel);
    if (tris > 0) {
      this.fluidObstacleDirty = true;
      this.spawnSandDust(wx, baseY + 0.45, wz, 1.6 * s, 8);
      this.spawnSandClumps(wx, baseY + 0.65, wz, 6, 2.0);
      this.audio.playPlace();
    }
    return tris;
  }

  /** Pure beach/voxel-terrain ground height (excludes FineCastleStamp peaks so splines hug sand contour!). */
  private getTerrainGroundY(wx: number, wz: number): number {
    const m = this.metrics;
    if (this.voxelSand?.isFullTerrain()) {
      return Math.max(m.floorY + 0.3, Math.min(4.5, this.voxelSand.sampleSurfaceY(wx, wz)));
    }
    const base =
      groundHeightAt(wx, wz, m, this.landscape) +
      this.terrainOffsetAt(wx, wz) -
      this.sandErosionAt(wx, wz);
    return Math.max(m.floorY + 0.3, Math.min(4.5, base));
  }

  private findOverlappingFineCastle(
    kind: FineCastleKind,
    wx: number,
    wz: number,
    minDist = 0.65,
  ): string | null {
    let hitId: string | null = null;
    this.fineCastleStamps.forEach(({ stamp }, id) => {
      if (hitId) return;
      const r = stamp.recipe;
      if (r.kind !== kind) return;
      if (Math.hypot(r.wx - wx, r.wz - wz) < minDist) {
        hitId = id;
      }
    });
    return hitId;
  }

  private getConnectedAnchorIds(nodeId: string): Set<string> {
    const out = new Set<string>();
    this.fineCastleStamps.forEach(({ stamp }) => {
      const r = stamp.recipe;
      if (r.kind !== 'smart_wall') return;
      if (r.linkFromId === nodeId && r.connectedToId) out.add(r.connectedToId);
      if (r.connectedToId === nodeId && r.linkFromId) out.add(r.linkFromId);
    });
    return out;
  }

  private findNearestLinkCandidate(
    excludeId: string,
    wx: number,
    wz: number,
    maxDist = 4.6,
    minDist = 0.85,
    extraExclude?: ReadonlySet<string>,
  ): { id: string; kind: FineCastleKind; wx: number; wz: number; scale: number; dist: number } | null {
    const all: Array<{ id: string; kind: FineCastleKind; wx: number; wz: number }> = [];
    this.fineCastleStamps.forEach(({ stamp }, id) => {
      all.push({ id, kind: stamp.recipe.kind, wx: stamp.recipe.wx, wz: stamp.recipe.wz });
    });
    const ex = new Set<string>(extraExclude ? extraExclude : []);
    ex.add(excludeId);
    const hit = findProximityLinkTarget(wx, wz, all, ex, maxDist, minDist);
    if (!hit) return null;
    const entry = this.fineCastleStamps.get(hit.id);
    return {
      id: hit.id,
      kind: hit.kind as FineCastleKind,
      wx: hit.wx,
      wz: hit.wz,
      scale: entry?.stamp.recipe.scale ?? 1,
      dist: hit.dist,
    };
  }

  private createSmartWallLink(
    fromId: string,
    toId: string,
    linkType: SmartLinkType = 'straight',
    linkBend?: number,
    customWallId?: string,
    overrides?: { wallThickness?: number; wallHeight?: number; crenellated?: boolean },
  ): string | null {
    if (fromId === toId) return null;
    const a = this.fineCastleStamps.get(fromId);
    const b = this.fineCastleStamps.get(toId);
    if (!a || !b) return null;
    // Prevent duplicate smart wall between the exact same pair
    let existingId: string | null = null;
    this.fineCastleStamps.forEach(({ stamp }, id) => {
      const r = stamp.recipe;
      if (
        r.kind === 'smart_wall' &&
        ((r.linkFromId === fromId && r.connectedToId === toId) ||
          (r.linkFromId === toId && r.connectedToId === fromId))
      ) {
        existingId = id;
      }
    });
    if (existingId) return existingId;

    const rA = a.stamp.recipe;
    const rB = b.stamp.recipe;
    const dirX = rB.wx - rA.wx;
    const dirZ = rB.wz - rA.wz;
    const startOffset = getLinkEdgeOffset(rA.kind, rA.scale, rA.rotY, dirX, dirZ, rA.lengthScale ?? 1);
    const endOffset = getLinkEdgeOffset(rB.kind, rB.scale, rB.rotY, -dirX, -dirZ, rB.lengthScale ?? 1);
    const resolvedBend = linkBend !== undefined ? linkBend : linkType === 'curve' ? 0.28 : 0;
    const path = generateSmartLinkPath(
      { position: { x: rA.wx, y: this.getTerrainGroundY(rA.wx, rA.wz), z: rA.wz }, linkType, linkBend: resolvedBend },
      { position: { x: rB.wx, y: this.getTerrainGroundY(rB.wx, rB.wz), z: rB.wz }, linkType, linkBend: resolvedBend },
      (x, z) => this.getTerrainGroundY(x, z),
      16,
      { startOffset, endOffset },
    );
    const midPt = path[Math.floor(path.length * 0.5)].pos;
    const scale = Math.min(rA.scale, rB.scale);
    const clampedDims = clampWallDimensions(
      overrides?.wallThickness ?? 0.58 * scale,
      overrides?.wallHeight ?? 1.28 * scale,
    );
    const id = customWallId ?? `fc-link-${this.fineCastleSeq++}`;
    const recipe: FineCastleRecipe = {
      id,
      kind: 'smart_wall',
      wx: midPt.x,
      baseY: midPt.y,
      wz: midPt.z,
      rotY: Math.atan2(rB.wz - rA.wz, rB.wx - rA.wx),
      scale,
      stackLevel: 1,
      linkFromId: fromId,
      connectedToId: toId,
      linkType,
      linkBend: resolvedBend,
      wallThickness: clampedDims.width,
      wallHeight: clampedDims.height,
      crenellated: overrides?.crenellated ?? true,
      splinePoints: path,
    };
    const tris = this.addFineCastleStampFromRecipe(recipe);
    if (tris > 0) {
      this.applyFinalGatehouseArchCutouts();
      this.fluidObstacleDirty = true;
      return id;
    }
    return null;
  }

  /**
   * Final CSG cutout pass executed after stamping wall links: ensures every Gatehouse
   * and Sand Arch opening stays 100% hollow by subtracting its arch void from any
   * overlapping wall stamps and the main voxel field.
   */
  private applyFinalGatehouseArchCutouts(): void {
    const specs: Array<{ id: string; spec: NonNullable<ReturnType<typeof getGatehouseArchHoleSpec>> }> = [];
    this.fineCastleStamps.forEach(({ stamp }, id) => {
      const spec = getGatehouseArchHoleSpec(stamp.recipe);
      if (spec) specs.push({ id, spec });
    });
    if (specs.length === 0) return;
    for (const { id: gateId, spec } of specs) {
      this.fineCastleStamps.forEach(({ stamp }, wid) => {
        if (wid === gateId) return;
        const wk = stamp.recipe.kind;
        if (wk !== 'smart_wall' && wk !== 'wall') return;
        stamp.carveArchHole(spec);
      });
      if (this.voxelSand) {
        this.voxelSand.carveArchHole(
          spec.wx,
          spec.baseY,
          spec.wz,
          spec.archHalfW,
          spec.archWallH,
          spec.halfDepth,
          spec.rotY,
        );
      }
    }
    this.rebuildDirtyFineCastleStamps(16);
  }

  /** Places a Gatehouse/Tower cleanly on the ground and splits the intersected wall into 2 flanking segments. */
  private insertNodeAndSplitWall(
    kind: FineCastleKind,
    splitWallId: string,
    x: number,
    groundY: number,
    z: number,
    rotY: number,
    scale: number,
  ): number {
    const wallEntry = this.fineCastleStamps.get(splitWallId);
    if (!wallEntry) {
      return this.addFineCastleStamp(kind, x, groundY, z, rotY, scale, 1);
    }
    const w = { ...wallEntry.stamp.recipe };
    // Remove old wall first so new node sits cleanly at groundY
    this.removeFineCastleNode(splitWallId, false);

    // Align inserted gatehouse/tower perpendicular to wall axis (towers along wall, doorway opening outward) when not manually rotated
    const alignedRot = Math.abs(rotY) < 0.01 ? this.computeWallInsertRotation(w, w.rotY) : rotY;
    const newId = `fc-${this.fineCastleSeq++}`;
    const tris = this.addFineCastleStamp(kind, x, groundY, z, alignedRot, scale, 1, newId, undefined, true);
    if (tris === 0) return 0;

    if (w.kind === 'smart_wall' && w.linkFromId && w.connectedToId) {
      const overrides = {
        wallThickness: w.wallThickness,
        wallHeight: w.wallHeight,
        crenellated: w.crenellated,
      };
      this.createSmartWallLink(w.linkFromId, newId, w.linkType ?? 'straight', w.linkBend, undefined, overrides);
      this.createSmartWallLink(newId, w.connectedToId, w.linkType ?? 'straight', w.linkBend, undefined, overrides);
    } else if (w.kind === 'wall') {
      const ax = Math.cos(w.rotY);
      const az = Math.sin(w.rotY);
      const fullLen = Math.max(1.2, 2.85 * w.scale * (w.lengthScale ?? 1));
      const halfLen = fullLen * 0.5;
      const proj = THREE.MathUtils.clamp((x - w.wx) * ax + (z - w.wz) * az, -halfLen * 0.72, halfLen * 0.72);
      const gapHalf = Math.max(0.75, getNodeRadius(kind, scale) * 0.92);

      const leftStart = -halfLen;
      const leftEnd = proj - gapHalf;
      if (leftEnd - leftStart >= 0.7) {
        const segLen = leftEnd - leftStart;
        const mid = (leftStart + leftEnd) * 0.5;
        const lx = w.wx + ax * mid;
        const lz = w.wz + az * mid;
        this.addFineCastleStamp('wall', lx, this.getTerrainGroundY(lx, lz), lz, w.rotY, w.scale, 1, undefined, {
          lengthScale: THREE.MathUtils.clamp(segLen / Math.max(1.2, 2.85 * w.scale), 0.35, 3.2),
          heightScale: w.heightScale,
        }, true);
      }

      const rightStart = proj + gapHalf;
      const rightEnd = halfLen;
      if (rightEnd - rightStart >= 0.7) {
        const segLen = rightEnd - rightStart;
        const mid = (rightStart + rightEnd) * 0.5;
        const rx = w.wx + ax * mid;
        const rz = w.wz + az * mid;
        this.addFineCastleStamp('wall', rx, this.getTerrainGroundY(rx, rz), rz, w.rotY, w.scale, 1, undefined, {
          lengthScale: THREE.MathUtils.clamp(segLen / Math.max(1.2, 2.85 * w.scale), 0.35, 3.2),
          heightScale: w.heightScale,
        }, true);
      }
    }

    this.selectedObjRef = { source: 'node', id: newId };
    this.fluidObstacleDirty = true;
    this.audio.playPlace();
    this.spawnSandDust(x, groundY + 0.55, z, 1.8 * scale, 10);
    this.showToast(`${nodeShapeDisplayName(kind)} disisipkan & tembok terbelah rapi!`);
    return tris;
  }

  private refreshConnectedSmartWalls(nodeId: string): void {
    const updates: Array<{ id: string; recipe: FineCastleRecipe }> = [];
    this.fineCastleStamps.forEach(({ stamp }, id) => {
      const r = stamp.recipe;
      if (r.kind !== 'smart_wall') return;
      if (r.linkFromId !== nodeId && r.connectedToId !== nodeId) return;
      const a = r.linkFromId ? this.fineCastleStamps.get(r.linkFromId) : undefined;
      const b = r.connectedToId ? this.fineCastleStamps.get(r.connectedToId) : undefined;
      if (!a || !b) return;
      const rA = a.stamp.recipe;
      const rB = b.stamp.recipe;
      const dirX = rB.wx - rA.wx;
      const dirZ = rB.wz - rA.wz;
      const startOffset = getLinkEdgeOffset(rA.kind, rA.scale, rA.rotY, dirX, dirZ, rA.lengthScale ?? 1);
      const endOffset = getLinkEdgeOffset(rB.kind, rB.scale, rB.rotY, -dirX, -dirZ, rB.lengthScale ?? 1);
      const linkType: SmartLinkType = r.linkType ?? 'straight';
      const bend = r.linkBend !== undefined ? r.linkBend : linkType === 'curve' ? 0.28 : 0;
      const path = generateSmartLinkPath(
        { position: { x: rA.wx, y: this.getTerrainGroundY(rA.wx, rA.wz), z: rA.wz }, linkType, linkBend: bend },
        { position: { x: rB.wx, y: this.getTerrainGroundY(rB.wx, rB.wz), z: rB.wz }, linkType, linkBend: bend },
        (x, z) => this.getTerrainGroundY(x, z),
        16,
        { startOffset, endOffset },
      );
      const midPt = path[Math.floor(path.length * 0.5)].pos;
      updates.push({
        id,
        recipe: {
          ...r,
          wx: midPt.x,
          baseY: midPt.y,
          wz: midPt.z,
          rotY: Math.atan2(rB.wz - rA.wz, rB.wx - rA.wx),
          splinePoints: path,
        },
      });
    });
    for (const u of updates) {
      this.rebuildFineCastleNode(u.id, u.recipe);
    }
    if (updates.length > 0) {
      this.applyFinalGatehouseArchCutouts();
    }
  }

  private rebuildFineCastleNode(id: string, nextRecipe: FineCastleRecipe): boolean {
    if (!this.voxelGroup || !this.voxelSandMat) return false;
    const old = this.fineCastleStamps.get(id);
    if (!old) return false;
    const stamp = new FineCastleStamp({ ...nextRecipe, id });
    const data = stamp.buildMergedMesh();
    if (data.triangleCount === 0) return false;
    const oldGeo = old.mesh.geometry;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
    geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
    geo.computeBoundingSphere();
    old.mesh.geometry = geo;
    old.mesh.position.set(0, 0, 0);
    old.mesh.rotation.set(0, 0, 0);
    oldGeo.dispose();
    this.fineCastleStamps.set(id, { stamp, mesh: old.mesh });
    this.fluidObstacleDirty = true;
    return true;
  }

  private removeFineCastleNode(id: string, shatter = false): boolean {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return false;
    const r = entry.stamp.recipe;
    if (this.voxelGroup) {
      this.voxelGroup.remove(entry.mesh);
    }
    entry.mesh.geometry.dispose();
    this.fineCastleStamps.delete(id);
    // Cleanly remove any smart_wall links attached to this anchor node
    const orphanWalls: string[] = [];
    this.fineCastleStamps.forEach(({ stamp }, wid) => {
      if (stamp.recipe.kind === 'smart_wall' && (stamp.recipe.linkFromId === id || stamp.recipe.connectedToId === id)) {
        orphanWalls.push(wid);
      }
    });
    for (const wid of orphanWalls) {
      const wEnt = this.fineCastleStamps.get(wid);
      if (!wEnt) continue;
      if (this.voxelGroup) this.voxelGroup.remove(wEnt.mesh);
      wEnt.mesh.geometry.dispose();
      this.fineCastleStamps.delete(wid);
    }
    if (this.selectedObjRef?.source === 'node' && (this.selectedObjRef.id === id || orphanWalls.includes(this.selectedObjRef.id))) {
      this.selectedObjRef = null;
    }
    this.fluidObstacleDirty = true;
    this.spawnSandDust(r.wx, r.baseY + 0.55, r.wz, 1.5 * r.scale, shatter ? 14 : 8);
    if (shatter) {
      this.spawnSandClumps(r.wx, r.baseY + 0.75, r.wz, 10, 2.4);
      this.audio.playSandCollapse();
    }
    return true;
  }

  private refreshSingleSmartWall(id: string, linkType: SmartLinkType, linkBend: number): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    if (r.kind !== 'smart_wall') return;
    const a = r.linkFromId ? this.fineCastleStamps.get(r.linkFromId) : undefined;
    const b = r.connectedToId ? this.fineCastleStamps.get(r.connectedToId) : undefined;
    if (!a || !b) {
      this.rebuildFineCastleNode(id, { ...r, linkType, linkBend });
      return;
    }
    const rA = a.stamp.recipe;
    const rB = b.stamp.recipe;
    const dirX = rB.wx - rA.wx;
    const dirZ = rB.wz - rA.wz;
    const startOffset = getLinkEdgeOffset(rA.kind, rA.scale, rA.rotY, dirX, dirZ, rA.lengthScale ?? 1);
    const endOffset = getLinkEdgeOffset(rB.kind, rB.scale, rB.rotY, -dirX, -dirZ, rB.lengthScale ?? 1);
    const path = generateSmartLinkPath(
      { position: { x: rA.wx, y: this.getTerrainGroundY(rA.wx, rA.wz), z: rA.wz }, linkType, linkBend },
      { position: { x: rB.wx, y: this.getTerrainGroundY(rB.wx, rB.wz), z: rB.wz }, linkType, linkBend },
      (x, z) => this.getTerrainGroundY(x, z),
      16,
      { startOffset, endOffset },
    );
    const midPt = path[Math.floor(path.length * 0.5)].pos;
    this.rebuildFineCastleNode(id, {
      ...r,
      wx: midPt.x,
      baseY: midPt.y,
      wz: midPt.z,
      rotY: Math.atan2(rB.wz - rA.wz, rB.wx - rA.wx),
      linkType,
      linkBend,
      splinePoints: path,
    });
    this.applyFinalGatehouseArchCutouts();
  }

  public setNodeLinkType(id: string, linkType: SmartLinkType): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    this.pushUndoState();
    const nextBend =
      linkType === 'curve'
        ? Math.abs(r.linkBend ?? 0) < 0.05
          ? 0.28
          : (r.linkBend ?? 0.28)
        : linkType === 'diagonal'
          ? (r.linkBend ?? 0)
          : 0;
    if (r.kind === 'smart_wall') {
      this.refreshSingleSmartWall(id, linkType, nextBend);
    } else {
      this.rebuildFineCastleNode(id, { ...r, linkType, linkBend: nextBend });
    }
    this.persistAutoSave();
    this.emitHud();
  }

  private pushNodeSliderUndoOnce(key: string): void {
    const now = performance.now();
    if (this.lastNodeSliderUndoKey !== key || now - this.lastNodeSliderUndoAt > 700) {
      this.pushUndoState();
    }
    this.lastNodeSliderUndoKey = key;
    this.lastNodeSliderUndoAt = now;
  }

  public setNodeLinkBend(id: string, bend: number): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    this.pushNodeSliderUndoOnce(`bend:${id}`);
    const clamped = THREE.MathUtils.clamp(bend, -0.6, 0.6);
    if (r.kind === 'smart_wall') {
      const nextType: SmartLinkType = r.linkType === 'diagonal' ? 'diagonal' : 'curve';
      this.refreshSingleSmartWall(id, nextType, clamped);
    } else {
      this.rebuildFineCastleNode(id, { ...r, linkBend: clamped });
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public setNodeLengthScale(id: string, lenScale: number): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    this.pushNodeSliderUndoOnce(`len:${id}`);
    const r = entry.stamp.recipe;
    const shapeType = fineKindToNodeShapeType(r.kind);
    const lim = BUILDING_LIMITS[shapeType] ?? BUILDING_LIMITS[NodeShapeType.Wall];
    const minFactor = r.kind === 'wall' ? Math.max(0.65, lim.minLength / Math.max(1.2, 2.85 * r.scale)) : 0.65;
    const maxFactor = r.kind === 'wall' ? Math.min(3.2, lim.maxLength / Math.max(1.2, 2.85 * r.scale)) : 3.2;
    this.rebuildFineCastleNode(id, { ...r, lengthScale: THREE.MathUtils.clamp(lenScale, minFactor, maxFactor) });
    this.persistAutoSave();
    this.emitHud();
  }

  public setNodeHeightScale(id: string, heightScale: number): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    this.pushNodeSliderUndoOnce(`height:${id}`);
    const r = entry.stamp.recipe;
    if (r.kind === 'smart_wall') {
      const baseH = r.wallHeight ?? 1.25 * r.scale;
      const clamped = clampWallDimensions(r.wallThickness ?? 0.56, baseH * heightScale);
      const safeScale = THREE.MathUtils.clamp(clamped.height / Math.max(0.35, baseH), 0.35, 2.2);
      this.rebuildFineCastleNode(id, { ...r, heightScale: safeScale, wallHeight: baseH });
    } else if (r.kind === 'wall') {
      const clamped = clampWallDimensions(0.56 * r.scale, 1.25 * heightScale);
      const safeScale = THREE.MathUtils.clamp(clamped.height / 1.25, 0.35, 1.6);
      this.rebuildFineCastleNode(id, { ...r, heightScale: safeScale });
    } else {
      const shapeType = fineKindToNodeShapeType(r.kind);
      const scaled = clampBuildingScale(shapeType, { x: r.scale, y: heightScale, z: r.scale });
      this.rebuildFineCastleNode(id, { ...r, heightScale: THREE.MathUtils.clamp(scaled.y, 0.65, 2.2) });
    }
    this.persistAutoSave();
    this.emitHud();
  }

  public setNodeWallWidth(id: string, width: number): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    if (r.kind !== 'smart_wall') return;
    this.pushNodeSliderUndoOnce(`width:${id}`);
    const clamped = clampWallDimensions(width, (r.wallHeight ?? 1.25) * (r.heightScale ?? 1));
    this.rebuildFineCastleNode(id, {
      ...r,
      wallThickness: clamped.width,
      wallHeight: Math.min(r.wallHeight ?? 1.25, clamped.height / Math.max(0.35, r.heightScale ?? 1)),
    });
    this.persistAutoSave();
    this.emitHud();
  }

  public setNodeWallCrenellated(id: string, crenellated: boolean): void {
    const entry = this.fineCastleStamps.get(id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    if (r.kind !== 'smart_wall') return;
    this.pushUndoState();
    this.rebuildFineCastleNode(id, { ...r, crenellated });
    this.persistAutoSave();
    this.emitHud();
  }

  public setNodeEditSnapMode(mode: NodeEditSnapMode): void {
    this.nodeEditSnapMode = mode;
    this.emitHud();
  }

  public setNodeAutoLinkEnabled(enabled: boolean): void {
    this.nodeAutoLinkEnabled = enabled;
    this.emitHud();
  }

  private ensureDraftWallGhost(): DraftWallGhost3D {
    if (!this.draftWallGhost) {
      this.draftWallGhost = new DraftWallGhost3D();
      this.dioramaRoot.add(this.draftWallGhost.root);
    }
    return this.draftWallGhost;
  }

  public setDraftWallWidth(width: number): void {
    const clamped = clampWallDimensions(width, this.draftWallHeight);
    this.draftWallWidth = clamped.width;
    this.draftWallHeight = clamped.height;
    if (this.draftWallPhase === 'adjusting' && this.draftWallSpline.length >= 2) {
      this.ensureDraftWallGhost().updateGhostVolume(
        this.draftWallSpline,
        this.draftWallWidth,
        this.draftWallHeight,
        this.draftWallStyle === 'crenellation',
      );
    }
    this.emitHud();
  }

  public setDraftWallHeight(height: number): void {
    const clamped = clampWallDimensions(this.draftWallWidth, height);
    this.draftWallWidth = clamped.width;
    this.draftWallHeight = clamped.height;
    if (this.draftWallPhase === 'adjusting' && this.draftWallSpline.length >= 2) {
      this.ensureDraftWallGhost().updateGhostVolume(
        this.draftWallSpline,
        this.draftWallWidth,
        this.draftWallHeight,
        this.draftWallStyle === 'crenellation',
      );
    }
    this.emitHud();
  }

  public setDraftWallStyle(style: DraftWallStyle): void {
    this.draftWallStyle = style;
    if (this.draftWallRawPoints.length >= 2) {
      this.draftWallSpline = buildDraftWallPath(
        this.draftWallRawPoints,
        style,
        (x, z) => this.getTerrainGroundY(x, z),
      );
      if (this.draftWallPhase === 'adjusting' && this.draftWallSpline.length >= 2) {
        this.ensureDraftWallGhost().updateGhostVolume(
          this.draftWallSpline,
          this.draftWallWidth,
          this.draftWallHeight,
          style === 'crenellation',
        );
      }
    }
    this.emitHud();
  }

  public commitDraftWall(): void {
    if (this.draftWallPhase !== 'adjusting' || this.draftWallSpline.length < 2) {
      this.cancelDraftWall(false);
      return;
    }
    const clamped = clampWallDimensions(this.draftWallWidth, this.draftWallHeight);
    const pts = this.draftWallSpline;
    const mid = pts[Math.floor(pts.length * 0.5)].pos;
    const first = pts[0].pos;
    const last = pts[pts.length - 1].pos;
    const id = `fc-draw-${this.fineCastleSeq++}`;
    this.pushUndoState();
    const recipe: FineCastleRecipe = {
      id,
      kind: 'smart_wall',
      wx: mid.x,
      baseY: mid.y,
      wz: mid.z,
      rotY: Math.atan2(last.z - first.z, last.x - first.x),
      scale: 1,
      stackLevel: 1,
      linkType: this.draftWallStyle === 'straight' ? 'straight' : 'curve',
      linkBend: 0,
      wallThickness: clamped.width,
      wallHeight: clamped.height,
      crenellated: this.draftWallStyle === 'crenellation',
      splinePoints: pts,
    };
    const tris = this.addFineCastleStampFromRecipe(recipe);
    if (tris > 0) {
      this.applyFinalGatehouseArchCutouts();
      this.fluidObstacleDirty = true;
      this.spawnSandDust(mid.x, mid.y + 0.55, mid.z, 2.0, 12);
      this.spawnSandClumps(mid.x, mid.y + 0.65, mid.z, 8, 2.1);
      this.audio.playPlace();
      this.showToast('Tembok pasir dipasang mulus!');
      this.persistAutoSave();
    }
    this.cancelDraftWall(true);
  }

  public cancelDraftWall(emit = true): void {
    this.draftWallPhase = 'idle';
    this.draftWallRawPoints = [];
    this.draftWallSpline = [];
    this.draftWallGhost?.hide();
    this.controls.enabled = true;
    if (emit) this.emitHud();
  }

  public snapLinkSelectedNode(): void {
    const ref = this.selectedObjRef;
    if (!ref || ref.source !== 'node') return;
    const entry = this.fineCastleStamps.get(ref.id);
    if (!entry) return;
    const r = entry.stamp.recipe;
    const alreadyConnected = this.getConnectedAnchorIds(ref.id);
    const target = this.findNearestLinkCandidate(ref.id, r.wx, r.wz, 6.2, 0.85, alreadyConnected);
    if (!target) {
      this.showToast('Tidak ada menara lain yang belum tersambung dalam jarak dekat.');
      return;
    }
    this.pushUndoState();
    const wallId = this.createSmartWallLink(ref.id, target.id, r.linkType ?? 'curve', r.linkBend);
    if (wallId) {
      this.selectedObjRef = { source: 'node', id: wallId };
      this.audio.playPlace();
      this.showToast('Tersambung dengan tembok kontur pasir!');
      this.persistAutoSave();
      this.emitHud();
    }
  }

  private addFineCastleStampFromRecipe(recipe: FineCastleRecipe): number {
    if (!this.voxelGroup || !this.voxelSandMat) return 0;
    const stamp = new FineCastleStamp(recipe);
    const data = stamp.buildMergedMesh();
    if (data.triangleCount === 0) return 0;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
    geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, this.voxelSandMat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.isVoxelSandChunk = true;
    mesh.userData.fineCastleId = recipe.id;
    this.voxelGroup.add(mesh);
    this.fineCastleStamps.set(recipe.id, { stamp, mesh });
    return data.triangleCount;
  }

  private addFineCastleStamp(
    kind: FineCastleKind,
    wx: number,
    baseY: number,
    wz: number,
    rotY = 0,
    scale = 1,
    stackLevel = 1,
    customId?: string,
    extra?: Partial<FineCastleRecipe>,
    skipAutoLink = false,
  ): number {
    if (!this.voxelGroup || !this.voxelSandMat) return 0;
    const id = customId ?? `fc-${this.fineCastleSeq++}`;
    const recipe: FineCastleRecipe = {
      id,
      kind,
      wx,
      baseY,
      wz,
      rotY,
      scale: THREE.MathUtils.clamp(scale, 0.55, 1.8),
      stackLevel: Math.max(1, stackLevel),
      ...(extra ?? {}),
    };
    const tris = this.addFineCastleStampFromRecipe(recipe);
    if (tris > 0 && !skipAutoLink && !customId && this.nodeAutoLinkEnabled && isLinkableAnchorNode(kind)) {
      const alreadyConnected = this.getConnectedAnchorIds(id);
      const near = this.findNearestLinkCandidate(id, wx, wz, 4.4, 1.15, alreadyConnected);
      if (near) {
        const wallId = this.createSmartWallLink(near.id, id, 'curve', DEFAULT_SMART_LINK_BEND);
        if (wallId) {
          this.showToast('Tembok sambung otomatis terpasang!');
        }
      }
    }
    return tris;
  }

  private rebuildDirtyFineCastleStamps(maxPerTick = 6): void {
    if (!this.voxelGroup || this.fineCastleStamps.size === 0) return;
    let built = 0;
    const removeIds: string[] = [];
    this.fineCastleStamps.forEach((entry, id) => {
      if (built >= maxPerTick || !entry.stamp.isDirty()) return;
      built++;
      const data = entry.stamp.buildMergedMesh();
      if (data.triangleCount === 0 || !entry.stamp.hasSolidSand()) {
        removeIds.push(id);
        return;
      }
      const oldGeo = entry.mesh.geometry;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
      geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
      geo.computeBoundingSphere();
      entry.mesh.geometry = geo;
      oldGeo.dispose();
    });
    for (const id of removeIds) {
      const entry = this.fineCastleStamps.get(id);
      if (!entry) continue;
      // Leave a smooth conical residual sand mound on the beach instead of vanishing cleanly!
      if (this.voxelSand?.isFullTerrain()) {
        const r = entry.stamp.recipe;
        const moundRadius = THREE.MathUtils.clamp(1.05 * (r.scale ?? 1), 0.72, 2.2);
        this.voxelSand.applyFloorDeltaCircle(r.wx, r.wz, moundRadius, 0.18 * (r.scale ?? 1));
      }
      this.voxelGroup.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      this.fineCastleStamps.delete(id);
    }
  }

  private clearFineCastleStamps(): void {
    if (this.voxelGroup) {
      this.fineCastleStamps.forEach(({ mesh }) => {
        this.voxelGroup?.remove(mesh);
        mesh.geometry.dispose();
      });
    }
    this.fineCastleStamps.clear();
  }

  private serializeFineCastleRecipes(): FineCastleRecipe[] {
    const out: FineCastleRecipe[] = [];
    this.fineCastleStamps.forEach(({ stamp }) => {
      out.push({ ...stamp.recipe });
    });
    return out;
  }

  private loadFineCastleRecipes(recipes: FineCastleRecipe[]): void {
    this.clearFineCastleStamps();
    // Advance sequence counter past all loaded IDs so future stamps never overwrite existing entries
    const maxLoadedSeq = extractMaxFineCastleSeq(recipes.map((r) => r?.id));
    if (maxLoadedSeq >= this.fineCastleSeq) {
      this.fineCastleSeq = maxLoadedSeq + 1;
    }
    // Load anchor nodes first so smart_wall links can validate both endpoints
    const ordered = [...recipes].sort((a, b) => (a.kind === 'smart_wall' ? 1 : 0) - (b.kind === 'smart_wall' ? 1 : 0));
    for (const r of ordered) {
      if (!r || typeof r.kind !== 'string' || !Number.isFinite(r.wx) || !Number.isFinite(r.wz)) continue;
      if (r.kind === 'smart_wall') {
        if (!r.splinePoints || r.splinePoints.length < 2) continue;
        // Drop orphan smart_wall entries if either endpoint node no longer exists
        if (
          r.linkFromId &&
          r.connectedToId &&
          (!this.fineCastleStamps.has(r.linkFromId) || !this.fineCastleStamps.has(r.connectedToId))
        ) {
          continue;
        }
        this.addFineCastleStampFromRecipe({ ...r });
      } else {
        this.addFineCastleStamp(
          r.kind,
          r.wx,
          Number.isFinite(r.baseY) ? r.baseY : this.getTerrainGroundY(r.wx, r.wz),
          r.wz,
          Number.isFinite(r.rotY) ? r.rotY : 0,
          Number.isFinite(r.scale) ? r.scale : 1,
          Number.isFinite(r.stackLevel) ? r.stackLevel : 1,
          typeof r.id === 'string' && r.id.length > 0 ? r.id : undefined,
          {
            lengthScale: r.lengthScale,
            heightScale: r.heightScale,
            connectedToId: r.connectedToId,
            linkFromId: r.linkFromId,
            linkType: r.linkType,
            linkBend: r.linkBend,
            wallThickness: r.wallThickness,
            wallHeight: r.wallHeight,
          },
          true,
        );
      }
    }
    this.applyFinalGatehouseArchCutouts();
  }

  private isModularDestructibleKind(kind: BuildableKind | 'empty'): boolean {
    return (
      kind === 'brick_house' ||
      kind === 'brick_wall' ||
      kind === 'stone_chapel' ||
      kind === 'stone_wall' ||
      kind === 'ruin_column' ||
      kind === 'wood_cabin' ||
      kind === 'wood_wall' ||
      kind === 'earth_house' ||
      kind === 'boardwalk' ||
      kind === 'pier_deck' ||
      kind === 'mini_lighthouse' ||
      kind === 'lifeguard_tower' ||
      kind === 'beach_cabana' ||
      kind === 'umbrella' ||
      kind === 'beach_chair' ||
      kind === 'crates_barrels' ||
      kind === 'stone_lantern' ||
      kind === 'tiki_torch' ||
      kind === 'campfire'
    );
  }

  // Smooth Gaussian-flared heightfield sand berm stamped directly into terrainOffset (zero cushion edge!)
  private stampSandMoundIntoTerrain(wx: number, wz: number, height: number, radius: number, syncNow = true): void {
    const m = this.metrics;
    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = THREE.MathUtils.clamp((wx - radius - minX) / m.width, 0, 1);
    const u1 = THREE.MathUtils.clamp((wx + radius - minX) / m.width, 0, 1);
    const v0 = THREE.MathUtils.clamp((wz - radius - minZ) / m.depth, 0, 1);
    const v1 = THREE.MathUtils.clamp((wz + radius - minZ) / m.depth, 0, 1);
    const ix0 = Math.max(0, Math.floor(u0 * (EROSION_GRID_SIZE - 1)));
    const ix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(u1 * (EROSION_GRID_SIZE - 1)));
    const iz0 = Math.max(0, Math.floor(v0 * (EROSION_GRID_SIZE - 1)));
    const iz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(v1 * (EROSION_GRID_SIZE - 1)));
    const r2 = radius * radius;
    let changed = false;
    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const t = 1 - Math.sqrt(d2) / radius;
        const bell = t * t * (3 - 2 * t);
        const idx = row + ix;
        const nextOff = THREE.MathUtils.clamp(this.terrainOffset[idx] + height * bell, -2.55, 2.35);
        if (Math.abs(nextOff - this.terrainOffset[idx]) > 0.001) {
          this.terrainOffset[idx] = nextOff;
          changed = true;
        }
      }
    }
    if (changed && syncNow) {
      this.sandErosionDirty = true;
      this.updateBeachGeometryFromErosion();
      this.supportCheckDirty = true;
    }
  }

  private moldSandFoundation(wx: number, wz: number, kind: BuildableKind, syncNow = true): void {
    const m = this.metrics;
    const centerY = this.effectiveGroundY(wx, wz);
    if (centerY < m.waterLevel - 0.55) return; // Don't pull deep underwater seabed up
    const isLarge =
      kind === 'castle_fort' ||
      kind === 'brick_house' ||
      kind === 'stone_chapel' ||
      kind === 'wood_cabin' ||
      kind === 'beach_cabana';
    const isSandArch = this.isUnifiedSandKind(kind);
    const radius = isLarge ? 2.55 : isSandArch ? 2.15 : 1.35;
    const targetY = centerY + (isSandArch ? 0.04 : 0.0);

    const minX = -m.halfW;
    const minZ = m.minZ;
    const u0 = THREE.MathUtils.clamp((wx - radius - minX) / m.width, 0, 1);
    const u1 = THREE.MathUtils.clamp((wx + radius - minX) / m.width, 0, 1);
    const v0 = THREE.MathUtils.clamp((wz - radius - minZ) / m.depth, 0, 1);
    const v1 = THREE.MathUtils.clamp((wz + radius - minZ) / m.depth, 0, 1);
    const ix0 = Math.max(0, Math.floor(u0 * (EROSION_GRID_SIZE - 1)));
    const ix1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(u1 * (EROSION_GRID_SIZE - 1)));
    const iz0 = Math.max(0, Math.floor(v0 * (EROSION_GRID_SIZE - 1)));
    const iz1 = Math.min(EROSION_GRID_SIZE - 1, Math.ceil(v1 * (EROSION_GRID_SIZE - 1)));
    const r2 = radius * radius;
    let changed = false;
    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        // Soft natural cosine-like blend (zero blocky square pad ridge!)
        const dNorm = Math.sqrt(d2) / radius;
        const smoothFall = Math.pow(1 - dNorm, 1.85);
        const blend = isSandArch ? smoothFall * 0.72 : smoothFall * 0.38;
        const idx = row + ix;
        const base = groundHeightAt(px, pz, m, this.landscape) - this.sandErosionAt(px, pz);
        const curY = base + this.terrainOffset[idx];
        const moundLift = isSandArch ? smoothFall * (isLarge ? 0.14 : 0.08) : 0.0;
        const nextY = THREE.MathUtils.lerp(curY, targetY, blend) + moundLift;
        const desiredOff = THREE.MathUtils.clamp(nextY - base, -2.55, 2.35);
        if (Math.abs(desiredOff - this.terrainOffset[idx]) > 0.002) {
          this.terrainOffset[idx] = desiredOff;
          changed = true;
        }
      }
    }
    if (this.voxelSand?.isFullTerrain()) {
      const moundLift = isSandArch ? (isLarge ? 0.14 : 0.08) : 0.0;
      const vChanged = this.voxelSand.moldFoundation(
        wx,
        wz,
        radius,
        targetY,
        isSandArch ? 0.72 : 0.38,
        moundLift,
      );
      if (vChanged > 0 && syncNow) {
        this.rebuildDirtyVoxelChunks(32);
        this.sandErosionDirty = true;
        this.updateBeachGeometryFromErosion();
      }
      return;
    }
    if (changed && syncNow) {
      this.sandErosionDirty = true;
      this.updateBeachGeometryFromErosion();
      this.supportCheckDirty = true;
    }
  }

  private tryPlaceEmptyGridCell(cell: GridCellState, buildKind: BuildableKind): boolean {
    const spec = BUILD_CATALOG[buildKind];
    if (!spec) return false;
    const isFree = this.mode === 'sandbox';
    const cost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);

    // Birds, pelicans & controllable vehicles/boats ALWAYS spawn freely so they fly, cruise & drive smoothly!
    if (buildKind === 'bird' || buildKind === 'pelican' || isControllableVehicleKind(buildKind)) {
      if (!isFree && this.coins < cost) return false;
      if (!this.buildStrokePushed) {
        this.pushUndoState();
        this.buildStrokePushed = true;
      }
      this.coins -= cost;
      this.spawnFreeProp(buildKind, cell.x, cell.z, Math.random() * Math.PI * 2, this.placeScale, true);
      return false;
    }

    if (cell.kind !== 'empty') {
      // Allow seamless overlap stacking of identical stackable structures OR replacing collapsed rubble during brush/draw!
      if (cell.kind === buildKind && spec.stackable && cell.stackLevel < 3) {
        const stackCost = isFree ? 0 : Math.round(cost * 0.85);
        if (!isFree && this.coins < stackCost) return false;
        if (!this.buildStrokePushed) {
          this.pushUndoState();
          this.buildStrokePushed = true;
        }
        this.coins -= stackCost;
        cell.stackLevel += 1;
        cell.maxHp = getMaxHpForKind(buildKind, this.tools.shovel, cell.stackLevel);
        cell.hp = cell.maxHp;
        cell.erosion = 0;
        cell.collapsed = false;
        cell.fallProgress = 0;
        this.audio.playPropPlace(this.propSoundMaterial(buildKind));
        return true;
      }
      if (!cell.collapsed && cell.kind === buildKind) return false;
      if (!cell.collapsed && !isFree) return false;
    }
    if (!isFree && this.coins < cost) return false;

    const check = this.canPlaceAt(buildKind, cell.x, cell.z);
    if (!check.ok) {
      const gy0 = this.effectiveGroundY(cell.x, cell.z);
      const wy0 = this.waterHeightAt(cell.x, cell.z, this.elapsed);
      this.showBlockedHint(check.reason ?? 'Tidak bisa ditaruh di sini', cell.x, Math.max(gy0, wy0), cell.z);
      return false;
    }
    if (!this.buildStrokePushed) {
      this.pushUndoState();
      this.buildStrokePushed = true;
    }
    this.coins -= cost;
    const maxHp = getMaxHpForKind(buildKind, this.tools.shovel, 1);
    cell.kind = buildKind;
    cell.hp = maxHp;
    cell.maxHp = maxHp;
    cell.stackLevel = 1;
    cell.wetness = check.surface === 'water' ? 0.65 : 0;
    cell.wetHeight = 0;
    cell.waterStain = 0;
    cell.erosion = 0;
    cell.collapsed = false;
    cell.tiltAngle = 0;
    cell.tiltVel = 0;
    cell.fallProgress = 0;
    cell.hitShake = 0;
    cell.collapseStyle = pickRandomCollapseStyle(buildKind);
    cell.collapseDirX = (Math.random() - 0.5) * 1.4;
    cell.collapseSeed = Math.random() * 100;
    cell.wavePushX = 0;
    cell.wavePushZ = 0;
    cell.wavePushVx = 0;
    cell.wavePushVz = 0;
    cell.permPushX = 0;
    cell.permPushZ = 0;
    cell.permTiltX = 0;
    cell.permTiltZ = 0;
    cell.permRotY = 0;
    cell.toppled = false;
    cell.offsetY = 0;
    cell.vy = 0;
    cell.vTiltX = 0;
    cell.vTiltZ = 0;
    cell.burial = 0;
    cell.isAirborne = false;
    cell.suspended = false;
    cell.moundRise = 1;
    if (check.surface === 'sand' && this.needsSandFoundation(buildKind)) {
      this.moldSandFoundation(cell.x, cell.z, buildKind, true);
    }
    const y = this.effectiveGroundY(cell.x, cell.z);
    this.spawnPlacementEffect(cell.x, y, cell.z, buildKind, check.surface === 'water', 1.0);
    return true;
  }

  private applyBuildDragAtPointer(e: PointerEvent, isInitial: boolean): void {
    const buildKind = this.getActiveBuildKind();
    if (!buildKind) return;
    const spec = BUILD_CATALOG[buildKind];
    if (!spec) return;
    const isFree = this.mode === 'sandbox';
    const unitCost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);

    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);

    // ── GRID MODE (Draw line interpolation OR Scatter fill in radius) ──
    if (this.placementMode === 'grid') {
      const tileHits = this.raycaster.intersectObjects(Array.from(this.tileMeshes.values()), false);
      if (tileHits.length === 0) return;
      const cellId = tileHits[0].object.userData.cellId as string;
      const cell = this.grid.find((c) => c.id === cellId);
      if (!cell) return;

      const refreshSet = new Set<string>();
      if (this.buildBrushMode === 'draw') {
        const pts = this.lastDrawGrid
          ? this.bresenhamGridLine(this.lastDrawGrid.gx, this.lastDrawGrid.gz, cell.gx, cell.gz)
          : [{ gx: cell.gx, gz: cell.gz }];
        for (const p of pts) {
          const target = this.grid.find((c) => c.gx === p.gx && c.gz === p.gz);
          if (target && this.tryPlaceEmptyGridCell(target, buildKind)) {
            for (const nid of this.getNeighborIds(target)) refreshSet.add(nid);
          }
        }
        this.lastDrawGrid = { gx: cell.gx, gz: cell.gz };
      } else if (this.buildBrushMode === 'scatter') {
        const r = Math.max(0.9, this.brushRadius);
        const candidates = this.grid.filter(
          (c) => c.kind === 'empty' && Math.hypot(c.x - cell.x, c.z - cell.z) <= r,
        );
        // Randomly thin dense scatter sweeps so dragging feels natural
        for (const c of candidates) {
          if (!isInitial && c.id !== cell.id && Math.random() > 0.35) continue;
          if (!isFree && this.coins < unitCost) break;
          if (this.tryPlaceEmptyGridCell(c, buildKind)) {
            for (const nid of this.getNeighborIds(c)) refreshSet.add(nid);
          }
        }
      }
      if (refreshSet.size > 0) {
        this.refreshCellsVisual(Array.from(refreshSet));
        this.supportCheckDirty = true;
        this.emitHud();
      }
      return;
    }

    // ── FREE MODE (Constant-spacing auto-oriented Draw OR Radius Scatter) ──
    const hit = this.raycastBeach(e);
    if (!hit) return;

    if (this.buildBrushMode === 'draw') {
      const spacing = THREE.MathUtils.clamp(this.drawSpacing, 0.9, 3.2);
      if (isInitial || !this.lastDrawPos) {
        if (!isFree && this.coins < unitCost) return;
        if (!this.buildStrokePushed) {
          this.pushUndoState();
          this.buildStrokePushed = true;
        }
        this.coins -= unitCost;
        const rotRad = (this.placeRotation * Math.PI) / 180;
        this.spawnFreeProp(buildKind, hit.x, hit.z, rotRad, this.placeScale, true);
        this.lastDrawPos = { x: hit.x, z: hit.z };
        this.emitHud();
      } else {
        const dx = hit.x - this.lastDrawPos.x;
        const dz = hit.z - this.lastDrawPos.z;
        const dist = Math.hypot(dx, dz);
        if (dist >= spacing) {
          const steps = Math.min(10, Math.floor(dist / spacing));
          const rotY = Math.atan2(dx, dz);
          for (let s = 1; s <= steps; s++) {
            if (!isFree && this.coins < unitCost) break;
            const t = (s * spacing) / dist;
            const px = this.lastDrawPos.x + dx * t;
            const pz = this.lastDrawPos.z + dz * t;
            if (!this.buildStrokePushed) {
              this.pushUndoState();
              this.buildStrokePushed = true;
            }
            this.coins -= unitCost;
            this.spawnFreeProp(buildKind, px, pz, rotY, this.placeScale, s === steps);
          }
          const adv = Math.min(dist, steps * spacing) / dist;
          this.lastDrawPos = {
            x: this.lastDrawPos.x + dx * adv,
            z: this.lastDrawPos.z + dz * adv,
          };
          this.emitHud();
        }
      }
    } else if (this.buildBrushMode === 'scatter') {
      const minStep = Math.max(0.75, this.brushRadius * 0.42);
      if (!isInitial && this.lastScatterPos && Math.hypot(hit.x - this.lastScatterPos.x, hit.z - this.lastScatterPos.z) < minStep) {
        return;
      }
      this.lastScatterPos = { x: hit.x, z: hit.z };
      const count = isInitial ? 3 : 2;
      let placed = 0;
      for (let i = 0; i < count; i++) {
        if (!isFree && this.coins < unitCost) break;
        const a = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * this.brushRadius * 0.85;
        const px = hit.x + Math.cos(a) * rad;
        const pz = hit.z + Math.sin(a) * rad;
        if (!this.buildStrokePushed) {
          this.pushUndoState();
          this.buildStrokePushed = true;
        }
        this.coins -= unitCost;
        const rot = Math.random() * Math.PI * 2;
        const scl = THREE.MathUtils.clamp(this.placeScale * (0.86 + Math.random() * 0.28), 0.6, 1.6);
        this.spawnFreeProp(buildKind, px, pz, rot, scl, i === 0);
        placed++;
      }
      if (placed > 0) this.emitHud();
    }
  }

  // --- Frame Updates ---
  private updateAtmosphere(dt: number): void {
    // Smooth 24-hour clock (0..1 = 00:00..24:00), day counter & optional auto-season rotation
    if (this.autoTimeCycle && this.timeSpeed > 0 && this.phase !== 'paused' && !this.sunCustom) {
      const prevClock = this.timeCycleClock;
      this.timeCycleClock = (this.timeCycleClock + (dt * this.timeSpeed) / 120) % 1.0;
      if (this.timeCycleClock < prevClock) {
        // Passed midnight -> new day!
        this.dayCount += 1;
        if (this.autoSeason) {
          const seasons: Season[] = ['spring', 'summer', 'autumn', 'winter'];
          this.season = seasons[(seasons.indexOf(this.season) + 1) % seasons.length];
        }
      }
      const prevTime = this.timeOfDay;
      const nextTime: TimeOfDay = getTimeOfDayFromClock(this.timeCycleClock);
      if (nextTime !== prevTime) {
        this.timeOfDay = nextTime;
        this.emitHud();
      }
    }

    // Active reminder quiet banner timer
    if (this.activeReminderTimer > 0) {
      this.activeReminderTimer -= dt;
      if (this.activeReminderTimer <= 0) {
        this.activeReminderLabel = null;
        this.emitHud();
      }
    }

    // Evaluate scheduled time/weather reminders
    if (this.remindersEnabled && this.phase !== 'paused' && this.phase !== 'idle') {
      const nowMins = Math.floor(this.timeCycleClock * 1440);
      for (const rem of this.weatherReminders) {
        if (!rem.enabled || rem.triggeredDay === this.dayCount) continue;
        const targetMins = rem.hour * 60 + rem.minute;
        if (nowMins >= targetMins && nowMins - targetMins < 18) {
          rem.triggeredDay = this.dayCount;
          this.activeReminderLabel = `${String(rem.hour).padStart(2, '0')}:${String(rem.minute).padStart(2, '0')} · ${rem.label}`;
          this.activeReminderTimer = 11;
          this.weatherMode = rem.weather;
          if (rem.weather === 'storm') this.lightningTimer = 2.2;
          this.audio.playWeatherChime();
          this.emitHud();
          break;
        }
      }
    }

    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];
    const k = Math.min(1, dt * (this.autoTimeCycle ? 0.65 : 2.8));

    this.currentSunColor.lerp(_color.setHex(tp.sunColor), k);
    this.currentFogColor.lerp(_color.setHex(tp.fogColor), k);
    this.getTargetWaterColors(_color, _color2);
    this.currentWaterColor.lerp(_color, k);
    this.currentDeepWaterColor.lerp(_color2, k);
    this.currentSkyTop.lerp(_color.setHex(tp.skyTop), k);
    this.currentSkyHorizon.lerp(_color.setHex(tp.skyHorizon), k);
    this.currentHemiSky.lerp(_color.setHex(tp.hemiSky), k);
    this.currentHemiGround.lerp(_color.setHex(tp.hemiGround), k);
    this.currentRimColor.lerp(_color.setHex(tp.rimColor), k);
    const sand = SAND_PALETTES[this.sandPalette];
    this.currentFoamColor.lerp(_color.setHex(tp.foamColor), k);
    this.currentSandTint.lerp(this.getTargetSandColor(sand.beachTint, 0.14), k);
    this.currentCastleSand.lerp(this.getTargetSandColor(sand.castleTint, 0.14), k);
    if (this.voxelSandMat) {
      this.voxelSandMat.color.copy(this.currentSandTint);
    }
    this.currentDarkSand.lerp(this.getTargetSandColor(sand.darkTint, 0.14), k);
    this.currentWetRingColor.lerp(_color.setHex(sand.wetRingTint), k);
    this.currentStrataTint.lerp(this.getTargetSandColor(sand.strataTint, 0.16), k);
    this.currentGrassTint.lerp(_color.setHex(sp.grassTint), k);
    this.currentFoliage.lerp(_color.setHex(sp.foliage), k);
    this.currentFoliageAlt.lerp(_color.setHex(sp.foliageAlt), k);
    this.currentRock.lerp(_color.setHex(sp.rockTint), k);
    this.currentParticleColor.lerp(_color.setHex(sp.particleColor), k);
    this.currentLanternGlow = THREE.MathUtils.lerp(this.currentLanternGlow, tp.lanternGlow, k);

    // Support custom interactive sun azimuth & elevation sliders OR automatic continuous sky arc!
    let targetSunX = tp.sunPos[0];
    let targetSunY = tp.sunPos[1];
    let targetSunZ = tp.sunPos[2];
    if (this.sunCustom) {
      const az = THREE.MathUtils.degToRad(this.sunAzimuth);
      const el = THREE.MathUtils.degToRad(this.sunElevation);
      const dist = 28;
      targetSunX = Math.cos(el) * Math.sin(az) * dist;
      targetSunY = Math.sin(el) * dist;
      targetSunZ = Math.cos(el) * Math.cos(az) * dist;
    } else if (this.autoTimeCycle) {
      [targetSunX, targetSunY, targetSunZ] = getSunArcPosition(this.timeCycleClock, this.season, this.dayCount);
    }
    this.sunLight.position.x = THREE.MathUtils.damp(this.sunLight.position.x, targetSunX, 1.8, dt);
    this.sunLight.position.y = THREE.MathUtils.damp(this.sunLight.position.y, targetSunY, 1.8, dt);
    this.sunLight.position.z = THREE.MathUtils.damp(this.sunLight.position.z, targetSunZ, 1.8, dt);
    // Live weather, seasonal climate bias, drifting wind gusts, humidity, fog boost, rain streaks & storm lightning!
    const seasonWindMul = this.season === 'winter' ? 1.24 : this.season === 'autumn' ? 1.14 : this.season === 'summer' ? 0.88 : 1.0;
    const seasonRainMul = this.season === 'winter' ? 1.18 : this.season === 'autumn' ? 1.12 : this.season === 'summer' ? 0.84 : 1.05;
    if (this.autoWeather) {
      this.weatherCycleTimer += dt;
      if (this.weatherCycleTimer >= 36) {
        this.weatherCycleTimer = 0;
        const curIdx = WEATHER_ORDER.indexOf(this.weatherMode);
        const nextMode = WEATHER_ORDER[(curIdx + 1) % WEATHER_ORDER.length];
        this.weatherMode = nextMode;
        if (nextMode === 'storm') this.lightningTimer = 2.6;
        this.showToast(`Cuaca berubah: ${WEATHER_LABELS[nextMode]}.`);
        this.emitHud();
      }
    }
    const wpLive = WEATHER_PRESETS[this.weatherMode];
    const gustWave =
      1 +
      Math.sin(this.elapsed * 0.65) * 0.24 +
      Math.sin(this.elapsed * 1.73 + 1.4) * 0.14;
    this.windAngle += Math.sin(this.elapsed * 0.08) * dt * 0.06;
    const targetWind = THREE.MathUtils.clamp(wpLive.windStrength * seasonWindMul * gustWave, 0.06, 1.42);
    this.windStrength = THREE.MathUtils.damp(this.windStrength, targetWind, 1.1, dt);
    this.windVecX = Math.sin(this.windAngle) * this.windStrength;
    this.windVecZ = Math.cos(this.windAngle) * this.windStrength;
    this.humidity = THREE.MathUtils.damp(this.humidity, wpLive.humidity, 0.85, dt);
    this.rainIntensity = THREE.MathUtils.damp(
      this.rainIntensity,
      Math.min(1, wpLive.rainIntensity * seasonRainMul),
      1.35,
      dt,
    );
    this.weatherDarken = THREE.MathUtils.damp(this.weatherDarken, wpLive.skyDarken, 0.9, dt);

    // Storm lightning flash & thunder audio!
    if (this.lightningFlash > 0) {
      this.lightningFlash = Math.max(0, this.lightningFlash - dt * 3.4);
    }
    if (this.weatherMode === 'storm') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningTimer = 4.6 + Math.random() * 6.2;
        this.lightningFlash = 1.0;
        this.audio.playThunder(0.18 + Math.random() * 0.58);
        this.camera.position.x += (Math.random() - 0.5) * 0.1;
        this.camera.position.y += (Math.random() - 0.5) * 0.06;
      }
    }

    // Overcast darkening + storm lightning pulse on scene lights & fog
    const weatherSunMul = 1.0 - this.weatherDarken * 0.56;
    const weatherHemiMul = 1.0 - this.weatherDarken * 0.28;
    this.sunLight.intensity =
      THREE.MathUtils.damp(this.sunLight.intensity, tp.sunIntensity * weatherSunMul, 1.4, dt) +
      this.lightningFlash * 2.6;
    this.hemiLight.intensity =
      THREE.MathUtils.damp(this.hemiLight.intensity, tp.hemiIntensity * weatherHemiMul, 2.2, dt) +
      this.lightningFlash * 1.15;
    this.fog.density = THREE.MathUtils.damp(this.fog.density, tp.fogDensity + wpLive.fogBoost, 1.6, dt);

    // Animate 3D wind-slanted rain streaks scaled to live diorama dimensions, ground/roof aware & draw-range culled
    if (this.rainLines && this.rainGeo && this.rainMat && this.rainPositions && this.rainSeeds) {
      const showRain = this.rainIntensity > 0.03;
      this.rainLines.visible = showRain;
      if (showRain) {
        const mEnv = this.metrics;
        const halfSpanX = mEnv.halfW + 3.0;
        const spanX = halfSpanX * 2;
        const halfSpanZ = mEnv.depth * 0.5 + 3.0;
        const spanZ = halfSpanZ * 2;
        const minSpanZ = mEnv.minZ - 3.0;
        const maxSpanZ = mEnv.maxZ + 3.0;
        this.rainMat.opacity = Math.min(0.68, this.rainIntensity * 0.56);
        const rCount = this.rainSeeds.length / 3;
        const fallSpeed = 14 + this.rainIntensity * 11;
        // Single consistent slant factor shared between streak visual vector and drift velocity
        const slantX = this.windVecX * 0.42;
        const slantZ = this.windVecZ * 0.42;
        const streakLen = 0.65 + this.rainIntensity * 0.75;
        const activeDrops = Math.floor(rCount * Math.min(1, 0.35 + this.rainIntensity * 0.65));
        const keepObs = this.worldObstacles.find((o) => o.kind === 'keep' && o.solid);
        const keepHW = keepObs ? (keepObs.halfW ?? keepObs.radius) * 0.92 : 0;
        const keepHD = keepObs ? (keepObs.halfD ?? keepObs.radius) * 0.92 : 0;
        let outIdx = 0;
        for (let i = 0; i < activeDrops; i++) {
          let rx = this.rainSeeds[i * 3];
          let ry = this.rainSeeds[i * 3 + 1];
          let rz = this.rainSeeds[i * 3 + 2];
          ry -= fallSpeed * dt;
          rx += slantX * fallSpeed * dt;
          rz += slantZ * fallSpeed * dt;
          const groundStop = this.effectiveGroundY(rx, rz);
          const insideKeepRoof =
            keepObs &&
            Math.abs(rx - keepObs.x) < keepHW &&
            Math.abs(rz - keepObs.z) < keepHD &&
            ry < keepObs.baseY + 4.8;
          if (ry < groundStop || insideKeepRoof) {
            ry = 14 + Math.random() * 6;
            rx = (Math.random() - 0.5) * spanX;
            rz = minSpanZ + Math.random() * spanZ;
          }
          if (rx > halfSpanX) rx -= spanX;
          else if (rx < -halfSpanX) rx += spanX;
          if (rz > maxSpanZ) rz -= spanZ;
          else if (rz < minSpanZ) rz += spanZ;
          this.rainSeeds[i * 3] = rx;
          this.rainSeeds[i * 3 + 1] = ry;
          this.rainSeeds[i * 3 + 2] = rz;
          this.rainPositions[outIdx * 6] = rx;
          this.rainPositions[outIdx * 6 + 1] = ry;
          this.rainPositions[outIdx * 6 + 2] = rz;
          this.rainPositions[outIdx * 6 + 3] = rx - slantX * streakLen;
          this.rainPositions[outIdx * 6 + 4] = ry + streakLen;
          this.rainPositions[outIdx * 6 + 5] = rz - slantZ * streakLen;
          outIdx++;
        }
        this.rainGeo.setDrawRange(0, outIdx * 2);
        (this.rainGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;

        this.rainRippleTimer -= dt;
        if (this.rainRippleTimer <= 0) {
          this.rainRippleTimer = Math.max(0.05, 0.2 - this.rainIntensity * 0.13);
          const rx = (Math.random() - 0.5) * (mEnv.halfW * 1.85);
          const shoreAtX = this.shorelineZAt(rx, this.elapsed);
          const rz = shoreAtX + 0.35 + Math.random() * Math.max(0.8, mEnv.maxZ - shoreAtX - 0.9);
          // Ocean water raindrop splash + ripple ring strictly seaward of the live curved shoreline
          if (rz < mEnv.maxZ - 0.5 && this.waterHeightAt(rx, rz, this.elapsed) > this.effectiveGroundY(rx, rz) + 0.04) {
            this.spawnWaterRipple(rx, rz, 0.45 + Math.random() * 0.48);
            this.spawnBurst(rx, this.waterHeightAt(rx, rz, this.elapsed) + 0.05, rz, 0xe8f6ff, 1);
          }
          // Sand ground rain splash (wetness is already applied continuously by updateWetnessTexture rainSandAdd)
          const sx = (Math.random() - 0.5) * (mEnv.halfW * 1.85);
          const sandShoreZ = this.shorelineZAt(sx, this.elapsed);
          const sz = mEnv.minZ + 0.8 + Math.random() * Math.max(0.8, sandShoreZ - mEnv.minZ - 0.2);
          const inKeep =
            keepObs && Math.abs(sx - keepObs.x) < keepHW && Math.abs(sz - keepObs.z) < keepHD;
          if (!inKeep && Math.random() < 0.72) {
            const sgy = this.effectiveGroundY(sx, sz);
            this.spawnBurst(sx, sgy + 0.06, sz, 0xe2f0f8, 1);
          }
        }

        // Rain splashes & progressive wetness on buildings, roofs & props (zero-allocation random probe!)
        this.rainPropSplashTimer -= dt;
        if (this.rainPropSplashTimer <= 0) {
          this.rainPropSplashTimer = Math.max(0.08, 0.24 - this.rainIntensity * 0.14);
          const gridLen = this.grid.length;
          if (gridLen > 0) {
            for (let attempt = 0; attempt < 12; attempt++) {
              const pick = this.grid[Math.floor(Math.random() * gridLen)];
              if (pick.kind !== 'empty' && !pick.collapsed) {
                const px = pick.x + pick.permPushX + (Math.random() - 0.5) * 0.8;
                const pz = pick.z + pick.permPushZ + (Math.random() - 0.5) * 0.8;
                const py = this.effectiveGroundY(px, pz) + 0.75 + Math.random() * 0.7;
                pick.wetness = Math.min(1.0, pick.wetness + this.rainIntensity * 0.08);
                pick.wetHeight = Math.max(pick.wetHeight, 0.88);
                this.spawnBurst(px, py, pz, 0xeef7ff, 1);
                break;
              }
            }
          }
          if (this.freeProps.length > 0 && Math.random() < 0.75) {
            const fp = this.freeProps[Math.floor(Math.random() * this.freeProps.length)];
            fp.wetness = Math.min(1.0, fp.wetness + this.rainIntensity * 0.08);
            this.spawnBurst(fp.x, fp.y + 0.45, fp.z, 0xeef7ff, 1);
          }
        }
      }
    }

    // Animate blowing wind streaks & sand wisps sweeping across water, sand & plants
    if (this.windLines && this.windGeo && this.windMat && this.windPositions && this.windSeeds) {
      const showWind = this.windStrength > 0.34;
      this.windLines.visible = showWind;
      if (showWind) {
        const wAmt = THREE.MathUtils.clamp((this.windStrength - 0.34) / 0.75, 0, 1);
        this.windMat.opacity = wAmt * 0.32;
        const wCount = this.windSeeds.length / 3;
        const wSpeed = 6.5 + this.windStrength * 14.5;
        const dx = Math.sin(this.windAngle);
        const dz = Math.cos(this.windAngle);
        const streakLen = 1.1 + wAmt * 2.1;
        const active = Math.floor(wCount * (0.28 + wAmt * 0.72));
        for (let i = 0; i < wCount; i++) {
          if (i >= active) {
            this.windPositions[i * 6 + 1] = -99;
            this.windPositions[i * 6 + 4] = -99;
            continue;
          }
          let wx = this.windSeeds[i * 3] + dx * wSpeed * dt;
          let wy = this.windSeeds[i * 3 + 1] + Math.sin(this.elapsed * 3.2 + i) * dt * 0.85;
          let wz = this.windSeeds[i * 3 + 2] + dz * wSpeed * dt;
          if (wx > 16) wx -= 32;
          else if (wx < -16) wx += 32;
          if (wz > 14) wz -= 28;
          else if (wz < -14) wz += 28;
          this.windSeeds[i * 3] = wx;
          this.windSeeds[i * 3 + 1] = wy;
          this.windSeeds[i * 3 + 2] = wz;
          this.windPositions[i * 6] = wx;
          this.windPositions[i * 6 + 1] = wy;
          this.windPositions[i * 6 + 2] = wz;
          this.windPositions[i * 6 + 3] = wx - dx * streakLen;
          this.windPositions[i * 6 + 4] = wy - Math.sin(this.elapsed * 2 + i) * 0.12;
          this.windPositions[i * 6 + 5] = wz - dz * streakLen;
        }
        (this.windGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      }
    }

    // Sustained high wind causes ALL plants/trees to gradually bend flat downwind ('rebahan') & shed leaves into beach trash!
    if (this.windStrength > 0.52) {
      const targetBend = THREE.MathUtils.clamp((this.windStrength - 0.52) / 0.62, 0, 1);
      this.sustainedWindBend = THREE.MathUtils.damp(this.sustainedWindBend, targetBend, 0.38, dt);
    } else {
      this.sustainedWindBend = THREE.MathUtils.damp(this.sustainedWindBend, 0, 0.55, dt);
    }
    if (this.windStrength > 0.58 && this.phase !== 'paused') {
      this.windLeafShedTimer -= dt;
      if (this.windLeafShedTimer <= 0) {
        this.windLeafShedTimer = Math.max(0.28, 1.35 - this.windStrength * 0.92);
        const plantObs = this.worldObstacles.filter((o) => o.kind === 'palm' || o.kind === 'shrub');
        if (plantObs.length > 0 && this.beachTrash.length < 140) {
          const src = plantObs[Math.floor(Math.random() * plantObs.length)];
          const py = this.effectiveGroundY(src.x, src.z) + (src.kind === 'palm' ? 3.2 : 0.65);
          this.spawnBeachTrash(src.x + this.windVecX * 0.45, py, src.z + this.windVecZ * 0.45, 'leaf', 1, 2.2 + this.windStrength * 1.4);
        }
      }
    }

    this.explorerBaseFogDensity = this.fog.density;
    this.syncAtmosphereUniforms();

    const lampMood = Math.min(1.0, this.currentLanternGlow + this.weatherDarken * 0.62);
    const rainExtinguishMul = Math.max(0, 1 - this.rainIntensity * 0.88);
    let cellById: Map<string, (typeof this.grid)[number]> | null = null;
    this.placedMap.forEach((rec, cellId) => {
      if (!rec.visual.lanternLight) return;
      if (!cellById) {
        cellById = new Map();
        for (let gi = 0; gi < this.grid.length; gi++) {
          const gc = this.grid[gi];
          if (gc.kind !== 'empty') cellById.set(gc.id, gc);
        }
      }
      const cell = cellById.get(cellId);
      const extinguished = !!cell && (cell.collapsed || cell.wetness > 0.72 || cell.erosion > 0.45);
      let glowFrac = 0;
      let flickScale = 1.0;
      if (cell?.kind === 'campfire' || cell?.kind === 'tiki_torch') {
        const isTorch = cell.kind === 'tiki_torch';
        const flicker =
          (isTorch ? 1.75 : 1.9) +
          Math.sin(this.elapsed * 11.5 + cell.gx * 1.7) * 0.32 +
          Math.cos(this.elapsed * 7.2 + cell.gz) * 0.18;
        const litVal = extinguished ? 0 : Math.max(0.45, lampMood) * flicker * rainExtinguishMul;
        rec.visual.lanternLight.intensity = litVal;
        glowFrac = extinguished ? 0 : Math.min(0.68, (0.28 + lampMood * 0.42) * rainExtinguishMul);
        flickScale = 0.92 + (flicker - 1.5) * 0.22;
        if (rec.visual.flameMeshes) {
          const fVis = !extinguished && rainExtinguishMul > 0.08;
          const leanX = THREE.MathUtils.clamp(this.windVecZ * 0.36, -0.34, 0.34);
          const leanZ = THREE.MathUtils.clamp(-this.windVecX * 0.36, -0.34, 0.34);
          for (let fi = 0; fi < rec.visual.flameMeshes.length; fi++) {
            const fm = rec.visual.flameMeshes[fi];
            fm.visible = fVis;
            if (fVis) {
              const fy = rainExtinguishMul * (0.86 + Math.sin(this.elapsed * (12.4 + fi * 2.1) + cell.gx) * 0.14);
              const fx = 0.92 + Math.cos(this.elapsed * (9.5 + fi) + cell.gz) * 0.09;
              fm.scale.set(fx, Math.max(0.2, fy), fx);
              fm.rotation.set(
                leanX + Math.sin(this.elapsed * 9.0 + fi + cell.gx) * 0.06,
                0,
                leanZ + Math.cos(this.elapsed * 8.2 + fi + cell.gz) * 0.06,
              );
            }
          }
        }
        if (!extinguished && rainExtinguishMul > 0.16 && this.phase !== 'paused') {
          const emitX = cell.x + cell.permPushX;
          const emitZ = cell.z + cell.permPushZ;
          const gyEmit = this.effectiveGroundY(emitX, emitZ);
          if (Math.random() < dt * (isTorch ? 1.9 : 2.8)) {
            this.spawnSmokeWisp(emitX, gyEmit + (isTorch ? 2.18 : 0.62), emitZ, isTorch ? 0.68 : 1.0);
          }
          if (Math.random() < dt * (isTorch ? 1.4 : 2.2)) {
            this.spawnEmberSpark(emitX, gyEmit + (isTorch ? 2.02 : 0.48), emitZ);
          }
        }
      } else if (cell?.kind === 'stone_lantern') {
        const breath = 1.0 + Math.sin(this.elapsed * 3.1 + cell.gx * 1.3 + cell.gz) * 0.08;
        rec.visual.lanternLight.intensity = extinguished ? 0 : Math.max(0.22, lampMood) * 2.35 * breath;
        glowFrac = extinguished ? 0 : Math.min(0.58, lampMood * 0.56);
        flickScale = breath;
      } else if (cell?.kind === 'mini_lighthouse') {
        rec.visual.lanternLight.intensity = extinguished ? 0 : Math.max(0.4, lampMood) * 3.4;
        glowFrac = extinguished ? 0 : Math.min(0.64, lampMood * 0.62 + this.weatherDarken * 0.18);
        if (rec.visual.beamPivot) {
          rec.visual.beamPivot.rotation.y += dt * 0.85;
          const beamWeatherAdd = this.weatherDarken * 0.24 + this.rainIntensity * 0.14;
          const beamOp = extinguished
            ? 0
            : Math.min(
                0.42,
                (this.timeOfDay === 'night'
                  ? 0.26
                  : this.timeOfDay === 'sunset'
                    ? 0.16
                    : this.timeOfDay === 'morning'
                      ? 0.06
                      : 0) + beamWeatherAdd,
              );
          const spotI = extinguished
            ? 0
            : Math.min(
                42,
                (this.timeOfDay === 'night'
                  ? 26
                  : this.timeOfDay === 'sunset'
                    ? 14
                    : this.timeOfDay === 'morning'
                      ? 6
                      : 0) +
                  beamWeatherAdd * 36,
              );
          for (const ch of rec.visual.beamPivot.children) {
            if ((ch as THREE.Mesh).isMesh) {
              const sm = (ch as THREE.Mesh).material as THREE.ShaderMaterial;
              if (sm.uniforms?.uOpacity) sm.uniforms.uOpacity.value = beamOp;
            } else if ((ch as THREE.SpotLight).isSpotLight) {
              (ch as THREE.SpotLight).intensity = spotI;
            }
          }
        }
      } else {
        rec.visual.lanternLight.intensity = extinguished ? 0 : Math.max(0.2, lampMood) * 2.15;
        glowFrac = extinguished ? 0 : Math.min(0.55, lampMood * 0.52);
      }
      if (rec.visual.glowHalos) {
        for (const h of rec.visual.glowHalos) {
          const hm = h.material as THREE.SpriteMaterial;
          hm.opacity = glowFrac;
          h.visible = glowFrac > 0.02;
          const base = (h.userData.baseHaloSize as number) || 1.2;
          const sz = base * flickScale;
          h.scale.set(sz, sz, 1);
        }
      }
    });
  }

  private updateLivingWorld(dt: number): void {
    const m = this.metrics;
    const radius = Math.max(m.width, m.depth) * 0.5;

    // Gentle turntable orbit on title screen
    if (this.phase === 'idle' && this.idleOrbitActive) {
      const r = radius * 1.65;
      const angle = this.elapsed * 0.14;
      this.camera.position.x = Math.sin(angle) * r;
      this.camera.position.z = Math.cos(angle) * r;
      this.camera.position.y = radius * 0.85 + Math.sin(this.elapsed * 0.35) * 0.5;
      this.controls.target.set(0, 0.5, 0.4);
    }
    if (!this.explorer.active || this.explorer.cameraView === 'orbit') {
      // Smooth damped WASD horizontal diorama panning + Q/E orbit yaw when not in explorer or driving a vehicle
      const canCamKeys =
        !this.explorer.active &&
        !this.isDraggingObject &&
        !this.isWaterDragging &&
        this.phase !== 'idle' &&
        this.phase !== 'gameover';
      let targetYawVel = 0;
      let targetPanX = 0;
      let targetPanZ = 0;
      if (canCamKeys) {
        const isVehicleDriving =
          (this.selectedObjRef?.source === 'free' &&
            this.freeProps.some((p) => p.id === this.selectedObjRef?.id && isControllableVehicleKind(p.kind))) ||
          (this.selectedObjRef?.source === 'cell' &&
            (() => {
              const c = this.gridById.get(this.selectedObjRef.id);
              return Boolean(c && c.kind !== 'empty' && isControllableVehicleKind(c.kind));
            })());
        const yawInput = (this.keysDown.has('KeyQ') ? 1 : 0) - (this.keysDown.has('KeyE') ? 1 : 0);
        targetYawVel = yawInput * 1.45;
        if (!isVehicleDriving) {
          const fwdIn = (this.keysDown.has('KeyW') ? 1 : 0) - (this.keysDown.has('KeyS') ? 1 : 0);
          const rightIn = (this.keysDown.has('KeyD') ? 1 : 0) - (this.keysDown.has('KeyA') ? 1 : 0);
          if (fwdIn !== 0 || rightIn !== 0) {
            const fx = this.controls.target.x - this.camera.position.x;
            const fz = this.controls.target.z - this.camera.position.z;
            const fLen = Math.hypot(fx, fz) || 1;
            const nfx = fx / fLen;
            const nfz = fz / fLen;
            const nrx = -nfz;
            const nrz = nfx;
            const camDist = this.camera.position.distanceTo(this.controls.target);
            const panSpeed = THREE.MathUtils.clamp(camDist * 0.65, 6.0, 22.0);
            const moveLen = Math.hypot(fwdIn, rightIn) || 1;
            targetPanX = ((nfx * fwdIn + nrx * rightIn) / moveLen) * panSpeed;
            targetPanZ = ((nfz * fwdIn + nrz * rightIn) / moveLen) * panSpeed;
          }
        }
      }
      const damp = 1 - Math.exp(-Math.min(0.05, dt) * 9.5);
      this.camYawVel = THREE.MathUtils.lerp(this.camYawVel, targetYawVel, damp);
      this.camPanVelX = THREE.MathUtils.lerp(this.camPanVelX, targetPanX, damp);
      this.camPanVelZ = THREE.MathUtils.lerp(this.camPanVelZ, targetPanZ, damp);
      if (Math.abs(this.camYawVel) > 0.002) {
        const yawAngle = this.camYawVel * dt;
        const offX = this.camera.position.x - this.controls.target.x;
        const offZ = this.camera.position.z - this.controls.target.z;
        const cosY = Math.cos(yawAngle);
        const sinY = Math.sin(yawAngle);
        this.camera.position.x = this.controls.target.x + offX * cosY + offZ * sinY;
        this.camera.position.z = this.controls.target.z - offX * sinY + offZ * cosY;
      }
      if (Math.abs(this.camPanVelX) > 0.005 || Math.abs(this.camPanVelZ) > 0.005) {
        const mx = this.camPanVelX * dt;
        const mz = this.camPanVelZ * dt;
        this.camera.position.x += mx;
        this.camera.position.z += mz;
        this.controls.target.x += mx;
        this.controls.target.z += mz;
      }
      this.controls.update();
      this.clampCameraTarget();
    }

    // Animate 4-character living beach cast with daily routines, surfing, swimming & bad-weather shelter
    if (this.girlChar) this.animateBeachNpc('girlA', this.girlChar, 0, 1.8, 4.8, 0, dt);
    if (this.girlChar2) this.animateBeachNpc('girlB', this.girlChar2, 1, -4.8, -1.8, 6, dt);
    if (this.boyChar) this.animateBeachNpc('boyA', this.boyChar, 2, -1.2, 2.2, 3.2, dt);
    if (this.friendChar) this.animateBeachNpc('boyB', this.friendChar, 3, -3.4, 0.4, 9.5, dt);

    // Update playable beach explorer with camera-relative controls, wave drift & splashes
    if (this.explorer.active) {
      let ix = this.explorerTouchMove.x;
      let iz = this.explorerTouchMove.z;
      if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) iz += 1;
      if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) iz -= 1;
      if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) ix += 1;
      if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) ix -= 1;
      ix = THREE.MathUtils.clamp(ix, -1, 1);
      iz = THREE.MathUtils.clamp(iz, -1, 1);
      const isRun = this.keysDown.has('ShiftLeft') || this.keysDown.has('ShiftRight');

      let moveX = 0;
      let moveZ = 0;
      if (ix !== 0 || iz !== 0) {
        this.camera.getWorldDirection(this._camFwd);
        this._camFwd.y = 0;
        if (this._camFwd.lengthSq() > 0.0001) this._camFwd.normalize();
        else this._camFwd.set(0, 0, -1);
        this._camRight.set(-this._camFwd.z, 0, this._camFwd.x);
        moveX = this._camFwd.x * iz + this._camRight.x * ix;
        moveZ = this._camFwd.z * iz + this._camRight.z * ix;
        const ml = Math.hypot(moveX, moveZ);
        if (ml > 0.001) {
          moveX /= ml;
          moveZ /= ml;
        }
      }

      const flow = this.getWaterFlowAt(this.explorer.x, this.explorer.z);
      const darkness = THREE.MathUtils.clamp(
        this.currentLanternGlow + this.weatherDarken * 0.65,
        0,
        1,
      );
      this._expPrevPos.set(this.explorer.x, this.explorer.y, this.explorer.z);
      this.explorer.update(
        dt,
        moveX,
        moveZ,
        isRun,
        this.windStrength,
        this.windVecX,
        darkness,
        { halfW: m.halfW, minZ: m.minZ, maxZ: m.maxZ },
        (ex, ez) => this.effectiveGroundY(ex, ez),
        (ex, ez) => this.waterHeightAt(ex, ez, this.elapsed),
        flow.fx * 0.28,
        flow.fz * 0.28,
        {
          onStepDust: (ex, ey, ez) => {
            this.stampSandFootprint(ex, ez, this.explorer.yaw);
            this.spawnSandDust(ex, ey, ez, 0.32, 2);
          },
          onWaterSplash: (ex, ey, ez, pwr) => {
            this.spawnSplashPlume(ex, ey, ez, pwr);
            this.spawnWaterRipple(ex, ez, 0.9 + pwr * 0.9);
          },
          onDiveBubble: (ex, ey, ez) => {
            this.spawnBurst(ex, ey, ez, 0xcffafe, 3);
          },
          onSandPlay: (ex, ey, ez) => {
            this.sculptTerrainCircle(ex, ez, 0.65, 0.048);
            this.updateBeachGeometryFromErosion();
            this.spawnSandDust(ex, ey + 0.05, ez, 0.55, 4);
            this.audio.playScoop(true);
          },
          onBallKick: (ex, ey, ez, dirX, dirZ) => {
            let ball = this.freeProps.find(
              (fp) => fp.kind === 'beach_ball' && Math.hypot(fp.x - ex, fp.z - ez) < 2.8,
            );
            if (!ball) {
              ball = this.spawnFreeProp('beach_ball', ex, ez, 0, 1.0, false, true) ?? undefined;
            }
            if (ball) {
              ball.y = Math.max(ball.y, ey);
              ball.vx = dirX * 5.8;
              ball.vz = dirZ * 5.8;
              ball.vy = 3.8;
              ball.isAirborne = true;
              ball.suspended = false;
              this.audio.playBallBounce(0.95);
            }
          },
          onSurfCarve: (ex, ey, ez, spd) => {
            this.spawnSplashPlume(ex, ey, ez, Math.min(0.9, 0.25 + spd * 0.08));
            this.spawnWaterRipple(ex, ez, 0.85);
            if (Math.random() < 0.25) this.audio.playSurfCarve();
          },
        },
      );

      // Solid structures (keep, rocks, lighthouse, palms, walls, towers) block the explorer
      if (this.resolveExplorerCollisions()) {
        this.explorer.group.position.x = this.explorer.x;
        this.explorer.group.position.z = this.explorer.z;
      }

      // Auto-collect ALL nearby collectible items seamlessly as explorer walks/swims/dives/surfs!
      for (let ci = this.collectibles.length - 1; ci >= 0; ci--) {
        const col = this.collectibles[ci];
        const dist = Math.hypot(col.mesh.position.x - this.explorer.x, col.mesh.position.z - this.explorer.z);
        if (dist < 1.85) {
          this.collectItem(col);
          this.explorer.pickups += 1;
        }
      }

      // First-person & Third-person camera POVs
      if (this.explorer.cameraView === 'first' && this.phase !== 'idle') {
        const eye = this._expPrevPos;
        this.explorer.getEyeWorldPosition(eye);
        const bob = this.explorer.speed > 0.4 && this.explorer.grounded ? Math.sin(this.elapsed * 11) * 0.028 : 0;
        this.camera.position.set(eye.x, eye.y + bob, eye.z);
        this.explorer.yaw = this.explorerLookYaw;
        const lookDist = 6.0;
        const cosP = Math.cos(this.explorerLookPitch);
        const lx = this.camera.position.x + Math.sin(this.explorerLookYaw) * cosP * lookDist;
        const ly = this.camera.position.y - Math.sin(this.explorerLookPitch) * lookDist;
        const lz = this.camera.position.z + Math.cos(this.explorerLookYaw) * cosP * lookDist;
        this.controls.target.set(lx, ly, lz);
        this.camera.lookAt(lx, ly, lz);
        if (this.explorer.isDiving) {
          this.fog.density = Math.max(this.explorerBaseFogDensity, 0.095);
        }
      } else if (this.explorer.cameraView === 'third' && this.phase !== 'idle') {
        this.explorerCamDistCur = THREE.MathUtils.damp(this.explorerCamDistCur, this.explorerCamDist, 8, dt);
        const tx = this.explorer.x;
        const ty = this.explorer.y + 0.85;
        const tz = this.explorer.z;
        const cosP = Math.cos(this.explorerLookPitch);
        const dirX = -Math.sin(this.explorerLookYaw) * cosP;
        const dirY = Math.sin(this.explorerLookPitch) + 0.12;
        const dirZ = -Math.cos(this.explorerLookYaw) * cosP;
        // Pull the camera in front of walls/keep/rocks so the character never disappears behind them
        let dist = this.explorerCamDistCur;
        for (let si = 1; si <= 14; si++) {
          const d = (si / 14) * this.explorerCamDistCur;
          const sx = tx + dirX * d;
          const sz = tz + dirZ * d;
          const sy = ty + dirY * d;
          if (this.explorerSolidAt(sx, sz, 0.25, sy) || sy < this.effectiveGroundY(sx, sz) + 0.2) {
            dist = Math.max(1.1, d - 0.35);
            break;
          }
        }
        const desiredX = tx + dirX * dist;
        const desiredZ = tz + dirZ * dist;
        const groundUnderCam = this.effectiveGroundY(desiredX, desiredZ);
        const desiredY = Math.max(groundUnderCam + 0.45, ty + dirY * dist);
        const camK = dist < this.explorerCamDistCur - 0.05 ? 18 : 9;
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, desiredX, camK, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, desiredY, camK, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, desiredZ, camK, dt);
        this.controls.target.set(tx, ty, tz);
        this.camera.lookAt(this.controls.target);
      } else if (this.explorer.cameraFollow && this.phase !== 'idle') {
        const dx = this.explorer.x - this._expPrevPos.x;
        const dy = this.explorer.y - this._expPrevPos.y;
        const dz = this.explorer.z - this._expPrevPos.z;
        this.controls.target.x += dx;
        this.controls.target.y += dy * 0.45;
        this.controls.target.z += dz;
        this.camera.position.x += dx;
        this.camera.position.y += dy * 0.45;
        this.camera.position.z += dz;
      }
      this.explorer.updateFirstPersonViewModel(this.camera, dt);
      this.explorerHudAccum += dt;
      if (this.explorerHudAccum >= 0.22) {
        this.explorerHudAccum = 0;
        this.emitHud();
      }
    }

    // Gentle continuous surf-zone coastal abrasion (physics: waves breaking in shallow unshielded zones!)
    if (this.phase !== 'idle' && this.phase !== 'paused') {
      this.surfAbrasionAccum += dt;
      if (this.surfAbrasionAccum >= 1.65) {
        this.surfAbrasionAccum = 0;
        const waveActivity = this.oceanChop + this.seaWaveSurgeBoost + this.rainIntensity * 0.35;
        if (waveActivity > 0.28) {
          const sx = (Math.random() - 0.5) * m.width * 0.84;
          const sz = this.shorelineZAt(sx, this.elapsed);
          if (sz > m.keepZ + 1.5 && sz < m.maxZ - 0.8) {
            this.erodeSandCircle(sx, sz + 0.15, 1.15, Math.min(0.022, waveActivity * 0.014));
          }
        }
      }
    }

    // Real optical WebGL Smart Tilt-Shift / DoF lens + smooth object focus-to-target lerp
    if (this.phase !== 'idle') {
      const expCam = this.explorer.active && this.explorer.cameraView !== 'orbit';
      // Close-up camera near plane (0.05 default, 0.04 first-person) prevents wall/castle clipping
      const wantNear = this.explorer.active && this.explorer.cameraView === 'first' ? 0.04 : 0.05;
      if (this.camera.near !== wantNear) {
        this.camera.near = wantNear;
        this.camera.updateProjectionMatrix();
      }
      if (this.focusAnimActive && !expCam) {
        const prevDist = this.camera.position.distanceTo(this.controls.target);
        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.focusTargetGoal.x, 7.5, dt);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.focusTargetGoal.y, 7.5, dt);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.focusTargetGoal.z, 7.5, dt);
        const dir = _rayHit.copy(this.camera.position).sub(this.controls.target);
        const dirLen = dir.length();
        if (dirLen > 1e-4) {
          const nextDist = THREE.MathUtils.damp(Math.max(0.5, prevDist), this.focusCamDistGoal, 7.2, dt);
          dir.multiplyScalar(nextDist / dirLen);
          this.camera.position.copy(this.controls.target).add(dir);
        }
        this.controls.update();
        if (
          this.controls.target.distanceTo(this.focusTargetGoal) < 0.025 &&
          Math.abs(this.camera.position.distanceTo(this.controls.target) - this.focusCamDistGoal) < 0.04
        ) {
          this.focusAnimActive = false;
        }
      }

      const camDist = this.camera.position.distanceTo(this.controls.target);
      const minD = Math.max(1.2, this.controls.minDistance);
      const maxD = Math.max(minD + 1, this.controls.maxDistance);
      const zoomT = THREE.MathUtils.clamp((camDist - minD) / (maxD - minD), 0, 1);
      // Macro miniature telephoto compression zoomed in (26°) -> wide diorama table overview zoomed out (48°)
      this.camFovTarget = THREE.MathUtils.lerp(28.0, 48.0, zoomT);
      if (expCam) {
        // Character POV cameras use a natural lens instead of diorama telephoto
        this.camFovTarget = this.explorer.cameraView === 'first' ? 68 : 52;
      } else if (this.prevCamDist > 0) {
        const deltaD = camDist - this.prevCamDist;
        if (Math.abs(deltaD) > 0.02) {
          this.camFovTarget = THREE.MathUtils.clamp(this.camFovTarget + deltaD * 0.45, 25.0, 52.0);
        }
      }
      this.prevCamDist = camDist;
      const nextFov = THREE.MathUtils.damp(this.camera.fov, this.camFovTarget, 7.0, dt);
      if (Math.abs(nextFov - this.camera.fov) > 0.012) {
        this.camera.fov = nextFov;
        this.camera.updateProjectionMatrix();
      }

      // Convert Three.js polar angle (from +Y) to elevation pitch above horizon (radians)
      const pitchRad = Math.max(0, Math.PI * 0.5 - this.controls.getPolarAngle());
      const isEditingObject = Boolean(
        this.selectedObjRef ||
          this.sailboatSelected ||
          this.activeVoxelTool !== 'none' ||
          this.draftWallPhase !== 'idle',
      );
      // Dynamic Focus Lock onto selected/editing object screen coordinate
      let lockedFocusY: number | null = null;
      if (!expCam && this.getSelectedObjectWorldPos(this.focusProjVec)) {
        this.focusProjVec.project(this.camera);
        if (this.focusProjVec.z >= -1 && this.focusProjVec.z <= 1) {
          lockedFocusY = THREE.MathUtils.clamp(this.focusProjVec.y * 0.5 + 0.5, 0.18, 0.82);
        }
      }
      const presetScale = this.graphics.preset === 'low' ? 0.8 : 1.0;
      const smart = updateSmartTiltShift({
        distance: camDist,
        pitchRad,
        isEditingObject,
        isExplorerPov: expCam,
        userStrength: this.graphics.tiltShiftStrength,
        userBand: this.graphics.tiltShiftBand,
        baseFocusY: this.graphics.tiltShiftFocusY,
        lockedFocusY,
        presetScale,
      });

      this.tiltShiftBlurCur = THREE.MathUtils.damp(this.tiltShiftBlurCur, smart.maxBlur, 7.6, dt);
      this.tiltShiftBandCur = THREE.MathUtils.damp(this.tiltShiftBandCur, smart.halfBand, 7.6, dt);
      this.tiltShiftFocusCur = THREE.MathUtils.damp(this.tiltShiftFocusCur, smart.focusY, 8.2, dt);
      this.tiltShiftSatCur = THREE.MathUtils.damp(this.tiltShiftSatCur, smart.saturation, 7.6, dt);
      const pass2Blur = this.graphics.preset === 'low' ? 0.0 : this.tiltShiftBlurCur * 0.72;
      if (this.tiltShiftHPass && this.tiltShiftVPass && this.tiltShiftH2Pass && this.tiltShiftV2Pass) {
        const passes = [this.tiltShiftHPass, this.tiltShiftVPass, this.tiltShiftH2Pass, this.tiltShiftV2Pass];
        for (let i = 0; i < passes.length; i++) {
          const p = passes[i];
          p.uniforms.uFocusY.value = this.tiltShiftFocusCur;
          p.uniforms.uHalfBand.value = this.tiltShiftBandCur;
          p.uniforms.uFeather.value = smart.feather;
          p.uniforms.uBlurPx.value = i < 2 ? this.tiltShiftBlurCur : pass2Blur;
        }
        this.tiltShiftV2Pass.uniforms.uSat.value = this.tiltShiftSatCur;
        this.tiltShiftV2Pass.uniforms.uContrast.value = THREE.MathUtils.lerp(1.02, 1.05, Math.min(1, smart.maxBlur / 3.4));
        this.tiltShiftV2Pass.uniforms.uVignette.value = smart.vignette;
      }
      const macroAmt = THREE.MathUtils.clamp(smart.maxBlur / 3.4, 0, 1);
      if (Math.abs(macroAmt - this.dioramaFocusVal) > 0.01) {
        this.dioramaFocusVal = macroAmt;
        this.container.parentElement?.style.setProperty('--diorama-focus', macroAmt.toFixed(3));
      }
    } else {
      // Showcase miniature tilt-shift on the title turntable
      const s = this.graphics.tiltShiftStrength;
      const b1 = 1.95 * s;
      const b2 = this.graphics.preset === 'low' ? 0.0 : b1 * 0.75;
      if (this.tiltShiftHPass && this.tiltShiftVPass && this.tiltShiftH2Pass && this.tiltShiftV2Pass) {
        const passes = [this.tiltShiftHPass, this.tiltShiftVPass, this.tiltShiftH2Pass, this.tiltShiftV2Pass];
        for (let i = 0; i < passes.length; i++) {
          const p = passes[i];
          p.uniforms.uFocusY.value = this.graphics.tiltShiftFocusY;
          p.uniforms.uHalfBand.value = Math.max(0.08, this.graphics.tiltShiftBand + 0.04);
          p.uniforms.uFeather.value = 0.18;
          p.uniforms.uBlurPx.value = i < 2 ? b1 : b2;
        }
        this.tiltShiftV2Pass.uniforms.uSat.value = 1.11;
        this.tiltShiftV2Pass.uniforms.uContrast.value = 1.04;
        this.tiltShiftV2Pass.uniforms.uVignette.value = 0.18;
      }
      if (this.dioramaFocusVal !== 0) {
        this.dioramaFocusVal = 0;
        this.container.parentElement?.style.setProperty('--diorama-focus', '0');
      }
    }

    // Hybrid Ocean Sea-State (Otomatis cycles smoothly with time, surges on incoming waves & stays lively with residual after-wave agitation!)
    let hasBigWave = false;
    const hasAnyWave = this.waves.length > 0;
    for (const w of this.waves) {
      if (w.isBig && !w.isTrailing) hasBigWave = true;
    }
    if (this.phase !== 'paused') {
      // Tick residual post-wave agitation & spawn secondary trailing mini-waves so the sea never snaps flat!
      this.afterWaveEnergy = Math.max(0, this.afterWaveEnergy - dt * (hasAnyWave ? 0.015 : 0.056));
      for (let qi = this.trailingWaveQueue.length - 1; qi >= 0; qi--) {
        this.trailingWaveQueue[qi].delay -= dt;
        if (this.trailingWaveQueue[qi].delay <= 0) {
          const tw = this.trailingWaveQueue.splice(qi, 1)[0];
          if (this.waves.length < 4) {
            this.spawnWaveSurge(false, tw.powerKey, false, true, tw.heightMul);
          }
        }
      }
      // Track danger sea calm-down hysteresis so NPCs stay safely inside the castle slightly past the last big wave
      if (this.isDangerSeaNow()) {
        this.dangerCalmTimer = 1.65;
      } else {
        this.dangerCalmTimer = Math.max(0, this.dangerCalmTimer - dt);
        if (this.dangerCalmTimer <= 0) {
          this.castleEvacNotified = false;
        }
      }
    }
    this.seaWaveSurgeBoost = THREE.MathUtils.lerp(
      this.seaWaveSurgeBoost,
      hasBigWave ? 1.0 : hasAnyWave ? 0.58 : Math.min(0.68, this.afterWaveEnergy * 0.65),
      dt * (hasAnyWave ? 2.4 : 0.24),
    );
    let targetState: ActiveSeaState = this.seaStateMode === 'auto' ? 'moderate' : this.seaStateMode;
    if (this.seaStateMode === 'auto') {
      this.seaCycleTime += dt;
      const cycle = Math.sin(this.seaCycleTime * 0.115) * 0.5 + 0.5;
      const combined = Math.min(1, cycle * 0.82 + this.seaWaveSurgeBoost * 0.68);
      targetState = combined < 0.34 ? 'calm' : combined < 0.68 ? 'moderate' : 'high';
    }
    if (targetState !== this.activeSeaState) {
      this.activeSeaState = targetState;
      this.emitHud();
    }
    const nextWavePower = this.resolveActiveWavePower(false);
    if (nextWavePower !== this.activeWavePower) {
      this.activeWavePower = nextWavePower;
      this.emitHud();
    }
    // Environment Scenario offsets (Low Tide / High Tide / Flood / Tsunami / Earthquake)
    let scenarioLevelOffset = 0;
    if (this.scenario === 'low_tide') {
      scenarioLevelOffset = -0.46;
    } else if (this.scenario === 'high_tide') {
      scenarioLevelOffset = 0.42;
    } else if (this.scenario === 'flood') {
      scenarioLevelOffset = 0.58;
      this.floodTimer -= dt;
      if (this.floodTimer <= 0) {
        this.floodTimer = 4.0;
        if (this.waves.length < 3) {
          this.spawnWaveSurge(true, 'strong');
        }
      }
    }
    if (this.tsunamiPhase === 'drawback') {
      scenarioLevelOffset = -0.68;
      if (this.phase !== 'paused') {
        this.fluidGrid?.applyDrawbackPull(0.85, dt);
      }
      this.tsunamiTimer -= dt;
      if (this.tsunamiTimer <= 0) {
        this.tsunamiPhase = 'surge';
        this.tsunamiTimer = 5.2;
        this.spawnWaveSurge(true, 'storm', true);
        this.audio.playTsunamiRoar();
        this.audio.playWaveCrash(1.45);
        this.showToast('TSUNAMI MENERJANG!');
        this.emitHud();
      }
    } else if (this.tsunamiPhase === 'surge') {
      scenarioLevelOffset = 0.78;
      this.tsunamiTimer -= dt;
      if (this.tsunamiTimer <= 0) {
        this.tsunamiPhase = 'recede';
        this.tsunamiTimer = 3.2;
        this.emitHud();
      }
    } else if (this.tsunamiPhase === 'recede') {
      scenarioLevelOffset = 0.16;
      this.tsunamiTimer -= dt;
      if (this.tsunamiTimer <= 0) {
        this.tsunamiPhase = 'none';
        if (this.scenario === 'tsunami' || this.scenario === 'earthquake') {
          this.scenario = 'normal';
        }
        this.emitHud();
      }
    }

    if (this.quakeTimer > 0) {
      this.quakeTimer -= dt;
      this.quakeIntensity = Math.min(1, this.quakeTimer / 1.4);
      const sx = (Math.random() - 0.5) * 0.28 * this.quakeIntensity;
      const sy = (Math.random() - 0.5) * 0.16 * this.quakeIntensity;
      this.camera.position.x += sx;
      this.camera.position.y += sy;
      if (this.phase !== 'paused' && this.fluidGrid) {
        this.quakePulseTimer -= dt;
        if (this.quakePulseTimer <= 0) {
          this.quakePulseTimer = 0.18;
          const qx = (Math.random() - 0.5) * m.halfW * 1.1;
          const qz = THREE.MathUtils.clamp(
            this.shorelineZAt(qx, this.elapsed) + 1.5 + Math.random() * Math.max(1.5, m.maxZ - this.shorelineZAt(qx, this.elapsed) - 2.2),
            m.minZ + 1.5,
            m.maxZ - 1.2,
          );
          this.fluidGrid.addDisturbance(qx, qz, 1.8 + this.quakeIntensity * 1.1, 0.22 * this.quakeIntensity, 0.28 * this.quakeIntensity);
        }
      }
      if (this.quakeTimer <= 0) {
        this.quakeTimer = 0;
        this.quakeIntensity = 0;
        this.quakePulseTimer = 0;
        this.emitHud();
      }
    }

    const preset = SEA_STATE_PRESETS[this.activeSeaState];
    const blend = Math.min(1, dt * (this.seaStateMode === 'auto' ? 0.72 : 1.45));
    this.seaLevelOffset = THREE.MathUtils.lerp(
      this.seaLevelOffset,
      preset.levelOffset + this.seaWaveSurgeBoost * 0.12 + scenarioLevelOffset,
      Math.min(1, dt * (this.tsunamiPhase !== 'none' ? 1.8 : blend)),
    );
    this.seaFoamScale = THREE.MathUtils.lerp(
      this.seaFoamScale,
      preset.foamScale +
        this.seaWaveSurgeBoost * 0.28 +
        this.afterWaveEnergy * 0.26 +
        (this.scenario === 'flood' ? 0.45 : 0),
      blend,
    );
    this.seaSwashReach = THREE.MathUtils.lerp(this.seaSwashReach, preset.swashReach, blend);
    this.seaSpeedScale = THREE.MathUtils.lerp(this.seaSpeedScale, preset.speedScale, blend);
    this.seaTideAmp = THREE.MathUtils.lerp(this.seaTideAmp, preset.tideAmp, blend);

    // Decay or energize dynamic ocean chop so the sea visually surges during wave events & stays restless afterward!
    const wpWorld = WEATHER_PRESETS[this.weatherMode];
    let targetChop =
      preset.chop +
      wpWorld.waveBoost +
      this.windStrength * 0.24 +
      this.afterWaveEnergy * 0.78 +
      (this.scenario === 'flood' ? 0.5 : this.scenario === 'high_tide' ? 0.3 : this.scenario === 'low_tide' ? -0.2 : 0);
    targetChop = Math.max(0.05, targetChop);
    for (const w of this.waves) {
      targetChop = Math.max(targetChop, w.isTsunami ? 2.1 : w.isBig ? 1.52 : w.isTrailing ? 0.86 : 0.96);
    }
    this.oceanChop = THREE.MathUtils.lerp(
      this.oceanChop,
      targetChop,
      dt * (targetChop > this.oceanChop ? 3.2 : 0.38),
    );
    this.waterUniforms.uChop.value = this.oceanChop;
    this.waterUniforms.uFoamScale.value = this.seaFoamScale;
    this.waterUniforms.uSeaLevel.value = this.seaLevelOffset;
    // Real semi-diurnal lunar M2 + solar S2 tide synced to the 24-hour clock & spring/neap lunar cycle
    const lunarTide = computeLunarTideOffset(
      this.timeCycleClock,
      this.dayCount,
      this.seaTideAmp + this.oceanChop * 0.018,
    );
    this.currentLunarSpringFactor = lunarTide.springFactor;
    this.currentLunarTideOffset = lunarTide.offset;
    this.waterUniforms.uWaterBaseY.value = m.waterLevel + this.seaLevelOffset + lunarTide.offset;
    this.waterUniforms.uWaveRefY.value = m.waterLevel + preset.levelOffset + lunarTide.offset;

    // Gentle ambient swash in idle/sandbox so the ocean feels naturally alive and connected
    if (this.phase === 'prep' && this.mode === 'sandbox' && this.waves.length === 0) {
      this.ambientSwashTimer -= dt;
      if (this.ambientSwashTimer <= 0) {
        this.ambientSwashTimer = 11 + Math.random() * 5;
        // Subtle periodic sea swell without destroying castles on its own
        this.oceanChop = Math.max(this.oceanChop, 0.36);
      }
    }

    // Periodically slump steep carved sand so dry/wet/submerged sand settles naturally (after digging AND waves!)
    if (this.waves.length > 0 || this.sandPhysicsActive > 0) {
      if (this.sandPhysicsActive > 0) this.sandPhysicsActive = Math.max(0, this.sandPhysicsActive - dt);
      this.sandReposeTimer += dt;
      if (this.sandReposeTimer >= 0.22) {
        this.sandReposeTimer = 0;
        this.relaxSandAngleOfRepose(0.24, 0.18);
      }
    }

    // Flush carved beach sand heightfield smoothly & run structural support checks!
    if (this.sandErosionDirty) {
      this.sandErosionAccum += dt;
      if (this.sandErosionAccum >= 0.065) {
        this.updateBeachGeometryFromErosion();
        this.fluidObstacleDirty = true;
        this.sandErosionAccum = 0;
      }
    }
    if (this.supportCheckDirty) {
      this.enforceStructuralSupport();
      this.supportCheckDirty = false;
    }

    // Step unified 2D Shallow-Water Fluid Grid (ocean, lunar tide, wave-sets, wind, rain, storm cross-sea, shadows & reflections!)
    if (this.fluidGrid) {
      this.fluidSyncTimer += dt;
      if (this.fluidObstacleDirty || this.fluidSyncTimer >= 0.48) {
        this.syncFluidObstacles();
        this.fluidSyncTimer = 0;
      }
      if (this.phase !== 'paused') {
        const liveFluidSeaLevel =
          m.waterLevel +
          this.seaLevelOffset +
          this.currentLunarTideOffset +
          Math.sin(this.elapsed * 0.26) * (this.seaTideAmp * 0.35 + this.oceanChop * 0.018);
        this.fluidGrid.step({
          dt,
          elapsed: this.elapsed,
          seaLevel: liveFluidSeaLevel,
          chop: this.oceanChop,
          windX: this.windVecX,
          windZ: this.windVecZ,
          rain: this.rainIntensity,
          stormCrossSea: this.weatherMode === 'storm' ? 1.0 : this.weatherMode === 'rain' ? 0.32 : 0,
          viscosity: this.waterViscosity,
          sunIntensity: this.waterUniforms.uSunIntensity.value,
          cloudTime: this.waterUniforms.uCloudTime.value,
          cloudOpacity: this.waterUniforms.uCloudOpacity.value,
          sunOffsetX: this.waterUniforms.uSunOffset.value.x,
          sunOffsetZ: this.waterUniforms.uSunOffset.value.y,
        });
        // Animate & operate active sluice gates and water pumps directly against FluidGrid2D
        for (const cell of this.grid) {
          if (cell.collapsed) continue;
          if (cell.kind === 'sluice_gate') {
            const rec = this.placedMap.get(cell.id);
            const board = rec?.visual.group.userData.gateBoard as THREE.Object3D | undefined;
            if (board) {
              const targetY = this.sluiceOpenIds.has(cell.id) ? 1.18 : 0.46;
              board.position.y = THREE.MathUtils.lerp(board.position.y, targetY, Math.min(1, dt * 6));
            }
          } else if (cell.kind === 'water_pump' && !this.pumpOffIds.has(cell.id)) {
            const rec = this.placedMap.get(cell.id);
            const rotor = rec?.visual.group.userData.pumpRotor as THREE.Object3D | undefined;
            if (rotor) rotor.rotation.y += dt * 4.5;
            const rotY = rec?.visual.group.rotation.y ?? 0;
            this.fluidGrid.pumpWater(
              cell.x + cell.permPushX,
              cell.z + cell.permPushZ,
              -Math.sin(rotY),
              -Math.cos(rotY),
              1.45,
              0.85,
              dt,
            );
          }
        }
        for (const fp of this.freeProps) {
          if (fp.suspended || fp.isAirborne || fp.hp <= 0) continue;
          if (fp.kind === 'sluice_gate') {
            const board = fp.visual.group.userData.gateBoard as THREE.Object3D | undefined;
            if (board) {
              const targetY = this.sluiceOpenIds.has(fp.id) ? 1.18 : 0.46;
              board.position.y = THREE.MathUtils.lerp(board.position.y, targetY, Math.min(1, dt * 6));
            }
          } else if (fp.kind === 'water_pump' && !this.pumpOffIds.has(fp.id)) {
            const rotor = fp.visual.group.userData.pumpRotor as THREE.Object3D | undefined;
            if (rotor) rotor.rotation.y += dt * 4.5;
            this.fluidGrid.pumpWater(fp.x, fp.z, -Math.sin(fp.rotY), -Math.cos(fp.rotY), 1.45, 0.85, dt);
          }
        }
        // Add subtle wake ripple around moving sailboat
        if (this.sailboat && Math.hypot(this.boatVx, this.boatVz) > 0.22) {
          this.fluidGrid.addDisturbance(this.boatX, this.boatZ, 1.05, 0.045, 0.12);
        }
        // Emit crisp vertical splash plumes right where fluid slams into solid rocks/walls (NOT behind them in dry shadow!)
        this.fluidSplashTimer += dt;
        if (this.fluidSplashTimer >= 0.12) {
          this.fluidSplashTimer = 0;
          const fg = this.fluidGrid;
          let spawned = 0;
          for (let j = 1; j < fg.nz - 1 && spawned < 3; j += 2) {
            for (let i = 1; i < fg.nx - 1 && spawned < 3; i += 2) {
              const k = j * fg.nx + i;
              if (fg.runup[k] > 0.34 && Math.random() < fg.runup[k] * 0.85) {
                const sx = fg.cellX(i);
                const sz = fg.cellZ(j);
                this.spawnSplashPlume(sx, fg.surface[k] + 0.14, sz, Math.min(1.65, 0.45 + fg.runup[k] * 0.95));
                this.paintWetnessCircle(sx, sz, 0.85, Math.min(0.95, 0.45 + fg.runup[k] * 0.4));
                spawned++;
              }
            }
          }
        }
        // Constructive vs Destructive coastal impact pass:
        // Strong stormy backwash scours shoreline sand and wets/nudges exposed rocks & coastal props
        // while keeping sheltered wave-shadow zones behind breakwaters/rocks protected!
        this.fluidImpactTimer += dt;
        if (this.fluidImpactTimer >= 0.22) {
          const stepSec = this.fluidImpactTimer;
          this.fluidImpactTimer = 0;
          const fg = this.fluidGrid;
          let scourCount = 0;
          for (let j = 2; j < fg.nz - 2 && scourCount < 4; j += 3) {
            for (let i = 1; i < fg.nx - 1 && scourCount < 4; i += 3) {
              const k = j * fg.nx + i;
              if (fg.solid[k] || fg.depth[k] < 0.02 || fg.depth[k] > 0.72) continue;
              _coastalInput.depth = fg.depth[k];
              _coastalInput.vx = fg.vx[k];
              _coastalInput.vz = fg.vz[k];
              _coastalInput.chop = this.oceanChop;
              _coastalInput.runup = fg.runup[k];
              _coastalInput.shadow = fg.shadow[k];
              _coastalInput.rain = this.rainIntensity;
              _coastalInput.springFactor = this.currentLunarSpringFactor;
              const impact = computeCoastalImpactInto(_coastalInput, _coastalImpact);
              if (impact.sandScourRate > 0.002 && Math.random() < 0.55) {
                this.erodeSandCircle(fg.cellX(i), fg.cellZ(j), 0.78, impact.sandScourRate * stepSec);
                scourCount++;
              }
            }
          }
          // Apply real fluid-driven spray wetting & subtle hydraulic abrasion to coastal rocks/obstacles
          for (let oi = 0; oi < this.worldObstacles.length; oi++) {
            const obs = this.worldObstacles[oi];
            const fs = fg.sampleInto(obs.x, obs.z, _fluidSample);
            if (fs.depth < 0.015 && fs.runup < 0.14) continue;
            _coastalInput.depth = fs.depth;
            _coastalInput.vx = fs.vx;
            _coastalInput.vz = fs.vz;
            _coastalInput.chop = this.oceanChop;
            _coastalInput.runup = fs.runup;
            _coastalInput.shadow = fs.shadow;
            _coastalInput.rain = this.rainIntensity;
            _coastalInput.springFactor = this.currentLunarSpringFactor;
            const impact = computeCoastalImpactInto(_coastalInput, _coastalImpact);
            if (impact.wetRate > 0.05) {
              obs.wetness = Math.min(1, obs.wetness + impact.wetRate * stepSec * 0.42);
              obs.wetHeight = Math.max(obs.wetHeight, Math.min(1.6, fs.depth * 1.1 + impact.abrasion * 0.55));
            }
            if (obs.kind !== 'keep' && obs.kind !== 'lighthouse' && impact.abrasion > 0.24) {
              const invMass = 1 / Math.max(1.5, obs.mass * 2.2);
              obs.vx += impact.forceX * stepSec * invMass * 0.35;
              obs.vz += impact.forceZ * stepSec * invMass * 0.35;
            }
          }
        }
      }
    }

    // Animate unified full-footprint 3D ocean surface directly from FluidGrid2D!
    const zMinWater = m.minZ + 0.01;
    const zMaxWater = m.maxZ - 0.01;
    if (this.waterTopGeo) {
      const oPos = this.waterTopGeo.attributes.position as THREE.BufferAttribute;
      const oDepth = this.waterTopGeo.attributes.aDepth as THREE.BufferAttribute | undefined;
      const oFoam = this.waterTopGeo.attributes.aCrestFoam as THREE.BufferAttribute | undefined;
      const oFlow = this.waterTopGeo.attributes.aFlowVel as THREE.BufferAttribute | undefined;
      const oSed = this.waterTopGeo.attributes.aSediment as THREE.BufferAttribute | undefined;
      for (let i = 0; i < oPos.count; i++) {
        const bx = this.waterTopBasePos[i * 3];
        const bz = this.waterTopBasePos[i * 3 + 2];
        const baseGy =
          this.oceanGroundYCache && i < this.oceanGroundYCache.length
            ? this.oceanGroundYCache[i]
            : this.effectiveGroundY(bx, bz);

        if (this.fluidGrid) {
          const f = this.fluidGrid.sampleInto(bx, bz, _fluidSample);
          const edgeMaskX = Math.min(1, (m.halfW - Math.abs(bx)) / 1.45);
          const edgeMaskZ = Math.min(1, Math.min(bz - zMinWater, zMaxWater - bz) / 1.45);
          const shallowDamp = THREE.MathUtils.smoothstep(f.depth, 0.0, 0.48);
          const wx = THREE.MathUtils.clamp(
            bx + THREE.MathUtils.clamp(f.vx * 0.07, -0.26, 0.26) * edgeMaskX * shallowDamp,
            -m.halfW + 0.01,
            m.halfW - 0.01,
          );
          const wz = THREE.MathUtils.clamp(
            bz + THREE.MathUtils.clamp(f.vz * 0.08, -0.45, 0.45) * edgeMaskZ * shallowDamp,
            zMinWater,
            zMaxWater,
          );
          const shiftedGy =
            Math.abs(wx - bx) < 0.03 && Math.abs(wz - bz) < 0.03 ? baseGy : this.effectiveGroundY(wx, wz);

          let wy = f.surfaceY;
          let clampedDepth = Math.max(0, f.depth);
          let swashFoam = 0;
          if (clampedDepth <= 0.0015) {
            // Strictly dry land or dry sheltered shadow behind rocks sits cleanly under sand!
            wy = shiftedGy - 0.024;
            clampedDepth = 0;
          } else {
            // Overlay crisp radial earthquake ripples directly on live fluid surface when tremor is active
            if (this.quakeTimer > 0 && this.quakeIntensity > 0.02) {
              const dist = Math.sqrt(wx * wx + wz * wz);
              const qWave = Math.sin(dist * 2.4 - this.elapsed * 18.0);
              const qMask = Math.min(1, clampedDepth / 0.22);
              wy += qWave * 0.22 * this.quakeIntensity * qMask;
              if (qWave > 0.15) {
                swashFoam += (qWave - 0.15) * 0.42 * this.quakeIntensity * qMask;
              }
            }
            // Smooth C1 meniscus ramp hugs curved sand slopes & dug rims without sharp corners!
            const edgeBlend = THREE.MathUtils.smoothstep(clampedDepth, 0.001, 0.088);
            const dryUnder = shiftedGy - 0.022;
            const wetTop = Math.max(shiftedGy + 0.003, wy);
            wy = dryUnder + (wetTop - dryUnder) * edgeBlend;
            if (clampedDepth < 0.30) {
              const tEdge = 1 - clampedDepth / 0.30;
              swashFoam += tEdge * tEdge * Math.min(0.52, 0.10 + Math.sqrt(f.vx * f.vx + f.vz * f.vz) * 0.15);
            }
          }
          oPos.setX(i, wx);
          oPos.setY(i, wy);
          oPos.setZ(i, wz);
          if (oDepth) oDepth.setX(i, clampedDepth);
          if (oFoam) oFoam.setX(i, Math.min(1.0, f.foam + swashFoam));
          if (oFlow) {
            oFlow.setXY(i, THREE.MathUtils.clamp(f.vx, -4, 4), THREE.MathUtils.clamp(f.vz, -4, 4));
          }
          if (oSed) {
            oSed.setX(i, clampedDepth > 0.004 ? this.fluidGrid.sampleSedimentAt(bx, bz) : 0);
          }
          continue;
        }

        const calmY = this.calmWaterHeightAt(bx, bz, this.elapsed);
        const ws = this.getWaveSurfaceState(bx, bz);
        // Clamp orbital roll strictly inside box walls so waves never tear away or clip black at edges!
        const edgeMaskX = Math.min(1, (m.halfW - Math.abs(bx)) / 1.45);
        const edgeMaskZ = Math.min(
          1,
          Math.min(bz - zMinWater, zMaxWater - bz) / 1.45,
        );
        const baseDepth = calmY + ws.lift - baseGy;
        const shallowDamp = THREE.MathUtils.smoothstep(baseDepth, -0.08, 0.44);
        const wx = THREE.MathUtils.clamp(
          bx + ws.dxShift * edgeMaskX * (0.35 + 0.65 * shallowDamp),
          -m.halfW + 0.01,
          m.halfW - 0.01,
        );
        const wz = THREE.MathUtils.clamp(
          bz + ws.dzShift * edgeMaskZ * (0.28 + 0.72 * shallowDamp),
          zMinWater,
          zMaxWater,
        );
        const shiftedGy =
          Math.abs(wx - bx) < 0.03 && Math.abs(wz - bz) < 0.03
            ? baseGy
            : this.effectiveGroundY(wx, wz);
        let wy = calmY + ws.lift;
        const rawDepth = wy - shiftedGy;
        let swashFoamBoost = 0;
        let clampedDepth = 0;
        if (shiftedGy > calmY + Math.max(0.02, ws.lift * 0.92) + 0.01) {
          wy = shiftedGy - 0.055;
          clampedDepth = 0;
        } else if (rawDepth > -0.02 && rawDepth < 0.52) {
          const hSafe = Math.max(0.02, calmY - shiftedGy);
          const maxBreakerH = 0.78 * hSafe + 0.075;
          const cappedLift = Math.min(ws.lift, maxBreakerH);
          const runUp = Math.max(0, Math.min(1, (0.52 - rawDepth) / 0.54));
          const swashSheet = runUp * Math.min(0.058, Math.max(0.01, ws.lift * 0.19));
          wy = Math.max(shiftedGy + 0.008, calmY + cappedLift + swashSheet * 0.55);
          if (rawDepth < 0.06) {
            wy = THREE.MathUtils.lerp(shiftedGy + 0.008, wy, THREE.MathUtils.clamp((rawDepth + 0.02) / 0.08, 0, 1));
          }
          clampedDepth = Math.max(0, wy - shiftedGy);
          swashFoamBoost = runUp * Math.min(0.72, Math.max(0.06, ws.lift * 1.65));
        } else {
          clampedDepth = Math.max(0, rawDepth);
        }
        oPos.setX(i, wx);
        oPos.setY(i, wy);
        oPos.setZ(i, wz);
        if (oDepth) {
          oDepth.setX(i, clampedDepth);
        }
        if (oFoam) {
          oFoam.setX(i, Math.min(1.0, ws.foam + swashFoamBoost));
        }
        if (oFlow) {
          oFlow.setXY(i, 0, 0);
        }
        if (oSed) {
          oSed.setX(i, 0);
        }
      }
      oPos.needsUpdate = true;
      if (oDepth) oDepth.needsUpdate = true;
      if (oFoam) oFoam.needsUpdate = true;
      if (oFlow) oFlow.needsUpdate = true;
      if (oSed) oSed.needsUpdate = true;
      this.normalFrameCounter++;
      const highMotion = this.waves.length > 0 || this.seaWaveSurgeBoost > 0.08 || this.oceanChop > 0.25;
      const normalInterval = highMotion
        ? this.graphics.preset === 'high'
          ? 1
          : 2
        : this.graphics.preset === 'high'
          ? 2
          : 3;
      if (this.normalFrameCounter % normalInterval === 0) {
        this.waterTopGeo.computeVertexNormals();
      }
    }

    const oPosRef = this.waterTopGeo ? (this.waterTopGeo.attributes.position as THREE.BufferAttribute) : null;
    for (const wall of this.waterWalls) {
      const wPos = wall.geo.attributes.position as THREE.BufferAttribute;
      const wDepth = wall.geo.attributes.aWallDepth as THREE.BufferAttribute | undefined;
      const wSpan = wall.geo.attributes.aColSpan as THREE.BufferAttribute | undefined;
      const lPos = wall.rimLine.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < wall.pts.length; i++) {
        const [baseWx, baseWz] = wall.pts[i];
        const tvIdx = wall.topVertIndices ? wall.topVertIndices[i] : -1;
        const wx = oPosRef && tvIdx >= 0 ? oPosRef.getX(tvIdx) : baseWx;
        const wz = oPosRef && tvIdx >= 0 ? oPosRef.getZ(tvIdx) : baseWz;
        const topY = oPosRef && tvIdx >= 0 ? oPosRef.getY(tvIdx) : this.waterHeightAt(wx, wz, this.elapsed);
        const groundY = this.effectiveGroundY(wx, wz);
        const botY = Math.min(groundY, topY);
        const colSpan = Math.max(0, topY - groundY);
        wPos.setXYZ(i * 2, wx, topY, wz);
        wPos.setXYZ(i * 2 + 1, wx, botY, wz);
        if (wDepth) {
          wDepth.setX(i * 2, 0.0);
          wDepth.setX(i * 2 + 1, Math.min(1.0, Math.max(0.04, colSpan) / 2.4));
        }
        if (wSpan) {
          wSpan.setX(i * 2, colSpan);
          wSpan.setX(i * 2 + 1, colSpan);
        }
        // Only raise visible meniscus rim line where water actually rises above sand, smoothly tapered near dry lip
        const rimAlpha = THREE.MathUtils.smoothstep(colSpan, 0.02, 0.09);
        lPos.setXYZ(i, wx, THREE.MathUtils.lerp(groundY - 0.04, topY + 0.014, rimAlpha), wz);
      }
      wPos.needsUpdate = true;
      if (wDepth) wDepth.needsUpdate = true;
      if (wSpan) wSpan.needsUpdate = true;
      lPos.needsUpdate = true;
    }

    // Update centerline shoreline uniform (depth-driven shader tracks curved coastline directly)
    this.waterUniforms.uShoreZ.value = this.shorelineZAt(0, this.elapsed);

    // Sync ambient ocean surf audio & shore lap splashes with real lunar tide & wave-set energy!
    const liveSpeed = this.seaSpeedScale + this.oceanChop * 0.34;
    const tidePhase = this.elapsed * liveSpeed * 1.15;
    const waveSetAudio = (Math.sin(this.elapsed * liveSpeed * 0.72) + 1) * 0.5;
    const tideNorm = THREE.MathUtils.clamp(lunarTide.levelNorm * 0.55 + waveSetAudio * 0.45, 0, 1);
    let activeWavePower = 0;
    for (const w of this.waves) {
      activeWavePower += w.isBig ? 0.95 : 0.55;
    }
    const windIntensity = Math.max(
      this.windStrength,
      (this.season === 'autumn' || this.season === 'winter' ? 0.58 : 0.34) + this.oceanChop * 0.32,
    );
    this.audio.updateSurfLevel(
      tideNorm,
      Math.min(1.6, activeWavePower),
      windIntensity,
      this.rainIntensity,
      this.weatherMode === 'storm',
    );

    // Occasional distant coastal seagull calls during daylight for cozy beach immersion
    this.gullTimer -= dt;
    if (this.gullTimer <= 0) {
      this.gullTimer = 11 + Math.random() * 14;
      if (this.timeOfDay !== 'night' && this.phase !== 'idle') {
        this.audio.playSeagullCall();
      }
    }

    // Subtle occasional tiny foam laps at the advancing shoreline edge
    this.ambientLapTimer -= dt;
    if (this.ambientLapTimer <= 0 && Math.cos(tidePhase) > 0.25) {
      this.ambientLapTimer = 0.75 + Math.random() * 0.7;
      const lx = (Math.random() - 0.5) * (m.width - 2.2);
      const lz = this.shorelineZAt(lx, this.elapsed);
      if (this.waterHeightAt(lx, lz, this.elapsed) > this.effectiveGroundY(lx, lz) - 0.15) {
        this.spawnBurst(lx, this.effectiveGroundY(lx, lz) + 0.08, lz, 0xf2fbff, 2);
      }
    }

    // Update dynamic coastal puddles (small & large pools in eroded hollows & after high tide/waves!)
    this.puddleSpawnTimer -= dt;
    if (this.puddleSpawnTimer <= 0) {
      const rainyPuddles = this.rainIntensity > 0.25;
      this.puddleSpawnTimer = rainyPuddles
        ? 2.8
        : this.activeSeaState === 'high'
          ? 4.2
          : this.activeSeaState === 'moderate'
            ? 8.5
            : 15.0;
      if (rainyPuddles || this.activeSeaState !== 'calm' || this.getSandErosionPercent() > 6) {
        const px = (Math.random() - 0.5) * (m.width - 2.4);
        const pz = rainyPuddles
          ? m.minZ + 1.4 + Math.random() * Math.max(1.2, this.shorelineZAt(px, this.elapsed) - m.minZ - 1.8)
          : this.shorelineZAt(px, this.elapsed) - (0.55 + Math.random() * 1.9);
        this.spawnPuddle(px, pz, this.activeSeaState === 'high' || rainyPuddles ? 1.18 : 0.92);
      }
    }
    const humPuddleDry = Math.max(0.36, 1 - this.humidity * 0.6);
    const solarEvap = 0.28 + getSolarHeatFactor(this.timeCycleClock, this.season) * 1.35;
    const seasonEvap = this.season === 'summer' ? 1.2 : this.season === 'winter' ? 0.65 : 0.95;
    const dryRate =
      (this.activeSeaState === 'calm' ? 2.1 : this.activeSeaState === 'high' ? 0.85 : 1.4) *
      humPuddleDry *
      solarEvap *
      seasonEvap *
      Math.max(0.2, 1 - this.rainIntensity * 0.8);
    for (let i = this.puddles.length - 1; i >= 0; i--) {
      const p = this.puddles[i];
      p.age += dt * dryRate;
      const life = p.age / p.maxAge;
      if (life >= 1) {
        this.dioramaRoot.remove(p.mesh);
        this.puddleMatPool.push(p.mat);
        this.puddles.splice(i, 1);
        continue;
      }
      p.mesh.position.y = this.effectiveGroundY(p.x, p.z) + 0.032;
      const fadeIn = Math.min(1, p.age * 1.8);
      const fadeOut = life > 0.65 ? Math.max(0, 1 - (life - 0.65) / 0.35) : 1;
      p.mat.opacity = p.baseOpacity * fadeIn * fadeOut;
      const shrink = 0.86 + 0.14 * fadeOut;
      p.mesh.scale.set(p.radiusX * 2 * shrink, 1, p.radiusZ * 2 * shrink);
    }

    // Update dynamic wetness canvas texture (adaptive ~12 Hz active waves/rain, ~6 Hz calm sea)
    this.wetAccum += dt;
    const wetInterval =
      this.waves.length > 0 || this.rainIntensity > 0.04 || this.oceanChop > 0.45 ? 0.085 : 0.165;
    if (this.wetAccum >= wetInterval) {
      this.updateWetnessTexture(this.wetAccum);
      this.wetAccum = 0;
    }

    // Shimmering underwater caustics scrolling gently across full seabed (synced with depth mask!)
    this.textures.causticsMap.offset.x = (this.elapsed * 0.045) % 1;
    this.textures.causticsMap.offset.y = (this.elapsed * 0.032) % 1;
    if (this.causticsMat) {
      const baseCaustic = this.timeOfDay === 'night' ? 0.05 : this.timeOfDay === 'sunset' ? 0.17 : 0.25;
      this.causticsMat.opacity = baseCaustic * Math.max(0.24, 1 - this.weatherDarken * 0.9);
    }
    const curWaterBaseY = this.waterUniforms.uWaterBaseY.value;
    if (
      this.causticsGeo &&
      (this.causticsDirty ||
        Number.isNaN(this.lastCausticsWaterY) ||
        Math.abs(curWaterBaseY - this.lastCausticsWaterY) > 0.004)
    ) {
      const cPos = this.causticsGeo.attributes.position as THREE.BufferAttribute;
      const cDepth = this.causticsGeo.attributes.aCausticDepth as THREE.BufferAttribute | undefined;
      if (cDepth) {
        const updateY = this.causticsDirty;
        for (let i = 0; i < cPos.count; i++) {
          const cx = cPos.getX(i);
          const cz = cPos.getZ(i) + this.causticsCenterZ;
          const gy = this.effectiveGroundY(cx, cz);
          if (updateY) cPos.setY(i, gy + 0.048);
          cDepth.setX(i, Math.max(0, curWaterBaseY - gy));
        }
        if (updateY) cPos.needsUpdate = true;
        cDepth.needsUpdate = true;
      }
      this.lastCausticsWaterY = curWaterBaseY;
      this.causticsDirty = false;
    }

    // Swaying curved grass tufts (InstancedMesh) with real damped wave bend recovery!
    if (this.grassInstanced) {
      for (let i = 0; i < this.grassData.length; i++) {
        const g = this.grassData[i];
        const shoreZ = this.shorelineZAt(g.x, this.elapsed);
        if (g.z > shoreZ - 0.35) {
          g.bendVel += 1.65 * dt;
        }
        const springF = -g.bend * 12.0;
        g.bendVel = (g.bendVel + springF * dt) * Math.exp(-dt * 4.0);
        g.bend += g.bendVel * dt;
        const swaySpeed = 2.1 + this.windStrength * 3.4;
        const swayAmp = 0.12 + this.windStrength * 0.24;
        const sway = Math.sin(this.elapsed * swaySpeed + g.phase + g.x * 0.35) * swayAmp;
        _dummy.position.set(g.x, g.y, g.z);
        _dummy.rotation.set(
          sway * 0.45 - g.bend + this.windVecZ * (0.28 + this.sustainedWindBend * 0.72),
          g.rotY,
          sway - this.windVecX * (0.28 + this.sustainedWindBend * 0.72),
        );
        _dummy.scale.setScalar(g.scale);
        _dummy.updateMatrix();
        this.grassInstanced.setMatrixAt(i, _dummy.matrix);
      }
      this.grassInstanced.instanceMatrix.needsUpdate = true;
    }

    // Gentle wind sway on coastal shrubs is blended with permanent wave tilt inside worldObstacles loop!
    const chopBoost = 1 + this.oceanChop * 0.65;
    void chopBoost;

    // Swaying underwater kelp/seaweed inside glass tank with real damped wave bend spring
    if (this.seaweedInstanced) {
      for (let i = 0; i < this.seaweedData.length; i++) {
        const sw = this.seaweedData[i];
        const springF = -sw.bend * 10.5;
        sw.bendVel = (sw.bendVel + springF * dt) * Math.exp(-dt * 3.1);
        sw.bend = THREE.MathUtils.clamp(sw.bend + sw.bendVel * dt, -0.85, 0.85);
        const wave = Math.sin(this.elapsed * (1.1 + this.oceanChop * 0.28) + sw.phase) * (0.18 + this.oceanChop * 0.08);
        _dummy.position.set(sw.x, sw.y, sw.z);
        _dummy.rotation.set(wave * 0.45 - sw.bend, sw.rotY, wave);
        _dummy.scale.set(sw.scale, sw.scale, sw.scale);
        _dummy.updateMatrix();
        this.seaweedInstanced.setMatrixAt(i, _dummy.matrix);
      }
      this.seaweedInstanced.instanceMatrix.needsUpdate = true;
    }

    // Swaying curved palm fronds (reacts to ocean storm chop, wave tilt impulse & progressive droop damage!)
    let palmObsByMesh: Map<THREE.Object3D, (typeof this.worldObstacles)[number]> | null = null;
    if (this.palms.length > 0 && this.worldObstacles.length > 0) {
      palmObsByMesh = new Map();
      for (let oi = 0; oi < this.worldObstacles.length; oi++) {
        const o = this.worldObstacles[oi];
        if (o.kind === 'palm' && o.mesh) palmObsByMesh.set(o.mesh, o);
      }
    }
    this.palms.forEach((p, idx) => {
      const palmObs = palmObsByMesh?.get(p.group);
      const tiltBend = palmObs ? palmObs.tiltAngle : 0;
      const dmgDroop = palmObs ? palmObs.damage * 0.52 : 0;
      const windPalm = 0.045 + this.oceanChop * 0.03 + this.windStrength * 0.16;
      const windPalmFreq = 1.05 + this.oceanChop * 0.4 + this.windStrength * 1.65;
      const bendDownwind = 0.18 + this.sustainedWindBend * 0.62;
      p.crown.rotation.z =
        Math.sin(this.elapsed * windPalmFreq + idx * 1.2) * windPalm - this.windVecX * bendDownwind;
      p.crown.rotation.x = tiltBend * 0.45 + dmgDroop * 0.35 + this.windVecZ * bendDownwind;
      p.fronds.forEach((f, fi) => {
        f.rotation.x =
          Math.sin(this.elapsed * (windPalmFreq + 0.65) + idx + fi * 0.7) * (windPalm * 1.45) +
          tiltBend * 0.65 +
          this.sustainedWindBend * 0.38 +
          dmgDroop * (0.72 + (fi % 3) * 0.14);
      });
    });

    // Track live tide velocity (positive = rising/pasang, negative = falling/surut pulling objects seaward!)
    const tideSample = this.calmWaterHeightAt(0, m.shoreZ, this.elapsed);
    if (this.lastTideVal === 0) {
      this.lastTideVal = tideSample;
    } else if (dt > 0.0001) {
      const rawVel = THREE.MathUtils.clamp((tideSample - this.lastTideVal) / dt, -0.65, 0.65);
      this.tideVelocity = THREE.MathUtils.damp(this.tideVelocity, rawVel, 3.2, dt);
      this.lastTideVal = tideSample;
    }

    // Sailboat live FREE-DRIFT wave physics: swash/backwash tide drag, sea current, buoyancy, wake & obstacle bounce!
    if (this.sailboat) {
      // Autonomous AI cruising loop across the ocean OR direct player WASD steering when sailboat is selected!
      let boatThr = 0;
      let boatSteer = 0;
      if (!this.explorer.active && this.sailboatSelected) {
        boatThr = this.vehicleTouchInput.throttle;
        boatSteer = this.vehicleTouchInput.steer;
        if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) boatThr += 1;
        if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) boatThr -= 1;
        if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) boatSteer += 1;
        if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) boatSteer -= 1;
        boatThr = THREE.MathUtils.clamp(boatThr, -1, 1);
        boatSteer = THREE.MathUtils.clamp(boatSteer, -1, 1);
      }

      if (Math.abs(boatThr) > 0.05 || Math.abs(boatSteer) > 0.05) {
        this.boatYaw += boatSteer * 1.8 * dt;
        const headX = Math.sin(this.boatYaw);
        const headZ = Math.cos(this.boatYaw);
        // Real sailing wind-angle efficiency: pushing straight into strong headwind slows forward speed!
        const windLen = Math.max(0.01, this.windStrength);
        const windAlign = (headX * this.windVecX + headZ * this.windVecZ) / windLen;
        const sailEff = THREE.MathUtils.clamp(
          1.0 + windAlign * Math.min(0.28, this.windStrength * 0.26) - (windAlign < -0.65 ? 0.25 * this.windStrength : 0),
          0.42,
          1.28,
        );
        this.boatVx += headX * boatThr * 3.9 * sailEff * dt;
        this.boatVz += headZ * boatThr * 3.9 * sailEff * dt;
      } else {
        // Gentle autonomous coastal sailing loop avoiding shallow sandbars & diorama walls
        const autoTurn = Math.sin(this.elapsed * 0.24) * 0.26;
        const aheadX = this.boatX + Math.sin(this.boatYaw) * 2.1;
        const aheadZ = this.boatZ + Math.cos(this.boatYaw) * 2.1;
        const aheadDepth = this.waterHeightAt(aheadX, aheadZ, this.elapsed) - this.effectiveGroundY(aheadX, aheadZ);
        const clearAhead =
          Math.abs(aheadX) < m.halfW - 1.6 &&
          aheadZ > m.minZ + 1.6 &&
          aheadZ < m.maxZ - 1.4 &&
          aheadDepth > 0.34;
        if (clearAhead) {
          this.boatYaw += autoTurn * dt;
          this.boatVx += Math.sin(this.boatYaw) * 1.05 * dt;
          this.boatVz += Math.cos(this.boatYaw) * 1.05 * dt;
        } else {
          // Smoothly steer toward open center water
          const homeAngle = Math.atan2(-this.boatX, m.shoreZ + 3.2 - this.boatZ);
          let da = homeAngle - this.boatYaw;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          this.boatYaw += Math.sign(da || 1) * Math.min(Math.abs(da), 1.45 * dt);
          this.boatVx += Math.sin(this.boatYaw) * 0.65 * dt;
          this.boatVz += Math.cos(this.boatYaw) * 0.65 * dt;
        }
      }

      const boatFlow = this.getWaterFlowAt(this.boatX, this.boatZ);
      const seaCurrentX = Math.sin(this.elapsed * 0.22 + this.boatZ * 0.15) * (0.16 + this.oceanChop * 0.14);
      const seaCurrentZ = Math.cos(this.elapsed * 0.17 + this.boatX * 0.12) * 0.12;
      const vesselWindDrag = ENVIRONMENT_RESPONSE_MAP.vessel.windDrag;
      this.boatVx += (seaCurrentX + boatFlow.fx * 0.6 + this.windVecX * vesselWindDrag * 0.62) * dt;
      this.boatVz += (seaCurrentZ + boatFlow.fz * 0.65 + this.windVecZ * vesselWindDrag * 0.62) * dt;
      // Add live storm/chop pitch & roll wave excitation so sailboat responds dramatically to waves!
      const chopTorque = this.oceanChop * 0.35 + this.windStrength * 0.45;
      this.boatRollVel += (Math.sin(this.elapsed * 2.2) * chopTorque + this.windVecX * 0.48) * dt;
      this.boatPitchVel += (Math.cos(this.elapsed * 1.9 + 0.6) * chopTorque * 0.72) * dt;
      const boatDamp = Math.exp(-0.98 * dt);
      this.boatVx *= boatDamp;
      this.boatVz *= boatDamp;
      const prevBoatX = this.boatX;
      const prevBoatZ = this.boatZ;
      this.boatX += this.boatVx * dt;
      this.boatZ += this.boatVz * dt;

      // Clamp cleanly inside glass tank & let boat sail freely through deep dug canals/lagoons!
      const boatLimX = m.halfW - 1.35;
      if (this.boatX < -boatLimX) {
        this.boatX = -boatLimX;
        this.boatVx *= -0.45;
      } else if (this.boatX > boatLimX) {
        this.boatX = boatLimX;
        this.boatVx *= -0.45;
      }
      const maxBoatZ = m.maxZ - 1.25;
      if (this.boatZ < m.minZ + 1.25) {
        this.boatZ = m.minZ + 1.25;
        this.boatVz *= -0.45;
      } else if (this.boatZ > maxBoatZ) {
        this.boatZ = maxBoatZ;
        this.boatVz *= -0.45;
      }
      const localDepth = this.waterHeightAt(this.boatX, this.boatZ, this.elapsed) - this.effectiveGroundY(this.boatX, this.boatZ);
      if (localDepth < 0.20) {
        this.boatX = prevBoatX;
        this.boatZ = prevBoatZ;
        this.boatVx *= -0.35;
        this.boatVz = Math.max(0.18, -this.boatVz * 0.45);
      }

      // Push sailboat clear of rocky perimeter & lighthouse island
      for (const obs of this.worldObstacles) {
        if (!obs.solid) continue;
        const dx = this.boatX - obs.x;
        const dz = this.boatZ - obs.z;
        const dist = Math.hypot(dx, dz);
        const minDist = obs.radius + 1.1;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          this.boatX = obs.x + nx * minDist;
          this.boatZ = obs.z + nz * minDist;
          const vn = this.boatVx * nx + this.boatVz * nz;
          if (vn < 0) {
            this.boatVx -= 1.35 * vn * nx;
            this.boatVz -= 1.35 * vn * nz;
          }
        }
      }

      this.boatRollVel *= Math.exp(-3.2 * dt);
      this.boatPitchVel *= Math.exp(-3.2 * dt);
      const hFront = this.waterHeightAt(this.boatX, this.boatZ + 0.85, this.elapsed);
      const hBack = this.waterHeightAt(this.boatX, this.boatZ - 0.85, this.elapsed);
      const hLeft = this.waterHeightAt(this.boatX - 0.55, this.boatZ, this.elapsed);
      const hRight = this.waterHeightAt(this.boatX + 0.55, this.boatZ, this.elapsed);
      this.sailboat.position.set(
        this.boatX,
        (hFront + hBack + hLeft + hRight) * 0.25 - 0.04,
        this.boatZ,
      );

      const boatSpeed = Math.hypot(this.boatVx, this.boatVz);
      this.sailboat.rotation.set(
        (hBack - hFront) * 0.6 + this.boatPitchVel * 0.28,
        this.boatYaw,
        (hLeft - hRight) * 0.82 + this.boatRollVel * 0.34,
      );

      // Sail billow & pennant flutter driven by real wind + oceanChop + boat motion
      if (this.sailboatSailMesh) {
        const gust = 1 + Math.sin(this.elapsed * (2.6 + this.windStrength * 3.8)) * (0.06 + this.windStrength * 0.14);
        this.sailboatSailMesh.scale.z = gust + Math.min(0.32, boatSpeed * 0.1 + this.windStrength * 0.16);
        this.sailboatSailMesh.rotation.y =
          Math.sin(this.elapsed * (1.9 + this.windStrength * 1.4)) * (0.06 + this.windStrength * 0.12) +
          this.boatRollVel * 0.1;
      }
      if (this.sailboatPennantMesh) {
        this.sailboatPennantMesh.rotation.y =
          Math.sin(this.elapsed * (6.2 + this.windStrength * 6.5)) * (0.26 + this.windStrength * 0.28);
      }

      // Bow wake foam ripples & spray plumes when sailboat moves through waves
      if (boatSpeed > 0.22 || this.oceanChop > 0.45) {
        this.boatWakeTimer -= dt;
        if (this.boatWakeTimer <= 0) {
          this.boatWakeTimer = Math.max(0.18, 0.56 - boatSpeed * 0.12);
          this.spawnWaterRipple(
            this.boatX - this.boatVx * 0.18,
            this.boatZ - this.boatVz * 0.18,
            1.4 + Math.min(1.5, boatSpeed * 0.48 + this.oceanChop * 0.25),
          );
          if (boatSpeed > 0.65 || this.oceanChop > 0.85) {
            this.spawnSplashPlume(
              this.boatX + Math.sin(this.boatYaw) * 0.72,
              this.sailboat.position.y + 0.08,
              this.boatZ + Math.cos(this.boatYaw) * 0.72,
              Math.min(0.75, 0.25 + boatSpeed * 0.18 + this.oceanChop * 0.16),
            );
          }
        }
      }

      const sailRainWet = this.rainIntensity * ENVIRONMENT_RESPONSE_MAP.vessel.rainWetRate;
      const sailDry = ENVIRONMENT_RESPONSE_MAP.vessel.drySpeed * (1 - this.humidity * 0.72);
      if (sailRainWet > 0.02) {
        this.boatWetness = Math.min(1, this.boatWetness + dt * sailRainWet);
      } else {
        this.boatWetness = Math.max(0, this.boatWetness - dt * sailDry);
      }
      for (const wm of this.sailboatWetMaterials) {
        _color.setHex(wm.baseHex).lerp(_color2.setHex(wm.wetHex), this.boatWetness * 0.88);
        wm.mat.color.copy(_color);
        wm.mat.roughness = THREE.MathUtils.lerp(wm.baseRoughness, wm.wetRoughness, this.boatWetness);
      }
    }

    // Default world obstacles: permanent wave drag/slide, tilt/toppling, pairwise separation, foam collars, matte wetness & snow-wash!
    for (let oi = 0; oi < this.worldObstacles.length; oi++) {
      const obs = this.worldObstacles[oi];
      // Integrate permanent drag velocity with heavy sand friction (NO spring back to homeX/Z!)
      const friction = obs.kind === 'palm' || obs.kind === 'shrub' ? 3.2 : obs.kind === 'rock' ? 3.8 : 4.4;
      obs.driftX += obs.vx * dt;
      obs.driftZ += obs.vz * dt;
      const fd = Math.exp(-dt * friction);
      obs.vx *= fd;
      obs.vz *= fd;

      // Clamp dragged asset cleanly inside diorama glass walls
      const padX = obs.kind === 'keep' ? (obs.halfW ?? obs.radius) + 0.35 : obs.radius + 0.45;
      const padZ = obs.kind === 'keep' ? (obs.halfD ?? obs.radius) + 0.35 : obs.radius + 0.45;
      const nextX = THREE.MathUtils.clamp(obs.homeX + obs.driftX, -m.halfW + padX, m.halfW - padX);
      const nextZ = THREE.MathUtils.clamp(obs.homeZ + obs.driftZ, m.minZ + padZ, m.maxZ - padZ);
      obs.driftX = nextX - obs.homeX;
      obs.driftZ = nextZ - obs.homeZ;
      obs.x = nextX;
      obs.z = nextZ;
    }

    // Soft pairwise separation between solid world obstacles so dragged rocks/lighthouse/keep don't overlap badly
    for (let i = 0; i < this.worldObstacles.length; i++) {
      const a = this.worldObstacles[i];
      if (!a.solid) continue;
      for (let j = i + 1; j < this.worldObstacles.length; j++) {
        const b = this.worldObstacles[j];
        if (!b.solid) continue;
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = (a.kind === 'keep' || b.kind === 'keep' ? 0.72 : 0.82) * (a.radius + b.radius);
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          const pen = (minDist - dist) * 0.5;
          const invSum = 1 / (1 / a.mass + 1 / b.mass);
          const wa = (1 / a.mass) * invSum;
          const wb = (1 / b.mass) * invSum;
          a.driftX -= nx * pen * wa * 2;
          a.driftZ -= nz * pen * wa * 2;
          b.driftX += nx * pen * wb * 2;
          b.driftZ += nz * pen * wb * 2;
          a.x = THREE.MathUtils.clamp(a.homeX + a.driftX, -m.halfW + a.radius * 0.85, m.halfW - a.radius * 0.85);
          a.z = THREE.MathUtils.clamp(a.homeZ + a.driftZ, m.minZ + a.radius * 0.85, m.maxZ - a.radius * 0.85);
          b.x = THREE.MathUtils.clamp(b.homeX + b.driftX, -m.halfW + b.radius * 0.85, m.halfW - b.radius * 0.85);
          b.z = THREE.MathUtils.clamp(b.homeZ + b.driftZ, m.minZ + b.radius * 0.85, m.maxZ - b.radius * 0.85);
          a.driftX = a.x - a.homeX;
          a.driftZ = a.z - a.homeZ;
          b.driftX = b.x - b.homeX;
          b.driftZ = b.z - b.homeZ;
        }
      }
    }

    for (let oi = 0; oi < this.worldObstacles.length; oi++) {
      const obs = this.worldObstacles[oi];
      const exactShoreZ = this.shorelineZAt(obs.x, this.elapsed);
      const inSwash = obs.z + obs.radius * 0.45 > exactShoreZ - 0.35;
      if (inSwash) {
        obs.wetness = Math.max(obs.wetness, 0.46);
        obs.waterStain = Math.max(obs.waterStain, 0.62);
        obs.wetHeight = Math.max(obs.wetHeight, 0.34);
      }
      const obsHumDry = Math.max(0.22, 1 - this.humidity * 0.72);
      if (this.rainIntensity > 0.05) {
        const oClass = obs.kind === 'palm' || obs.kind === 'shrub' ? 'foliage' : obs.kind === 'keep' ? 'sand' : 'stone';
        const oResp = ENVIRONMENT_RESPONSE_MAP[oClass];
        obs.wetness = Math.min(1, obs.wetness + dt * this.rainIntensity * oResp.rainWetRate);
        obs.waterStain = Math.min(1, obs.waterStain + dt * this.rainIntensity * oResp.rainWetRate * 0.6);
      } else {
        obs.wetness = Math.max(0, obs.wetness - dt * 0.024 * obsHumDry);
        obs.waterStain = Math.max(0, obs.waterStain - dt * 0.013 * obsHumDry);
      }
      obs.hitShake = Math.max(0, obs.hitShake - dt * 3.8);

      // Slowly recover washed-away snow caps during winter snowfall
      if (obs.snowWash && obs.snowWash > 0 && this.season === 'winter') {
        obs.snowWash = Math.max(0, obs.snowWash - dt * 0.045);
      }
      this.applySnowWash(obs.snowMeshes, obs.snowWash ?? 0);

      // Wobble spring oscillates AROUND permanent restTiltX (does NOT spring back to upright!)
      const springK = obs.kind === 'palm' ? 7.5 : obs.kind === 'shrub' ? 10.5 : 18.0;
      const dampR = obs.kind === 'palm' || obs.kind === 'shrub' ? 2.5 : 4.5;
      obs.tiltVel = (obs.tiltVel - obs.tiltAngle * springK * dt) * Math.exp(-dt * dampR);
      obs.tiltAngle += obs.tiltVel * dt;

      const gy = this.effectiveGroundY(obs.x, obs.z);
      if (obs.isAirborne && !obs.suspended) {
        obs.vy = (obs.vy ?? 0) - 18.0 * dt;
        obs.offsetY = (obs.offsetY ?? 0) + obs.vy * dt;
        if (obs.offsetY <= 0) {
          obs.offsetY = 0;
          obs.vy = 0;
          obs.isAirborne = false;
          obs.hitShake = Math.max(obs.hitShake, 0.55);
          this.spawnBurst(obs.x, gy + 0.25, obs.z, 0xe8d8b0, 6);
        }
      }
      const uScale = obs.userScale ?? 1;
      const liftY = obs.offsetY ?? 0;
      const shakeX = obs.hitShake > 0.01 ? Math.sin(this.elapsed * 34 + obs.homeX) * 0.032 * obs.hitShake : 0;
      const toppleLift = obs.toppled ? 0.14 : 0;
      const shrubSway =
        obs.kind === 'shrub'
          ? Math.sin(this.elapsed * (1.45 + this.oceanChop * 0.4 + this.windStrength * 2.4) + oi * 0.9) *
              (0.045 + this.windStrength * 0.11) *
              (1 + this.oceanChop * 0.42) +
            this.windVecX * 0.08
          : 0;
      const sustainedPlantTilt =
        obs.kind === 'palm'
          ? this.sustainedWindBend * 0.34
          : obs.kind === 'shrub'
            ? this.sustainedWindBend * 0.56
            : 0;
      if (obs.kind === 'palm' || obs.kind === 'shrub') {
        obs.mesh.position.set(
          obs.x + shakeX * 0.4,
          gy - 0.06 + toppleLift + liftY,
          obs.z,
        );
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle + this.windVecZ * sustainedPlantTilt,
          (obs.baseRotY ?? 0) + obs.restRotY,
          obs.restTiltZ + shrubSway - this.windVecX * sustainedPlantTilt,
        );
        if (obs.kind === 'palm') {
          obs.mesh.scale.setScalar(uScale);
        }
      } else if (obs.kind === 'rock') {
        const sc = Math.max(0.84, 1 - obs.erosion * 0.14) * uScale;
        obs.mesh.position.set(
          obs.x + shakeX,
          gy + obs.radius * obs.baseScaleY * 0.28 - 0.14 - obs.erosion * 0.08 + liftY,
          obs.z,
        );
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.55,
          obs.restRotY,
          obs.restTiltZ,
        );
        obs.mesh.scale.setScalar(sc);
      } else if (obs.kind === 'lighthouse') {
        obs.mesh.position.set(obs.x + shakeX * 0.5, gy - 0.12 - obs.erosion * 0.08 + liftY, obs.z);
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.25,
          (obs.baseRotY ?? -0.65) + obs.restRotY,
          obs.restTiltZ,
        );
        obs.mesh.scale.setScalar((obs.baseScaleY || 0.88) * uScale);
      } else if (obs.kind === 'keep') {
        obs.mesh.position.set(obs.x + shakeX * 0.35, gy - 0.08 - obs.erosion * 0.06 + liftY, obs.z);
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.16,
          obs.restRotY,
          obs.restTiltZ,
        );
        obs.mesh.scale.setScalar(uScale);
      }

      const dampK = Math.max(obs.wetness * 0.92, obs.waterStain * 0.55);
      const bruiseK = Math.min(0.62, obs.damage * 0.52);
      if (obs.damageUniform) {
        obs.damageUniform.value = obs.damage;
      }
      if (obs.kind === 'shrub') {
        const squash = Math.max(0.45, 1 - obs.damage * 0.52) * uScale;
        const spread = (1 + obs.damage * 0.14) * uScale;
        obs.mesh.scale.set(spread, squash, spread);
      }
      if (obs.kind === 'palm' && obs.palmFronds) {
        // Progressively shed / droop palm fronds as storm wave damage mounts
        const dmg = obs.damage;
        obs.palmFronds.forEach((pivot, fi) => {
          const threshold = 0.28 + (fi % 5) * 0.13;
          const frondScale = dmg >= threshold ? Math.max(0.0, 1 - (dmg - threshold) * 3.4) : 1.0;
          pivot.visible = frondScale > 0.06;
          pivot.scale.setScalar(Math.max(0.05, frondScale));
        });
        if (obs.palmCrown) {
          obs.palmCrown.rotation.x = dmg * 0.35;
        }
      }
      if (obs.kind === 'keep') {
        // Unified single keep slump/dissolve curve (eliminates prior conflicting double override)
        const dissolve = obs.erosion > 1.0 ? Math.min(1.0, (obs.erosion - 1.0) / 0.55) : 0;
        obs.mesh.visible = dissolve < 0.97;
        obs.mesh.position.set(obs.x + shakeX * 0.6, gy - 0.08 - obs.erosion * 0.08 - dissolve * 0.28, obs.z);
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.16,
          obs.restRotY,
          obs.restTiltZ,
        );
        const keepScaleY = Math.max(0.05, 1 - obs.erosion * 0.14 - dissolve * 0.82);
        const keepScaleXZ = dissolve > 0 ? Math.max(0.22, 1 + dissolve * 0.18 - dissolve * 0.86) : 1 + obs.erosion * 0.06;
        obs.mesh.scale.set(keepScaleXZ, keepScaleY, keepScaleXZ);
        const kDirX = obs.wetUniforms?.uImpactDir?.value.x ?? 0;
        const kDirZ = obs.wetUniforms?.uImpactDir?.value.y ?? 1;
        this.applyMeltAttachments(obs.meltAttachments, Math.min(1.0, obs.erosion), true, kDirX, kDirZ);
      }
      if (obs.wetMat && obs.baseHex !== undefined && obs.wetHex !== undefined && obs.baseRoughness !== undefined) {
        _color.setHex(obs.baseHex).lerp(_color2.setHex(obs.wetHex), dampK);
        if (bruiseK > 0.01) _color.multiplyScalar(1 - bruiseK * 0.38);
        obs.wetMat.color.copy(_color);
        obs.wetMat.roughness = THREE.MathUtils.lerp(obs.baseRoughness, obs.wetRoughness ?? 0.78, dampK);
      }
      if (obs.wetMaterials) {
        for (const wm of obs.wetMaterials) {
          _color.setHex(wm.baseHex).lerp(_color2.setHex(wm.wetHex), dampK);
          if (bruiseK > 0.01) _color.multiplyScalar(1 - bruiseK * 0.46);
          wm.mat.color.copy(_color);
          wm.mat.roughness = THREE.MathUtils.lerp(wm.baseRoughness, wm.wetRoughness, dampK);
        }
      }
      if (obs.wetUniforms) {
        obs.wetUniforms.uWet.value = obs.wetness;
        obs.wetUniforms.uWetHeight.value = Math.max(0.1, obs.wetHeight);
        obs.wetUniforms.uStain.value = obs.waterStain;
        obs.wetUniforms.uErosion.value = obs.erosion;
        obs.wetUniforms.uMeltMode.value = 1.0;
        if (obs.wetUniforms.uImpactDir) {
          if (this.windStrength > 0.6 && obs.wetness < 0.35) {
            obs.wetUniforms.uImpactDir.value.set(-this.windVecX, -this.windVecZ);
          } else {
            obs.wetUniforms.uImpactDir.value.set(Math.sin(this.elapsed * 0.3) * 0.16, 1.0);
          }
        }
      }
      if (obs.wetBaseRing) {
        (obs.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = Math.max(
          obs.wetness * 0.62,
          obs.waterStain * 0.44,
        );
      }
      if (obs.foamCollar && obs.foamCollarMat) {
        const obsWy = this.waterHeightAt(obs.x, obs.z, this.elapsed);
        const inRealWater = obsWy > gy + 0.04;
        obs.foamCollar.visible = inRealWater && obs.foamCollarMat.opacity > 0.015;
        if (inRealWater) {
          obs.foamCollar.position.set(obs.x, obsWy + 0.025, obs.z);
          obs.foamCollar.rotation.y = this.elapsed * 0.14 + oi * 1.1;
          const targetFoam = (inSwash ? 0.36 : 0.15) * Math.min(1.1, 0.28 + this.seaFoamScale * 0.62);
          obs.foamCollarMat.opacity = THREE.MathUtils.lerp(obs.foamCollarMat.opacity, targetFoam, dt * 2.4);
          obs.foamCollarMat.color.copy(this.currentFoamColor).lerp(_color.setHex(0xeef6f9), 0.35);
        } else {
          obs.foamCollarMat.opacity = THREE.MathUtils.lerp(obs.foamCollarMat.opacity, 0, dt * 4.0);
        }
      }
    }

    // Loose shoreline prop physics (per-kind mass/drag/buoyancy, pairwise separation, jitter-free obstacle bounce, broadside driftwood & wave-slope bobbing)
    for (let i = 0; i < this.looseProps.length; i++) {
      const lp = this.looseProps[i];
      const damp = Math.exp(-lp.drag * dt);
      lp.x += lp.vx * dt;
      lp.z += lp.vz * dt;
      lp.rotY += lp.vRot * dt;
      lp.vx *= damp;
      lp.vz *= damp;
      lp.vRot *= damp;

      // Real ocean swash (-Z) & backwash/surut (+Z) drag when wet or in swash zone!
      const lpGy = this.effectiveGroundY(lp.x, lp.z);
      const lpWy = this.waterHeightAt(lp.x, lp.z, this.elapsed);
      if (lpWy > lpGy - 0.04 || (lp.z > this.shorelineZAt(lp.x, this.elapsed) - 2.4 && lp.z < m.maxZ - 0.4)) {
        const lpFlow = this.getWaterFlowAt(lp.x, lp.z);
        const dragGain = (0.35 + lp.buoyancy * 0.78) / Math.max(0.4, lp.mass);
        lp.vx += lpFlow.fx * dragGain * dt;
        lp.vz += lpFlow.fz * dragGain * dt;
        if (lpFlow.phase === 'backwash') {
          lp.vRot += (Math.sin(lp.x * 1.4 + this.elapsed) * 0.45) * dragGain * dt;
        }
      }

      // Driftwood tends to align broadside to incoming surf when moving or floating
      if (lp.kind === 'driftwood') {
        lp.vRot -= Math.sin(lp.rotY * 2) * (0.45 + lp.buoyancy * 0.35) * dt;
      }

      // Collision pushback against standing user-placed blocks
      for (const cell of this.grid) {
        if (cell.kind === 'empty' || cell.collapsed) continue;
        const dx = lp.x - cell.x;
        const dz = lp.z - cell.z;
        const dist = Math.hypot(dx, dz);
        const minDist = cell.kind === 'wall' || cell.kind === 'breakwater' || cell.kind === 'tower' ? 1.12 : 0.72;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          lp.x = cell.x + nx * minDist;
          lp.z = cell.z + nz * minDist;
          const vn = lp.vx * nx + lp.vz * nz;
          if (vn < 0) {
            lp.vx -= 1.45 * vn * nx;
            lp.vz -= 1.45 * vn * nz;
            lp.vRot += (nx - nz) * (1.4 / lp.mass);
          }
        }
      }

      // Jitter-free collision pushback against default world obstacles (keep, rocks, lighthouse)
      for (const obs of this.worldObstacles) {
        if (!obs.solid) continue;
        const dx = lp.x - obs.x;
        const dz = lp.z - obs.z;
        const dist = Math.hypot(dx, dz);
        const minDist = obs.radius + 0.35;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          lp.x = obs.x + nx * minDist;
          lp.z = obs.z + nz * minDist;
          const vn = lp.vx * nx + lp.vz * nz;
          if (vn < 0) {
            lp.vx -= 1.35 * vn * nx;
            lp.vz -= 1.35 * vn * nz;
          }
        }
      }

      // Clamp cleanly inside diorama box
      const limX = m.halfW - 0.7;
      if (lp.x < -limX) {
        lp.x = -limX;
        lp.vx *= -0.45;
      } else if (lp.x > limX) {
        lp.x = limX;
        lp.vx *= -0.45;
      }
      const minPZ = m.shoreZ - 2.8;
      const maxPZ = m.maxZ - 0.55;
      if (lp.z < minPZ) {
        lp.z = minPZ;
        lp.vz *= -0.35;
      } else if (lp.z > maxPZ) {
        lp.z = maxPZ;
        lp.vz *= -0.35;
      }
    }

    // Pairwise separation so loose shoreline props never stack into each other
    for (let i = 0; i < this.looseProps.length; i++) {
      const a = this.looseProps[i];
      for (let j = i + 1; j < this.looseProps.length; j++) {
        const b = this.looseProps[j];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const minDist = (a.size + b.size) * 0.65 + 0.16;
        const distSq = dx * dx + dz * dz;
        if (distSq > 0.0001 && distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = minDist - dist;
          const invTotal = 1 / (a.mass + b.mass);
          const wa = b.mass * invTotal;
          const wb = a.mass * invTotal;
          a.x -= nx * overlap * wa;
          a.z -= nz * overlap * wa;
          b.x += nx * overlap * wb;
          b.z += nz * overlap * wb;
        }
      }
    }

    for (const lp of this.looseProps) {
      // Wetness & erosion wear on loose shoreline props
      const propShoreZ = this.shorelineZAt(lp.x, this.elapsed);
      if (lp.z > propShoreZ - 0.45) {
        lp.wetness = Math.max(lp.wetness, 0.52);
      }
      if (this.rainIntensity > 0.05) {
        lp.wetness = Math.min(1, lp.wetness + dt * this.rainIntensity * 0.45);
      } else {
        lp.wetness = Math.max(0, lp.wetness - dt * 0.032 * Math.max(0.22, 1 - this.humidity * 0.72));
      }
      _color.setHex(lp.baseHex).lerp(_color2.setHex(lp.wetHex), lp.wetness * 0.9);
      lp.mat.color.copy(_color);
      lp.mat.roughness = THREE.MathUtils.lerp(lp.baseRoughness, lp.wetRoughness, lp.wetness);

      const wearFactor = lp.kind === 'pebble' ? 0.08 : lp.kind === 'driftwood' ? 0.16 : 0.24;
      const wearScale = lp.baseScale * Math.max(0.74, 1 - lp.erosion * wearFactor);
      lp.mesh.scale.setScalar(wearScale);

      const gy = this.effectiveGroundY(lp.x, lp.z);
      const wy = this.waterHeightAt(lp.x, lp.z, this.elapsed);
      const floating = lp.buoyancy > 0.1 && gy < wy - 0.03;
      const bobY = floating
        ? THREE.MathUtils.lerp(gy, wy - 0.03, lp.buoyancy)
        : gy - lp.erosion * (lp.kind === 'pebble' ? 0.025 : 0.055);
      lp.mesh.position.set(lp.x, bobY, lp.z);

      let targetPitch = 0;
      let targetRoll = 0;
      if (floating) {
        const hx = this.waterHeightAt(lp.x + 0.28, lp.z, this.elapsed) - this.waterHeightAt(lp.x - 0.28, lp.z, this.elapsed);
        const hz = this.waterHeightAt(lp.x, lp.z + 0.28, this.elapsed) - this.waterHeightAt(lp.x, lp.z - 0.28, this.elapsed);
        targetPitch = THREE.MathUtils.clamp(-hz * 0.85, -0.35, 0.35);
        targetRoll = THREE.MathUtils.clamp(hx * 0.85, -0.35, 0.35);
      }
      lp.pitchAngle = THREE.MathUtils.damp(lp.pitchAngle, targetPitch, 5.5, dt);
      lp.rollAngle = THREE.MathUtils.damp(lp.rollAngle, targetRoll, 5.5, dt);
      lp.mesh.rotation.set(lp.pitchAngle, lp.rotY, lp.rollAngle);
    }

    // Rotating lighthouse beam
    if (this.lighthouseBeam) {
      this.lighthouseBeam.rotation.y += dt * 0.72;
    }

    // Circling animated seagulls overhead — react dynamically to storms, tsunami, quake, night & winter!
    const isHazard =
      this.activeWavePower === 'storm' ||
      this.scenario === 'tsunami' ||
      this.tsunamiPhase !== 'none' ||
      this.quakeTimer > 0;
    const isQuietTime = this.timeOfDay === 'night' || this.timeOfDay === 'sunset';
    const isWinter = this.season === 'winter';
    const gullStormy = isHazard || this.weatherMode === 'storm' || this.windStrength > 0.72;
    this.seagulls.forEach((g) => {
      const speedMult = gullStormy ? 1.52 : isQuietTime || isWinter ? 0.62 : 1.0;
      const altBoost = gullStormy ? 1.8 : isQuietTime ? -1.1 : -this.rainIntensity * 0.7;
      g.angle += g.speed * speedMult * dt;
      g.flapPhase += dt * (gullStormy ? 8.8 : isQuietTime ? 3.8 : 5.6);
      const rad = g.radius * (gullStormy ? 1.2 : 1.0);
      const gx = Math.cos(g.angle) * rad + this.windVecX * 0.9;
      const gz = Math.sin(g.angle) * rad * 0.82 + this.windVecZ * 0.7;
      const gy = Math.max(4.2, g.altitude + altBoost) + Math.sin(this.elapsed * (gullStormy ? 1.8 : 0.9) + g.angle * 2) * (gullStormy ? 0.85 : 0.45);
      g.group.position.set(gx, gy, gz);
      g.group.rotation.set(0, -g.angle, gullStormy ? Math.sin(this.elapsed * 3.8 + g.angle) * 0.24 : 0);
      const flap = Math.sin(g.flapPhase) * (gullStormy ? 0.64 : 0.44);
      g.wingL.rotation.z = -flap;
      g.wingR.rotation.z = flap;
    });

    // Drifting puffy sky clouds driven by live weather cloud speed multiplier + wind gusts
    this.clouds.forEach((c) => {
      c.mesh.position.x += c.speed * (wpWorld.cloudSpeedMul + this.windStrength * 0.42) * dt;
      if (c.mesh.position.x > 42) c.mesh.position.x = -42;
    });

    // Update animated sand bucket mold lifts!
    for (let i = this.bucketAnims.length - 1; i >= 0; i--) {
      const ba = this.bucketAnims[i];
      ba.age += dt;
      const p = Math.min(1, ba.age / ba.duration);
      if (p < 0.3) {
        // Brief packing vibration seated on sand
        ba.group.position.x = ba.x + Math.sin(ba.age * 55) * 0.04;
        ba.group.position.y = ba.baseY;
      } else {
        // Smooth lift upward + gentle fade revealing the sculpted sandcastle + falling sand dust!
        const liftT = (p - 0.3) / 0.7;
        const ease = 1 - Math.pow(1 - liftT, 2.4);
        ba.group.position.x = ba.x;
        ba.group.position.y = ba.baseY + ease * 3.6;
        ba.mat.opacity = Math.max(0, 1 - liftT * 1.15);
        if (liftT < 0.65 && Math.random() < dt * 16) {
          this.spawnBurst(
            ba.x + (Math.random() - 0.5) * 0.85,
            ba.baseY + 0.35 + ease * 1.1,
            ba.z + (Math.random() - 0.5) * 0.85,
            SAND_PALETTES[this.sandPalette].particleHex,
            1,
          );
        }
      }
      if (p >= 1) {
        this.dioramaRoot.remove(ba.group);
        this.disposeSubtree(ba.group);
        ba.mat.dispose();
        this.bucketAnims.splice(i, 1);
      }
    }

    // Update shovel tool scooping swing animation
    if (this.shovelMesh && this.shovelMesh.visible) {
      if (this.shovelSwing > 0) {
        this.shovelSwing = Math.max(0, this.shovelSwing - dt * 4.5);
        this.shovelMesh.rotation.x = 0.36 + Math.sin(this.shovelSwing * Math.PI) * 0.55;
      } else {
        this.shovelMesh.rotation.x = 0.36 + Math.sin(this.elapsed * 3.0) * 0.04;
      }
    }

    // Sun-projected shallow seabed shadow disc beneath sailboat (aligned to low-sun slider & night fade!)
    const sunDir = this.waterUniforms.uSunDir.value;
    const sunSlopeY = Math.max(0.18, sunDir.y);
    const isNightMode = this.timeOfDay === 'night';
    if (this.boatShadowMesh && this.sailboat) {
      const gy = this.effectiveGroundY(this.boatX, this.boatZ);
      const wy = this.waterHeightAt(this.boatX, this.boatZ, this.elapsed);
      const h = Math.max(0.15, wy - gy);
      const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.65, -2.4, 2.4);
      const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.65, -2.4, 2.4);
      this.boatShadowMesh.position.set(this.boatX + ox, gy + 0.04, this.boatZ + oz);
      this.boatShadowMesh.rotation.y = this.boatYaw;
      const boatBaseOp = isNightMode ? 0.08 : Math.max(0.08, 0.42 - h * 0.1);
      (this.boatShadowMesh.material as THREE.MeshBasicMaterial).opacity =
        this.isSoftwareGl ? boatBaseOp : boatBaseOp * 0.48;
    }

    // Update swimming underwater fish school: FREE current drift, wave push, storm/tsunami/quake flee response!
    for (const f of this.fishes) {
      f.turnTimer -= dt;
      if (f.turnTimer <= 0) {
        f.turnTimer = isHazard ? 0.7 + Math.random() * 1.1 : 1.8 + Math.random() * 2.8;
        f.angle += (Math.random() - 0.5) * (isHazard ? 2.1 : 1.3);
      }
      // Seaward retreat instinct during tsunami, earthquake, or storm; slow calm glide at night/winter
      if (isHazard && f.z < m.maxZ - 2.6) {
        f.angle = THREE.MathUtils.lerp(f.angle, 0.0, dt * 1.6);
      }
      const waveCurrX = Math.sin(this.elapsed * 0.35 + f.z * 0.4) * (0.18 + this.oceanChop * 0.28);
      const waveCurrZ = Math.cos(this.elapsed * 0.28 + f.x * 0.3) * (0.14 + this.oceanChop * 0.22);
      const swimMult = isHazard ? 1.75 : isQuietTime || isWinter ? 0.65 : 1.0;
      const nextX = f.x + (Math.sin(f.angle) * f.speed * swimMult + waveCurrX) * dt;
      const nextZ = f.z + (Math.cos(f.angle) * f.speed * swimMult + waveCurrZ) * dt;
      const margin = 1.25;
      const aheadX = THREE.MathUtils.clamp(nextX + Math.sin(f.angle) * 0.9, -m.halfW + 0.5, m.halfW - 0.5);
      const aheadZ = THREE.MathUtils.clamp(nextZ + Math.cos(f.angle) * 0.9, m.minZ + 0.5, m.maxZ - 0.5);
      const aheadDepth = this.waterHeightAt(aheadX, aheadZ, this.elapsed) - this.effectiveGroundY(aheadX, aheadZ);
      const col = this.resolveCircleWorldCollisions(nextX, nextZ, 0.24, { ignoreNpcs: true });
      if (nextX < -m.halfW + margin || nextX > m.halfW - margin) {
        f.angle = Math.atan2(-f.x, Math.cos(f.angle));
      } else if (nextZ > m.maxZ - margin || nextZ < m.minZ + margin || aheadDepth < 0.42 || col.hit) {
        if (col.hit) {
          f.x = THREE.MathUtils.clamp(col.x, -m.halfW + margin, m.halfW - margin);
          f.z = THREE.MathUtils.clamp(col.z, m.minZ + margin, m.maxZ - margin);
        }
        f.angle += Math.PI * 0.65;
        f.turnTimer = 0.8 + Math.random() * 1.1;
      } else {
        f.x = nextX;
        f.z = nextZ;
      }
      const gy = this.effectiveGroundY(f.x, f.z);
      const wy = this.waterHeightAt(f.x, f.z, this.elapsed);
      const depth = wy - gy;
      const valid = depth > 0.35;
      f.group.visible = valid;
      f.shadowMesh.visible = valid;
      if (valid) {
        const depthRatio = isHazard ? 0.32 : isQuietTime ? 0.38 : 0.54;
        f.y = THREE.MathUtils.lerp(f.y, gy + Math.min(0.68, depth * depthRatio), dt * 3.0);
        f.group.position.set(f.x, f.y, f.z);
        f.group.rotation.y = f.angle;
        f.phase += dt * (8.0 + f.speed * swimMult * 4.5);
        f.tailPivot.rotation.y = Math.sin(f.phase) * 0.42;

        const h = Math.max(0.08, f.y - gy);
        const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.6, -1.6, 1.6);
        const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.6, -1.6, 1.6);
        f.shadowMesh.position.set(f.x + ox, gy + 0.035, f.z + oz);
        f.shadowMesh.rotation.y = f.angle;
        const fBaseOp = isNightMode ? 0.06 : Math.max(0.08, 0.36 - h * 0.1);
        (f.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
          this.isSoftwareGl ? fBaseOp : fBaseOp * 0.46;
      }
    }

    // Update ambient living coastal fauna ecosystem (reacts to night, storm, tsunami, quake, winter & low tide!)
    const isStormyOrNight =
      isNightMode ||
      isHazard ||
      this.scenario === 'tsunami';
    for (const fa of this.ambientFauna) {
      if (fa.startleTimer > 0) fa.startleTimer = Math.max(0, fa.startleTimer - dt);
      let waveHit = false;
      for (const w of this.waves) {
        const ci = Math.floor(
          THREE.MathUtils.clamp(((fa.x + w.width * 0.5) / w.width) * (w.cols - 1), 0, w.cols - 1),
        );
        if (!w.colDone[ci] && Math.abs(w.colZ[ci] - fa.z) < 1.25) {
          waveHit = true;
          fa.startleTimer = Math.max(fa.startleTimer, 2.2);
          break;
        }
      }
      if (this.quakeTimer > 0 || this.tsunamiPhase !== 'none') {
        fa.startleTimer = Math.max(fa.startleTimer, 1.5);
      }
      const gy = this.effectiveGroundY(fa.x, fa.z);
      const wy = this.waterHeightAt(fa.x, fa.z, this.elapsed);
      const depth = wy - gy;

      if (fa.kind === 'sea_turtle') {
        fa.turnTimer -= dt;
        if (fa.turnTimer <= 0) {
          fa.turnTimer = 2.2 + Math.random() * 3.0;
          fa.angle += (Math.random() - 0.5) * (fa.isHatchling ? 0.55 : 1.3);
        }
        const inWater = depth > 0.28;
        const speedMult = isHazard ? 1.55 : isWinter ? 0.65 : isNightMode ? 0.72 : 1.0;
        const nx = fa.x + Math.sin(fa.angle) * fa.speed * speedMult * dt * (inWater ? 1.15 : 0.72);
        const nz = fa.z + Math.cos(fa.angle) * fa.speed * speedMult * dt * (inWater ? 1.15 : 0.72);
        if ((fa.isHatchling && !inWater) || (isHazard && inWater)) {
          // Hatchlings crawl seaward; adults swim deeper during storms/tsunami
          fa.angle = THREE.MathUtils.lerp(fa.angle, Math.sin(this.elapsed * 0.8 + fa.phase) * 0.35, dt * 0.85);
        }
        const aheadDepthT = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
        const colT = this.resolveCircleWorldCollisions(nx, nz, 0.28, { ignoreNpcs: true });
        if (nx < -m.halfW + 1.3 || nx > m.halfW - 1.3) {
          fa.angle = Math.atan2(-fa.x, Math.cos(fa.angle));
        } else if (
          nz > m.maxZ - 1.3 ||
          nz < (fa.isHatchling ? m.minZ + 1.5 : m.shoreZ + 0.5) ||
          (!fa.isHatchling && aheadDepthT < 0.12) ||
          colT.hit
        ) {
          if (colT.hit) {
            fa.x = THREE.MathUtils.clamp(colT.x, -m.halfW + 1.3, m.halfW - 1.3);
            fa.z = THREE.MathUtils.clamp(colT.z, m.minZ + 1.3, m.maxZ - 1.3);
          }
          fa.angle += Math.PI * 0.7;
          fa.turnTimer = 1.2;
        } else {
          fa.x = nx;
          fa.z = nz;
        }
        const ty = inWater ? THREE.MathUtils.lerp(fa.y, gy + Math.min(0.56, depth * 0.48), dt * 2.5) : gy + 0.025;
        fa.y = ty;
        fa.group.position.set(fa.x, fa.y, fa.z);
        fa.group.rotation.y = fa.angle;
        fa.phase += dt * (inWater ? 3.8 : 5.2) * speedMult;
        if (fa.turtleFlippers) {
          const [fL, fR, bL, bR] = fa.turtleFlippers;
          const stroke = Math.sin(fa.phase) * (inWater ? 0.45 : 0.28);
          fL.rotation.z = stroke;
          fR.rotation.z = -stroke;
          fL.rotation.y = Math.cos(fa.phase) * 0.26;
          fR.rotation.y = -Math.cos(fa.phase) * 0.26;
          bL.rotation.y = Math.sin(fa.phase + 1.2) * 0.2;
          bR.rotation.y = -Math.sin(fa.phase + 1.2) * 0.2;
        }
        if (fa.shadowMesh) {
          const h = Math.max(0.04, fa.y - gy);
          fa.shadowMesh.position.set(
            fa.x + THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.55, -1.2, 1.2),
            gy + 0.03,
            fa.z + THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.55, -1.2, 1.2),
          );
          fa.shadowMesh.rotation.y = fa.angle;
          (fa.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (isNightMode ? 0.06 : 0.28) * (this.isSoftwareGl ? 1.0 : 0.46);
        }
      } else if (fa.kind === 'hermit_crab') {
        let nearHuman = false;
        let threatX = fa.x;
        let threatZ = fa.z;
        let bestDist = Infinity;
        if (this.explorer.active) {
          const dExp = Math.hypot(this.explorer.x - fa.x, this.explorer.z - fa.z);
          if (dExp < 1.65 && dExp < bestDist) {
            bestDist = dExp;
            threatX = this.explorer.x;
            threatZ = this.explorer.z;
            nearHuman = true;
          }
        }
        const npcRoots = [this.girlChar?.root, this.girlChar2?.root, this.boyChar?.root, this.friendChar?.root];
        for (const r of npcRoots) {
          if (r && r.visible) {
            const dNpc = Math.hypot(r.position.x - fa.x, r.position.z - fa.z);
            if (dNpc < 1.5 && dNpc < bestDist) {
              bestDist = dNpc;
              threatX = r.position.x;
              threatZ = r.position.z;
              nearHuman = true;
            }
          }
        }
        const scared = fa.startleTimer > 0.1 || waveHit || isHazard || nearHuman;
        if (!scared) {
          fa.turnTimer -= dt;
          if (fa.turnTimer <= 0) {
            fa.turnTimer = 1.6 + Math.random() * 2.4;
            fa.angle += (Math.random() - 0.5) * 1.9;
          }
          const nx = fa.x + Math.sin(fa.angle) * fa.speed * (isWinter ? 0.55 : 1.0) * dt;
          const nz = fa.z + Math.cos(fa.angle) * fa.speed * (isWinter ? 0.55 : 1.0) * dt;
          const aheadDepthC = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
          const colC = this.resolveCircleWorldCollisions(nx, nz, 0.2, { ignoreNpcs: true });
          if (
            nx < -m.halfW + 1.2 ||
            nx > m.halfW - 1.2 ||
            nz < m.minZ + 1.4 ||
            nz > m.shoreZ + 0.35 ||
            aheadDepthC > 0.16 ||
            colC.hit
          ) {
            if (colC.hit) {
              fa.x = THREE.MathUtils.clamp(colC.x, -m.halfW + 1.2, m.halfW - 1.2);
              fa.z = THREE.MathUtils.clamp(colC.z, m.minZ + 1.2, m.maxZ - 1.2);
            }
            fa.angle += Math.PI * 0.72;
          } else {
            fa.x = nx;
            fa.z = nz;
          }
        } else if (waveHit || this.tsunamiPhase !== 'none') {
          const flee = this.resolveCircleWorldCollisions(fa.x, Math.max(m.minZ + 1.4, fa.z - dt * 0.65), 0.2, { ignoreNpcs: true });
          fa.x = flee.x;
          fa.z = flee.z;
        } else if (nearHuman) {
          // Actually scuttle away from the approaching explorer or NPC on dry beach sand!
          const awayX = fa.x - threatX;
          const awayZ = fa.z - threatZ;
          const awayLen = Math.hypot(awayX, awayZ) || 1;
          const ux = awayX / awayLen;
          const uz = awayZ / awayLen;
          const fleeSpeed = fa.speed * 1.95;
          const nx = THREE.MathUtils.clamp(fa.x + ux * fleeSpeed * dt, -m.halfW + 1.2, m.halfW - 1.2);
          const nz = THREE.MathUtils.clamp(fa.z + uz * fleeSpeed * dt, m.minZ + 1.4, m.shoreZ + 0.25);
          const aheadDepthF = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
          if (aheadDepthF <= 0.16) {
            const flee = this.resolveCircleWorldCollisions(nx, nz, 0.2, { ignoreNpcs: true });
            fa.x = THREE.MathUtils.clamp(flee.x, -m.halfW + 1.2, m.halfW - 1.2);
            fa.z = THREE.MathUtils.clamp(flee.z, m.minZ + 1.4, m.shoreZ + 0.25);
            fa.angle = Math.atan2(ux, uz);
          }
        }
        // Keep hermit crabs out of deep seawater if tide rises rapidly
        if (this.waterHeightAt(fa.x, fa.z, this.elapsed) - this.effectiveGroundY(fa.x, fa.z) > 0.2) {
          const dry = this.findDryLandPos(fa.x, fa.z, 0.12);
          fa.x = THREE.MathUtils.lerp(fa.x, dry.x, Math.min(1, dt * 1.6));
          fa.z = THREE.MathUtils.lerp(fa.z, dry.z, Math.min(1, dt * 1.6));
        }
        const hgy = this.effectiveGroundY(fa.x, fa.z);
        fa.group.position.set(fa.x, hgy + 0.015, fa.z);
        fa.group.rotation.y = fa.angle;
        fa.phase += dt * (scared ? 2.0 : 6.0);
        if (fa.hermitBody) {
          fa.hermitBody.position.z = THREE.MathUtils.lerp(fa.hermitBody.position.z, scared ? 0.01 : 0.16, dt * 6.0);
          fa.hermitBody.scale.setScalar(THREE.MathUtils.lerp(fa.hermitBody.scale.x, scared ? 0.55 : 1.0, dt * 6.0));
        }
        if (fa.hermitClaws) {
          fa.hermitClaws[0].rotation.x = Math.sin(fa.phase) * 0.16;
          fa.hermitClaws[1].rotation.x = -Math.sin(fa.phase) * 0.16;
        }
        if (fa.shadowMesh) {
          fa.shadowMesh.position.set(fa.x, hgy + 0.03, fa.z);
          (fa.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (isNightMode ? 0.05 : 0.22) * (this.isSoftwareGl ? 1.0 : 0.45);
        }
      } else if (fa.kind === 'butterfly' || fa.kind === 'dragonfly') {
        const isD = fa.kind === 'dragonfly';
        const badBugWeather = isStormyOrNight || this.rainIntensity > 0.25 || this.windStrength > 0.65;
        let st = this.ambientInsectState.get(fa);
        if (!st) {
          const flora = this.pickFloraPoint();
          st = {
            targetX: flora ? flora.x : fa.homeX,
            targetY: flora ? flora.y + 0.14 : this.effectiveGroundY(fa.homeX, fa.homeZ) + 1.1,
            targetZ: flora ? flora.z : fa.homeZ,
            waitTimer: 0.4 + Math.random() * 1.5,
            perched: false,
          };
          this.ambientInsectState.set(fa, st);
        }
        if (badBugWeather) {
          // Tuck quietly down near foliage shelter during rain/wind/storm/night
          fa.group.visible = !isNightMode && this.rainIntensity < 0.72 && !isHazard;
          if (fa.shadowMesh) fa.shadowMesh.visible = false;
          if (fa.group.visible) {
            const shelterY = this.effectiveGroundY(st.targetX, st.targetZ) + 0.35;
            fa.x = THREE.MathUtils.lerp(fa.x, st.targetX, Math.min(1, dt * 1.8));
            fa.z = THREE.MathUtils.lerp(fa.z, st.targetZ, Math.min(1, dt * 1.8));
            fa.y = THREE.MathUtils.lerp(fa.y, shelterY, Math.min(1, dt * 2.2));
            fa.group.position.set(fa.x, fa.y, fa.z);
            if (fa.insectWings) {
              fa.insectWings[0].rotation.z = THREE.MathUtils.lerp(fa.insectWings[0].rotation.z, 1.05, Math.min(1, dt * 6));
              fa.insectWings[1].rotation.z = THREE.MathUtils.lerp(fa.insectWings[1].rotation.z, -1.05, Math.min(1, dt * 6));
            }
          }
        } else {
          fa.group.visible = true;
          if (fa.shadowMesh) fa.shadowMesh.visible = true;
          fa.phase += dt * (isD ? 1.8 : 1.1);
          const dGoal = Math.hypot(st.targetX - fa.x, st.targetZ - fa.z);
          if (st.perched) {
            st.waitTimer -= dt;
            fa.y = THREE.MathUtils.lerp(fa.y, st.targetY + Math.sin(fa.phase * 1.8) * 0.03, Math.min(1, dt * 4));
            fa.group.position.set(fa.x, fa.y, fa.z);
            if (fa.insectWings) {
              const calmFlap = Math.sin(this.elapsed * 3.0 + fa.phase) * 0.22 + (isD ? 0.08 : 0.72);
              fa.insectWings[0].rotation.z = calmFlap;
              fa.insectWings[1].rotation.z = -calmFlap;
            }
            if (st.waitTimer <= 0) {
              const flora = this.pickFloraPoint();
              if (flora) {
                st.targetX = flora.x + (Math.random() - 0.5) * 0.55;
                st.targetY = flora.y + 0.14;
                st.targetZ = flora.z + (Math.random() - 0.5) * 0.55;
              } else {
                st.targetX = fa.homeX + (Math.random() - 0.5) * 3.4;
                st.targetZ = fa.homeZ + (Math.random() - 0.5) * 2.4;
                st.targetY = this.effectiveGroundY(st.targetX, st.targetZ) + (isD ? 1.15 : 1.45);
              }
              st.perched = false;
            }
          } else {
            const flySpd = isD ? 1.85 : 1.15;
            if (dGoal > 0.22) {
              const dxB = st.targetX - fa.x;
              const dzB = st.targetZ - fa.z;
              let bx = fa.x + (dxB / dGoal) * Math.min(dGoal, flySpd * dt) + Math.sin(fa.phase * 3.2) * 0.008;
              let bz = fa.z + (dzB / dGoal) * Math.min(dGoal, flySpd * dt) + Math.cos(fa.phase * 2.7) * 0.008;
              fa.angle = Math.atan2(dxB, dzB);
              const bgy = this.effectiveGroundY(bx, bz);
              let by = THREE.MathUtils.lerp(fa.y, st.targetY + 0.28 + Math.sin(fa.phase * 3.4) * 0.18, Math.min(1, dt * 3.0));
              if (this.explorerSolidAt(bx, bz, 0.28, by)) {
                const colI = this.resolveCircleWorldCollisions(bx, bz, 0.32, { ignoreNpcs: true, ignoreExplorer: true });
                bx = colI.x;
                bz = colI.z;
                by = Math.max(by, bgy + 1.9);
              }
              fa.x = bx;
              fa.z = bz;
              fa.y = by;
            } else {
              st.perched = true;
              st.waitTimer = 2.0 + Math.random() * 2.6;
            }
            fa.group.position.set(fa.x, fa.y, fa.z);
            fa.group.rotation.y = fa.angle;
            if (fa.insectWings) {
              const flap = Math.sin(this.elapsed * (isD ? 28.0 : 12.5) + fa.phase) * (isD ? 0.34 : 0.85);
              fa.insectWings[0].rotation.z = flap;
              fa.insectWings[1].rotation.z = -flap;
            }
          }
          if (fa.shadowMesh) {
            const bgy = this.effectiveGroundY(fa.x, fa.z);
            fa.shadowMesh.position.set(fa.x, bgy + 0.04, fa.z);
          }
        }
      } else if (fa.kind === 'jellyfish') {
        const valid = depth > 0.45;
        fa.group.visible = valid;
        if (valid) {
          fa.phase += dt * 1.9;
          fa.x = fa.homeX + Math.sin(fa.phase * 0.28) * 0.7;
          fa.z = THREE.MathUtils.clamp(
            fa.homeZ + Math.cos(fa.phase * 0.22) * 0.55,
            m.shoreZ + 1.4,
            m.maxZ - 1.1,
          );
          const jgy = this.effectiveGroundY(fa.x, fa.z);
          const jwy = this.waterHeightAt(fa.x, fa.z, this.elapsed);
          const pulse = Math.sin(fa.phase);
          fa.y = THREE.MathUtils.clamp(
            jgy + 0.55 + (jwy - jgy - 0.65) * 0.55 + pulse * 0.14,
            jgy + 0.42,
            jwy - 0.28,
          );
          fa.group.position.set(fa.x, fa.y, fa.z);
          if (fa.jellyBell) {
            fa.jellyBell.scale.set(1 + pulse * 0.14, 1 - pulse * 0.18, 1 + pulse * 0.14);
          }
          if (fa.jellyTentacles) {
            fa.jellyTentacles.forEach((t, ti) => {
              t.rotation.z = Math.sin(fa.phase * 1.1 + ti) * 0.14;
            });
          }
          if (fa.jellyMat) {
            fa.jellyMat.emissiveIntensity = isNightMode ? 1.15 + pulse * 0.25 : 0.18;
          }
        }
      } else if (fa.kind === 'manta_ray') {
        const valid = depth > 0.42;
        fa.group.visible = valid;
        if (fa.shadowMesh) fa.shadowMesh.visible = valid;
        if (valid) {
          fa.turnTimer -= dt;
          if (fa.turnTimer <= 0) {
            fa.turnTimer = 2.8 + Math.random() * 2.5;
            fa.angle += (Math.random() - 0.5) * 0.9;
          }
          const nx = fa.x + Math.sin(fa.angle) * fa.speed * dt;
          const nz = fa.z + Math.cos(fa.angle) * fa.speed * dt;
          const aheadDepthM =
            this.waterHeightAt(nx + Math.sin(fa.angle) * 1.1, nz + Math.cos(fa.angle) * 1.1, this.elapsed) -
            this.effectiveGroundY(nx + Math.sin(fa.angle) * 1.1, nz + Math.cos(fa.angle) * 1.1);
          const colM = this.resolveCircleWorldCollisions(nx, nz, 0.42, { ignoreNpcs: true });
          if (nx < -m.halfW + 1.8 || nx > m.halfW - 1.8 || nz > m.maxZ - 1.5 || nz < m.shoreZ + 1.4 || aheadDepthM < 0.55 || colM.hit) {
            if (colM.hit) {
              fa.x = THREE.MathUtils.clamp(colM.x, -m.halfW + 1.8, m.halfW - 1.8);
              fa.z = THREE.MathUtils.clamp(colM.z, m.minZ + 1.5, m.maxZ - 1.5);
            }
            fa.angle += Math.PI * 0.68;
          } else {
            fa.x = nx;
            fa.z = nz;
          }
          const rgy = this.effectiveGroundY(fa.x, fa.z);
          const rwy = this.waterHeightAt(fa.x, fa.z, this.elapsed);
          fa.y = THREE.MathUtils.lerp(fa.y, rgy + Math.min(0.42, (rwy - rgy) * 0.4), dt * 2.2);
          fa.group.position.set(fa.x, fa.y, fa.z);
          fa.group.rotation.y = fa.angle;
          fa.phase += dt * 3.1;
          if (fa.rayWings) {
            const wFlap = Math.sin(fa.phase) * 0.28;
            fa.rayWings[0].rotation.z = wFlap;
            fa.rayWings[1].rotation.z = -wFlap;
          }
          if (fa.shadowMesh) {
            const h = Math.max(0.08, fa.y - rgy);
            fa.shadowMesh.position.set(
              fa.x + THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.6, -1.6, 1.6),
              rgy + 0.035,
              fa.z + THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.6, -1.6, 1.6),
            );
            fa.shadowMesh.rotation.y = fa.angle;
          }
        }
      } else if (fa.kind === 'living_clam') {
        const cgy = this.effectiveGroundY(fa.x, fa.z);
        fa.group.position.set(fa.x, cgy + 0.01, fa.z);
        if (fa.clamLid) {
          const shut = waveHit || fa.startleTimer > 0.1;
          const targetOpen = shut ? 0.02 : -0.32 - Math.abs(Math.sin(this.elapsed * 0.45 + fa.phase)) * 0.24;
          fa.clamLid.rotation.x = THREE.MathUtils.lerp(fa.clamLid.rotation.x, targetOpen, dt * (shut ? 12.0 : 2.2));
        }
      } else if (fa.kind === 'starfish') {
        fa.turnTimer -= dt;
        if (fa.turnTimer <= 0) {
          fa.turnTimer = 3.5 + Math.random() * 4.5;
          fa.angle += (Math.random() - 0.5) * 1.4;
        }
        const nx = fa.x + Math.sin(fa.angle) * fa.speed * dt;
        const nz = fa.z + Math.cos(fa.angle) * fa.speed * dt;
        const colS = this.resolveCircleWorldCollisions(nx, nz, 0.22, { ignoreNpcs: true });
        if (nx > -m.halfW + 1.3 && nx < m.halfW - 1.3 && nz > m.minZ + 1.6 && nz < m.maxZ - 1.3 && !colS.hit) {
          fa.x = nx;
          fa.z = nz;
        } else {
          fa.angle += Math.PI * 0.7;
        }
        const sgy = this.effectiveGroundY(fa.x, fa.z);
        fa.group.position.set(fa.x, sgy + 0.015, fa.z);
        fa.group.rotation.y = fa.angle;
      }
    }

    // Update ALL free-placed props with full environmental reactivity (buoyancy, wave drag, wetness, material-based damage/dissolution, living fauna AI!)
    for (let fpi = this.freeProps.length - 1; fpi >= 0; fpi--) {
      const fp = this.freeProps[fpi];
      const gy = this.effectiveGroundY(fp.x, fp.z);
      const wy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
      const isBird = fp.kind === 'bird' || fp.kind === 'pelican';
      const isFish = fp.kind === 'fish_prop';
      const isDolphin = fp.kind === 'dolphin';
      const isSeahorse = fp.kind === 'seahorse';
      const isOctopus = fp.kind === 'octopus';
      const matClass = getAssetMaterialClass(fp.kind);
      const isLiving = isLivingKind(fp.kind);
      if (fp.startleTimer && fp.startleTimer > 0) {
        fp.startleTimer = Math.max(0, fp.startleTimer - dt);
      }
      if (this.quakeTimer > 0 || this.tsunamiPhase !== 'none') {
        fp.startleTimer = Math.max(fp.startleTimer ?? 0, 1.4);
      }

      // Smooth damped erosion for silky-smooth progressive crack & wear transitions
      fp.smoothErosion = THREE.MathUtils.damp(fp.smoothErosion, fp.erosion, 3.6, dt);

      // Natural Life Cycle for ALL living creatures & plants: Tumbuh -> Subur -> Layu -> Mati
      let lifeScaleMul = 1.0;
      let lifeWilt = 0.0;
      if (isLiving) {
        fp.lifeAge += dt;
        const lp = Math.min(1, fp.lifeAge / Math.max(1, fp.lifeDuration));
        if (lp < 0.28) {
          fp.lifeStage = 'growing';
          lifeScaleMul = THREE.MathUtils.lerp(0.42, 1.0, lp / 0.28);
        } else if (lp < 0.72) {
          fp.lifeStage = 'thriving';
          lifeScaleMul = 1.0;
        } else if (lp < 0.94) {
          fp.lifeStage = 'wilting';
          lifeWilt = (lp - 0.72) / 0.22;
          lifeScaleMul = THREE.MathUtils.lerp(1.0, 0.84, lifeWilt);
          if (Math.random() < dt * 0.28) {
            this.spawnBurst(fp.x, fp.y + 0.45, fp.z, matClass === 'foliage' ? 0xb8964c : 0xc2b29f, 1);
          }
        } else {
          fp.lifeStage = 'dead';
          const deadT = (lp - 0.94) / 0.06;
          lifeWilt = 1.0;
          lifeScaleMul = Math.max(0.28, THREE.MathUtils.lerp(0.84, 0.28, deadT));
          if (lp >= 1.0) {
            this.shatterFreePropAt(fpi, false);
            continue;
          }
        }
      }

      // Water-object contact physics: expanding ripples & soft foam splashes when moving/sitting in water
      const contactDepth = wy - gy;
      if (!fp.suspended && !fp.isAirborne && contactDepth > 0.04) {
        fp.wakeTimer -= dt;
        if (fp.wakeTimer <= 0) {
          const fl = this.getWaterFlowAt(fp.x, fp.z);
          const relSpd = Math.hypot(fp.vx - fl.fx, fp.vz - fl.fz);
          if (relSpd > 0.22 || fp.buoyant) {
            const rad = THREE.MathUtils.clamp((0.85 + relSpd * 0.45) * fp.scale, 0.75, 2.35);
            this.spawnWaterRipple(fp.x, fp.z, rad);
            fp.wakeTimer = THREE.MathUtils.clamp(1.35 - relSpd * 0.35, 0.42, 1.4);
          } else {
            fp.wakeTimer = 0.85;
          }
        }
      }

      // Let the NPC carrying/riding the single real surfboard drive its position without gravity fighting it!
      if (
        this.surfboardRider &&
        this.surfboardRider.boardId === fp.id &&
        this.surfboardRider.state !== 'to_board' &&
        !fp.suspended &&
        !(this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id)
      ) {
        continue;
      }

      // Check universal suspended (lifted/dragged) & airborne (dropped from air) FIRST so EVERY object — including birds & sea animals — can be picked up, moved in X/Y/Z, dropped with gravity, toppled, and destroyed!
      if (fp.suspended) {
        fp.visual.group.position.set(fp.x, fp.y, fp.z);
        fp.visual.group.rotation.set(fp.tiltX, fp.rotY, fp.tiltZ);
        fp.visual.group.scale.setScalar(fp.scale);
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = true;
          const baseSurf = Math.max(gy, wy);
          const h = Math.max(0.1, fp.y - baseSurf);
          fp.shadowMesh.position.set(fp.x, baseSurf + 0.05, fp.z);
          fp.shadowMesh.scale.setScalar(Math.max(0.35, 1 - h * 0.08) * fp.scale);
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.08, 0.36 - h * 0.045);
        }
        continue;
      }

      if (fp.isAirborne) {
        fp.vy -= 14.5 * dt;
        fp.y += fp.vy * dt;
        fp.x = THREE.MathUtils.clamp(fp.x + fp.vx * dt, -m.halfW + 0.85, m.halfW - 0.85);
        fp.z = THREE.MathUtils.clamp(fp.z + fp.vz * dt, m.minZ + 0.85, m.maxZ - 0.85);
        fp.tiltX += fp.vTiltX * dt;
        fp.tiltZ += fp.vTiltZ * dt;
        const hitWater = wy > gy + 0.08 && fp.y <= wy + 0.04;
        const hitSand = fp.y <= gy - 0.02;
        if (hitWater && (fp.buoyant || isBird || isFish || isDolphin || isSeahorse || isOctopus || fp.kind === 'jellyfish' || fp.kind === 'manta_ray' || fp.y > gy + 0.05)) {
          const impact = Math.abs(fp.vy);
          fp.y = wy + (isBird ? 0.16 : -0.04);
          fp.isAirborne = false;
          fp.wetness = 1;
          fp.vTiltX = 0;
          fp.vTiltZ = 0;
          this.spawnSplashPlume(fp.x, wy + 0.05, fp.z, Math.min(1.65, 0.45 + impact * 0.16));
          this.spawnWaterRipple(fp.x, fp.z, Math.min(3.2, 1.4 + impact * 0.22));
          this.audio.playPropPlace('water');
          if (isBird) {
            // Pelican/bird startled by splash takes off softly instead of sinking!
            fp.startleTimer = 2.0;
            fp.vy = 0;
          } else if (!fp.buoyant && impact > 5.0) {
            fp.hp -= Math.round((impact - 4.0) * 6);
            fp.vy = -impact * 0.18;
          } else {
            fp.vy = 0;
          }
          if (fp.hp <= 0) {
            this.shatterFreePropAt(fpi, false);
            continue;
          }
        } else if (hitSand) {
          const impact = Math.abs(fp.vy);
          fp.y = gy - 0.02;
          if (impact > 4.2) {
            this.spawnSandClumps(fp.x, gy + 0.14, fp.z, Math.min(6, Math.round(impact * 0.55)), 2.2);
            this.erodeSandCircle(fp.x, fp.z, 0.72, Math.min(0.18, impact * 0.018));
            this.audio.playPropPlace('sand');
            const dmg = Math.round((impact - 3.6) * (matClass === 'sand' ? 18 : matClass === 'brick' || matClass === 'wood' ? 12 : 9));
            fp.hp -= dmg;
            fp.erosion += dmg / Math.max(40, fp.maxHp);
            // Tip / topple + rolling spin on heavy drop impact!
            if (impact > 5.6 || Math.hypot(fp.tiltX, fp.tiltZ) > 0.55) {
              const dir = Math.random() * Math.PI * 2;
              fp.tiltX += Math.cos(dir) * 0.65;
              fp.tiltZ += Math.sin(dir) * 0.65;
              fp.vTiltX = Math.cos(dir) * 2.4;
              fp.vTiltZ = Math.sin(dir) * 2.4;
              fp.toppled = true;
            }
            if (fp.buoyant || matClass === 'light_prop' || matClass === 'wood') {
              fp.vy = impact * 0.26;
              fp.vTiltX *= 0.55;
              fp.vTiltZ *= 0.55;
              fp.vx *= 0.65;
              fp.vz *= 0.65;
              if (fp.vy < 1.2) fp.isAirborne = false;
            } else {
              fp.vy = 0;
              fp.vTiltX = 0;
              fp.vTiltZ = 0;
              fp.isAirborne = false;
            }
          } else {
            fp.vy = 0;
            fp.vTiltX = 0;
            fp.vTiltZ = 0;
            fp.isAirborne = false;
            this.audio.playPropPlace(this.propSoundMaterial(fp.kind));
          }
          if (fp.hp <= 0) {
            this.shatterFreePropAt(fpi, false);
            continue;
          }
        }
        fp.visual.group.position.set(fp.x, fp.y, fp.z);
        fp.visual.group.rotation.set(fp.tiltX, fp.rotY, fp.tiltZ);
        fp.visual.group.scale.setScalar(fp.scale);
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = true;
          const baseSurf = Math.max(gy, wy);
          const h = Math.max(0.08, fp.y - baseSurf);
          fp.shadowMesh.position.set(fp.x, baseSurf + 0.05, fp.z);
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.06, 0.34 - h * 0.05);
        }
        continue;
      }

      if (fp.hp <= 0) {
        this.shatterFreePropAt(fpi, false);
        continue;
      }

      if (isBird) {
        // Truly FREE-SOARING birds & wave-skimming PELICANS — automatically swoop to sheltered perches and tuck wings during rain/storm/high wind!
        const isPelican = fp.kind === 'pelican';
        const isStormy = this.weatherMode === 'storm' || this.windStrength > 0.72;
        const seekShelter =
          this.weatherMode === 'rain' || this.weatherMode === 'storm' || this.windStrength > 0.72 || isHazard;
        const seed = fp.id.length * 13 + (isPelican ? 3 : 0);

        if (seekShelter) {
          let perch = this.birdPerch.get(fp.id);
          if (!perch) {
            const p = this.pickBirdShelterPerch(fp.x, fp.z, seed);
            perch = { x: p.x, y: p.y, z: p.z, perched: false, yaw: p.yaw, retarget: 0 };
            this.birdPerch.set(fp.id, perch);
          }
          const dxP = perch.x - fp.x;
          const dzP = perch.z - fp.z;
          const dP = Math.hypot(dxP, dzP);
          if (dP > 0.28 || Math.abs(fp.y - perch.y) > 0.22) {
            perch.perched = false;
            const approachSpd = isStormy ? 3.2 : 2.6;
            const step = Math.min(dP, approachSpd * dt);
            if (dP > 0.02) {
              fp.x += (dxP / dP) * step;
              fp.z += (dzP / dP) * step;
              fp.rotY = Math.atan2(dxP, dzP);
            }
            fp.y = THREE.MathUtils.damp(fp.y, perch.y + Math.min(1.4, dP * 0.28), 3.4, dt);
            fp.visual.group.position.set(fp.x, fp.y, fp.z);
            fp.visual.group.rotation.set(0.14, fp.rotY, Math.sin(this.elapsed * 3.0 + seed) * 0.12);
            if (fp.visual.birdWings) {
              const flap = Math.sin(this.elapsed * 7.8 + fp.phase * 2) * 0.44;
              fp.visual.birdWings[0].rotation.z = -flap;
              fp.visual.birdWings[1].rotation.z = flap;
            }
          } else {
            // Safely perched! Tuck/fold wings, crouch slightly & shiver gently against wind gusts
            perch.perched = true;
            const shiver = (isStormy ? 0.028 : 0.012) * Math.sin(this.elapsed * 22 + seed);
            fp.x = perch.x;
            fp.z = perch.z;
            fp.y = THREE.MathUtils.damp(fp.y, perch.y - 0.04, 6.0, dt);
            fp.visual.group.position.set(fp.x + shiver, fp.y, fp.z);
            fp.visual.group.rotation.set(0.16, perch.yaw + Math.sin(this.elapsed * 0.7 + seed) * 0.12, shiver * 1.4);
            if (fp.visual.birdWings) {
              fp.visual.birdWings[0].rotation.z = THREE.MathUtils.lerp(fp.visual.birdWings[0].rotation.z, 0.36, Math.min(1, dt * 6));
              fp.visual.birdWings[1].rotation.z = THREE.MathUtils.lerp(fp.visual.birdWings[1].rotation.z, -0.36, Math.min(1, dt * 6));
            }
          }
          if (this.rainIntensity > 0.05) {
            fp.wetness = Math.min(1, fp.wetness + dt * this.rainIntensity * ENVIRONMENT_RESPONSE_MAP.fauna.rainWetRate * 0.45);
          }
          if (fp.shadowMesh) {
            fp.shadowMesh.visible = true;
            const baseH = Math.max(gy, wy);
            fp.shadowMesh.position.set(fp.x, baseH + 0.05, fp.z);
            (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
              (isNightMode ? 0.04 : 0.16) * (this.isSoftwareGl ? 1.0 : 0.48);
          }
          continue;
        }

        // Weather cleared — leave perch and soar freely again!
        if (this.birdPerch.has(fp.id)) this.birdPerch.delete(fp.id);
        const bMult = isQuietTime || isWinter ? 0.72 : 1.0;
        fp.phase += dt * (isPelican ? 0.36 : 0.46) * bMult;
        const turnRate =
          (Math.sin(this.elapsed * 0.55 + fp.id.length * 1.7) * 0.62 +
            Math.cos(this.elapsed * 0.31 + fp.phase) * 0.38) *
          0.85;
        fp.rotY += turnRate * dt;
        const flySpeed = (isPelican ? 2.25 : 2.85) * bMult;
        const windDriftMul = ENVIRONMENT_RESPONSE_MAP.fauna.windDrag * (isPelican ? 0.72 : 0.92);
        let nx = fp.x + (Math.sin(fp.rotY) * flySpeed + this.windVecX * windDriftMul * 1.25) * dt;
        let nz = fp.z + (Math.cos(fp.rotY) * flySpeed + this.windVecZ * windDriftMul * 1.25) * dt;
        const skyLimX = m.halfW - 1.2;
        const skyMinZ = m.minZ + 1.2;
        const skyMaxZ = m.maxZ - 1.2;
        if (nx < -skyLimX || nx > skyLimX || nz < skyMinZ || nz > skyMaxZ) {
          const toCenter = Math.atan2(-fp.x, -fp.z);
          fp.rotY = THREE.MathUtils.lerp(fp.rotY, toCenter, Math.min(1, dt * 2.4));
          nx = THREE.MathUtils.clamp(nx, -skyLimX, skyLimX);
          nz = THREE.MathUtils.clamp(nz, skyMinZ, skyMaxZ);
        }
        fp.x = nx;
        fp.z = nz;
        const overWater = wy > gy + 0.14;
        const obstacleAhead = this.explorerSolidAt(nx, nz, 0.75, fp.y);
        const startleBoost = (fp.startleTimer && fp.startleTimer > 0.1 ? 1.15 : 0) + (obstacleAhead ? 2.4 : 0);
        const skimCycle = isPelican && overWater && !obstacleAhead && this.rainIntensity < 0.35
          ? (Math.sin(this.elapsed * 0.42 + fp.id.length * 1.3) * 0.5 + 0.5)
          : 0;
        const altBase = isPelican
          ? THREE.MathUtils.lerp(4.2, 1.55, skimCycle)
          : 4.9;
        const waveClearance = overWater ? wy + 0.68 : gy + 0.85;
        const targetHoverY = Math.max(
          waveClearance,
          Math.max(gy, wy) + altBase * 0.55 + startleBoost + Math.sin(fp.phase * 1.9 + fp.id.length) * 0.48,
        );
        fp.y = THREE.MathUtils.damp(fp.y, targetHoverY, obstacleAhead ? 6.0 : 3.2, dt);
        fp.visual.group.position.set(fp.x, fp.y, fp.z);
        if (isPelican && overWater && fp.y - wy < 1.15) {
          fp.wakeTimer -= dt;
          if (fp.wakeTimer <= 0) {
            fp.wakeTimer = 0.38;
            this.spawnWaterRipple(fp.x, fp.z, 1.05);
            if (Math.random() < 0.45) {
              this.spawnSplashPlume(fp.x, wy + 0.04, fp.z, 0.28);
            }
          }
          fp.wetness = Math.min(1, fp.wetness + dt * 0.35);
        } else {
          fp.wetness = Math.max(0, fp.wetness - dt * ENVIRONMENT_RESPONSE_MAP.fauna.drySpeed * (1 - this.humidity * 0.72));
        }
        fp.visual.group.rotation.set(
          Math.cos(fp.phase * 1.9 + fp.id.length) * 0.09 + this.windVecZ * 0.08,
          fp.rotY,
          THREE.MathUtils.clamp(-turnRate * 0.36 - this.windVecX * 0.14, -0.48, 0.48),
        );
        if (fp.visual.birdWings) {
          const glideMask = startleBoost > 0.1 || Math.sin(this.elapsed * 0.75 + fp.id.length * 2.1) > -0.25 ? 1.0 : 0.18;
          const flap = Math.sin(this.elapsed * 5.2 + fp.phase * 2) * 0.48 * glideMask;
          fp.visual.birdWings[0].rotation.z = -flap;
          fp.visual.birdWings[1].rotation.z = flap;
        }
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = true;
          const baseH = Math.max(gy, wy);
          const h = fp.y + 1.45 - baseH;
          const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.52, -2.8, 2.8);
          const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.52, -2.8, 2.8);
          fp.shadowMesh.position.set(fp.x + ox, baseH + 0.05, fp.z + oz);
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (isNightMode ? 0.04 : 0.18) * (this.isSoftwareGl ? 1.0 : 0.48);
        }
        continue;
      }

      if (isFish || isDolphin || isSeahorse || isOctopus) {
        // FREE-ROAMING ocean creatures! No rubber-band lock to homeX/Z — swept by waves & currents!
        const swimCurrX = Math.sin(this.elapsed * 0.32 + fp.z * 0.35 + fp.phase) * (0.22 + this.oceanChop * 0.32);
        const swimCurrZ = Math.cos(this.elapsed * 0.26 + fp.x * 0.28) * (0.16 + this.oceanChop * 0.24);
        let speedBase = isDolphin ? 1.35 : isFish ? 0.85 : isOctopus ? 0.52 : 0.28;
        if (isHazard) speedBase *= 1.65;
        else if (isQuietTime || isWinter) speedBase *= 0.62;
        fp.phase += dt * (isDolphin ? 1.6 : isFish ? 1.5 : isOctopus ? 1.25 : 0.9);
        const steerX = Math.sin(fp.rotY) * speedBase + swimCurrX + fp.vx;
        const steerZ = Math.cos(fp.rotY) * speedBase + swimCurrZ + fp.vz;
        fp.vx *= Math.exp(-dt * 2.2);
        fp.vz *= Math.exp(-dt * 2.2);
        if (Math.random() < dt * (isHazard ? 1.1 : 0.45)) {
          fp.rotY += (Math.random() - 0.5) * (isHazard ? 2.0 : 1.15);
        }
        if (isHazard && fp.z < m.maxZ - 2.4) {
          fp.rotY = THREE.MathUtils.lerp(fp.rotY, 0.0, dt * 1.2);
        }
        let nx = fp.x + steerX * dt;
        let nz = fp.z + steerZ * dt;
        if (nx < -m.halfW + 1.0 || nx > m.halfW - 1.0) {
          fp.rotY = Math.atan2(-fp.x, Math.cos(fp.rotY));
          nx = THREE.MathUtils.clamp(nx, -m.halfW + 1.0, m.halfW - 1.0);
        }
        if (nz > m.maxZ - 1.0 || nz < m.minZ + 1.0) {
          fp.rotY += Math.PI * 0.68;
          nz = THREE.MathUtils.clamp(nz, m.minZ + 1.0, m.maxZ - 1.0);
        }
        const aheadDepth = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
        const colSea = this.resolveCircleWorldCollisions(nx, nz, isDolphin ? 0.44 : 0.28, { ignoreFreeId: fp.id, ignoreNpcs: true });
        if (aheadDepth < (isDolphin ? 0.38 : 0.28)) {
          const sea = this.findNearestWaterPos(fp.x, fp.z, isDolphin ? 0.5 : 0.42);
          fp.rotY = Math.atan2(sea.x - fp.x, sea.z - fp.z);
          const safe = this.resolveCircleWorldCollisions(
            THREE.MathUtils.lerp(fp.x, sea.x, Math.min(1, dt * 1.5)),
            THREE.MathUtils.lerp(fp.z, sea.z, Math.min(1, dt * 1.5)),
            isDolphin ? 0.44 : 0.28,
            { ignoreFreeId: fp.id, ignoreNpcs: true },
          );
          fp.x = safe.x;
          fp.z = safe.z;
        } else if (colSea.hit) {
          fp.x = THREE.MathUtils.clamp(colSea.x, -m.halfW + 1.0, m.halfW - 1.0);
          fp.z = THREE.MathUtils.clamp(colSea.z, m.minZ + 1.0, m.maxZ - 1.0);
          fp.rotY += Math.PI * 0.65;
        } else {
          fp.x = nx;
          fp.z = nz;
        }
        fp.visual.group.visible = true;
        const gy2 = this.effectiveGroundY(fp.x, fp.z);
        const wy2 = this.waterHeightAt(fp.x, fp.z, this.elapsed);
        const depth2 = Math.max(0.2, wy2 - gy2);
        let fy = gy2 + Math.min(0.68, depth2 * 0.52);
        let pitchX = 0;
        if (isDolphin) {
          // Graceful leaping dolphin arc in calm/sunny waves!
          const leapWave = isQuietTime ? -0.05 : Math.max(0, Math.sin(this.elapsed * 1.4 + fp.id.length) - 0.55) * 1.95;
          fy = wy2 - 0.14 + leapWave;
          pitchX = Math.cos(this.elapsed * 1.4 + fp.id.length) * (leapWave > 0.05 ? -0.45 : -0.08);
        } else if (isSeahorse) {
          fy = gy2 + Math.min(0.65, depth2 * 0.55) + Math.sin(this.elapsed * 2.2 + fp.phase) * 0.12;
        } else if (isOctopus) {
          fy = gy2 + 0.18 + Math.max(0, Math.sin(this.elapsed * 1.8 + fp.phase)) * Math.min(0.45, depth2 * 0.35);
          if (fp.visual.jellyBell) {
            const p = Math.sin(this.elapsed * 3.2 + fp.phase);
            fp.visual.jellyBell.scale.set(1 + p * 0.12, 1 - p * 0.14, 1 + p * 0.12);
          }
        }
        fp.visual.group.position.set(fp.x, fy, fp.z);
        fp.visual.group.rotation.set(pitchX, fp.rotY, 0);
        if (fp.visual.fishTail) {
          fp.visual.fishTail.rotation.y = Math.sin(this.elapsed * (isDolphin ? 7.5 : 10.5) + fp.phase) * 0.44;
        }
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = true;
          const h = Math.max(0.08, fy - gy2);
          const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.6, -1.6, 1.6);
          const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.6, -1.6, 1.6);
          fp.shadowMesh.position.set(fp.x + ox, gy2 + 0.035, fp.z + oz);
          fp.shadowMesh.rotation.y = fp.rotY;
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (isNightMode ? 0.06 : Math.max(0.08, 0.34 - h * 0.1)) * (this.isSoftwareGl ? 1.0 : 0.46);
        }
        continue;
      }

      if (fp.kind === 'butterfly') {
        const isD = Boolean(fp.visual.insectIsDragonfly);
        const badBugWeather = isStormyOrNight || this.rainIntensity > 0.25 || this.windStrength > 0.65;
        let st = this.insectState.get(fp.id);
        if (!st) {
          const flora = this.pickFloraPoint();
          st = {
            targetX: flora ? flora.x : fp.homeX,
            targetY: flora ? flora.y + 0.14 : this.effectiveGroundY(fp.homeX, fp.homeZ) + 1.2,
            targetZ: flora ? flora.z : fp.homeZ,
            waitTimer: 0.6 + Math.random() * 1.4,
            perched: false,
          };
          this.insectState.set(fp.id, st);
        }
        if (badBugWeather) {
          fp.visual.group.visible = !isNightMode && this.rainIntensity < 0.72 && !isHazard;
          if (fp.shadowMesh) fp.shadowMesh.visible = false;
          if (fp.visual.group.visible) {
            const shelterY = this.effectiveGroundY(st.targetX, st.targetZ) + 0.35;
            fp.x = THREE.MathUtils.lerp(fp.x, st.targetX, Math.min(1, dt * 1.8));
            fp.z = THREE.MathUtils.lerp(fp.z, st.targetZ, Math.min(1, dt * 1.8));
            fp.y = THREE.MathUtils.lerp(fp.y, shelterY, Math.min(1, dt * 2.2));
            fp.visual.group.position.set(fp.x, fp.y, fp.z);
            if (fp.visual.insectWings) {
              fp.visual.insectWings[0].rotation.z = THREE.MathUtils.lerp(fp.visual.insectWings[0].rotation.z, 1.05, Math.min(1, dt * 6));
              fp.visual.insectWings[1].rotation.z = THREE.MathUtils.lerp(fp.visual.insectWings[1].rotation.z, -1.05, Math.min(1, dt * 6));
            }
          }
        } else {
          fp.visual.group.visible = true;
          if (fp.shadowMesh) fp.shadowMesh.visible = true;
          fp.phase += dt * (isD ? 1.85 : 1.05) * (isWinter ? 0.55 : 1.0);
          const dGoal = Math.hypot(st.targetX - fp.x, st.targetZ - fp.z);
          if (st.perched) {
            st.waitTimer -= dt;
            fp.y = THREE.MathUtils.lerp(fp.y, st.targetY + Math.sin(fp.phase * 1.7) * 0.03, Math.min(1, dt * 4));
            fp.visual.group.position.set(fp.x, fp.y, fp.z);
            if (fp.visual.insectWings) {
              const calmFlap = Math.sin(this.elapsed * 3.0 + fp.phase) * 0.2 + (isD ? 0.08 : 0.7);
              fp.visual.insectWings[0].rotation.z = calmFlap;
              fp.visual.insectWings[1].rotation.z = -calmFlap;
            }
            if (st.waitTimer <= 0) {
              const flora = this.pickFloraPoint();
              if (flora) {
                st.targetX = flora.x + (Math.random() - 0.5) * 0.55;
                st.targetY = flora.y + 0.14;
                st.targetZ = flora.z + (Math.random() - 0.5) * 0.55;
              } else {
                st.targetX = fp.homeX + (Math.random() - 0.5) * 3.2;
                st.targetZ = fp.homeZ + (Math.random() - 0.5) * 2.2;
                st.targetY = this.effectiveGroundY(st.targetX, st.targetZ) + (isD ? 1.15 : 1.45);
              }
              st.perched = false;
            }
          } else {
            const flySpd = isD ? 1.8 : 1.12;
            if (dGoal > 0.22) {
              const dxB = st.targetX - fp.x;
              const dzB = st.targetZ - fp.z;
              let bx = fp.x + (dxB / dGoal) * Math.min(dGoal, flySpd * dt) + Math.sin(fp.phase * 3.1) * 0.008;
              let bz = fp.z + (dzB / dGoal) * Math.min(dGoal, flySpd * dt) + Math.cos(fp.phase * 2.5) * 0.008;
              fp.rotY = Math.atan2(dxB, dzB);
              const bgy = this.effectiveGroundY(bx, bz);
              let by = THREE.MathUtils.lerp(fp.y, st.targetY + 0.28 + Math.sin(fp.phase * 3.2) * 0.18, Math.min(1, dt * 3.0));
              if (this.explorerSolidAt(bx, bz, 0.28, by)) {
                const colB = this.resolveCircleWorldCollisions(bx, bz, 0.3, { ignoreFreeId: fp.id, ignoreNpcs: true, ignoreExplorer: true });
                bx = colB.x;
                bz = colB.z;
                by = Math.max(by, bgy + 1.9);
              }
              fp.x = bx;
              fp.z = bz;
              fp.y = by;
            } else {
              st.perched = true;
              st.waitTimer = 2.0 + Math.random() * 2.6;
            }
            fp.visual.group.position.set(fp.x, fp.y, fp.z);
            fp.visual.group.rotation.set(0, fp.rotY, 0);
            if (fp.visual.insectWings) {
              const flap = Math.sin(this.elapsed * (isD ? 28.0 : 12.5) + fp.phase) * (isD ? 0.34 : 0.86);
              fp.visual.insectWings[0].rotation.z = flap;
              fp.visual.insectWings[1].rotation.z = -flap;
            }
          }
          if (fp.shadowMesh) {
            const bgy = this.effectiveGroundY(fp.x, fp.z);
            fp.shadowMesh.position.set(fp.x, Math.max(bgy, wy) + 0.04, fp.z);
            (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity = this.isSoftwareGl ? 0.16 : 0.07;
          }
        }
        continue;
      }

      if (fp.kind === 'jellyfish') {
        // Free-drifting bioluminescent jellyfish swept gently by sea current!
        const jCurrX = Math.sin(this.elapsed * 0.24 + fp.z * 0.3) * (0.2 + this.oceanChop * 0.26);
        const jCurrZ = Math.cos(this.elapsed * 0.19 + fp.x * 0.25) * (0.14 + this.oceanChop * 0.18);
        fp.phase += dt * (isHazard ? 2.6 : 1.8);
        fp.x = THREE.MathUtils.clamp(fp.x + (jCurrX + fp.vx) * dt, -m.halfW + 1.0, m.halfW - 1.0);
        fp.z = THREE.MathUtils.clamp(fp.z + (jCurrZ + fp.vz) * dt, m.minZ + 1.0, m.maxZ - 1.0);
        fp.vx *= Math.exp(-dt * 2.0);
        fp.vz *= Math.exp(-dt * 2.0);
        if (wy - gy <= 0.38) {
          const sea = this.findNearestWaterPos(fp.x, fp.z, 0.45);
          fp.x = THREE.MathUtils.lerp(fp.x, sea.x, Math.min(1, dt * 1.4));
          fp.z = THREE.MathUtils.lerp(fp.z, sea.z, Math.min(1, dt * 1.4));
        }
        const colJ = this.resolveCircleWorldCollisions(fp.x, fp.z, 0.3, { ignoreFreeId: fp.id, ignoreNpcs: true });
        fp.x = THREE.MathUtils.clamp(colJ.x, -m.halfW + 1.0, m.halfW - 1.0);
        fp.z = THREE.MathUtils.clamp(colJ.z, m.minZ + 1.0, m.maxZ - 1.0);
        fp.visual.group.visible = true;
        if (fp.shadowMesh) fp.shadowMesh.visible = false;
        {
          const jgy = this.effectiveGroundY(fp.x, fp.z);
          const jwy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
          const pulse = Math.sin(fp.phase);
          const jy = THREE.MathUtils.clamp(
            jgy + 0.45 + (jwy - jgy - 0.55) * 0.55 + pulse * 0.14,
            jgy + 0.36,
            jwy - 0.24,
          );
          fp.visual.group.position.set(fp.x, jy, fp.z);
          if (fp.visual.jellyBell) {
            fp.visual.jellyBell.scale.set(1 + pulse * 0.14, 1 - pulse * 0.18, 1 + pulse * 0.14);
          }
          if (fp.visual.jellyTentacles) {
            fp.visual.jellyTentacles.forEach((t, ti) => {
              t.rotation.z = Math.sin(fp.phase * 1.1 + ti) * 0.14;
            });
          }
          if (fp.visual.jellyMat) {
            fp.visual.jellyMat.emissiveIntensity = isNightMode ? 1.25 + pulse * 0.28 : 0.22;
          }
        }
        continue;
      }

      if (fp.kind === 'manta_ray') {
        // Free-gliding manta ray across the entire expanded ocean!
        const rSpeed = isHazard ? 1.45 : isQuietTime || isWinter ? 0.65 : 0.95;
        fp.phase += dt * 1.15;
        if (Math.random() < dt * 0.45) {
          fp.rotY += (Math.random() - 0.5) * 1.2;
        }
        const nx = fp.x + (Math.sin(fp.rotY) * rSpeed + fp.vx) * dt;
        const nz = fp.z + (Math.cos(fp.rotY) * rSpeed + fp.vz) * dt;
        fp.vx *= Math.exp(-dt * 2.0);
        fp.vz *= Math.exp(-dt * 2.0);
        const aheadDepth = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
        const colR = this.resolveCircleWorldCollisions(nx, nz, 0.45, { ignoreFreeId: fp.id, ignoreNpcs: true });
        if (nx < -m.halfW + 1.2 || nx > m.halfW - 1.2 || nz > m.maxZ - 1.2 || nz < m.minZ + 1.2 || aheadDepth < 0.38 || colR.hit) {
          if (colR.hit) {
            fp.x = THREE.MathUtils.clamp(colR.x, -m.halfW + 1.2, m.halfW - 1.2);
            fp.z = THREE.MathUtils.clamp(colR.z, m.minZ + 1.2, m.maxZ - 1.2);
          }
          const sea = this.findNearestWaterPos(fp.x, fp.z, 0.48);
          fp.rotY = Math.atan2(sea.x - fp.x, sea.z - fp.z) + (Math.random() - 0.5) * 0.5;
        } else {
          fp.x = nx;
          fp.z = nz;
        }
        fp.visual.group.visible = true;
        if (fp.shadowMesh) fp.shadowMesh.visible = true;
        {
          const rgy = this.effectiveGroundY(fp.x, fp.z);
          const rwy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
          const ry = rgy + Math.min(0.45, (rwy - rgy) * 0.42);
          fp.visual.group.position.set(fp.x, ry, fp.z);
          fp.visual.group.rotation.set(0, fp.rotY, 0);
          if (fp.visual.rayWings) {
            const wFlap = Math.sin(this.elapsed * 3.1 + fp.phase) * 0.28;
            fp.visual.rayWings[0].rotation.z = wFlap;
            fp.visual.rayWings[1].rotation.z = -wFlap;
          }
          if (fp.shadowMesh) {
            const h = Math.max(0.08, ry - rgy);
            fp.shadowMesh.position.set(
              fp.x + THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.6, -1.6, 1.6),
              rgy + 0.035,
              fp.z + THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.6, -1.6, 1.6),
            );
            fp.shadowMesh.rotation.y = fp.rotY;
            (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
              (isNightMode ? 0.06 : 0.24) * (this.isSoftwareGl ? 1.0 : 0.46);
          }
        }
        continue;
      }

      // Compute active wave impulse & real ocean flow (swash + surut/backwash!)
      let waveHitPower = 0;
      let hitWaveId = 0;
      for (const w of this.waves) {
        const ci = Math.floor(
          THREE.MathUtils.clamp(((fp.x + w.width * 0.5) / w.width) * (w.cols - 1), 0, w.cols - 1),
        );
        if (!w.colDone[ci] && Math.abs(w.colZ[ci] - fp.z) < 1.35) {
          const p = (w.isTsunami ? 2.4 : 1.0) * w.power;
          if (p > waveHitPower) {
            waveHitPower = p;
            hitWaveId = w.id;
          }
        }
      }

      const depthNow = wy - gy;
      const submerged = depthNow > 0.02;
      const flow = this.getWaterFlowAt(fp.x, fp.z);

      // Big waves deposit wet sand onto low/toppled shoreline objects; subsequent seawater & backwash gradually uncover them!
      if (waveHitPower >= 1.25 && depthNow < 0.35 && fp.burial < 0.65 && (fp.toppled || matClass === 'stone' || matClass === 'brick' || matClass === 'sand')) {
        fp.burial = Math.min(0.65, fp.burial + dt * 0.14 * waveHitPower);
      } else if (fp.burial > 0 && (depthNow > 0.04 || waveHitPower > 0.05 || (flow.phase === 'backwash' && depthNow > -0.18))) {
        const unburyRate = 0.12 + waveHitPower * 0.32 + (flow.phase === 'backwash' ? 0.18 : 0);
        fp.burial = Math.max(0, fp.burial - dt * unburyRate);
        if (Math.random() < dt * 2.2) {
          this.spawnSandClumps(fp.x, gy + 0.12, fp.z, 1, 1.3);
        }
      }

      // Slow continuous erosion & destruction for sand buildings placed/standing in water!
      if (matClass === 'sand' && depthNow > 0.06) {
        fp.erosion += dt * (0.095 + Math.min(0.18, depthNow * 0.15));
        fp.hp -= dt * (12 + Math.min(18, depthNow * 14));
        if (Math.random() < dt * 1.8) {
          this.spawnSandClumps(fp.x, gy + 0.18, fp.z, 1, 1.15);
        }
      }

      if (waveHitPower > 0.01) {
        if (matClass === 'fauna') {
          fp.startleTimer = Math.max(fp.startleTimer ?? 0, 2.4);
          fp.vz -= 0.45 * waveHitPower * dt;
          fp.vx += Math.sin(fp.x + hitWaveId) * 0.35 * waveHitPower * dt;
          if (waveHitPower >= 1.15) {
            fp.hp -= dt * 7 * waveHitPower;
            fp.tiltX -= 0.25 * waveHitPower * dt;
            if (Math.hypot(fp.tiltX, fp.tiltZ) > 0.58) fp.toppled = true;
          }
        } else if (matClass === 'sand') {
          fp.erosion += dt * (fp.erosion >= 1.0 ? 0.22 : 0.19) * waveHitPower;
          fp.hp -= dt * 18 * waveHitPower;
          if (Math.random() < dt * 2.4 * waveHitPower) {
            this.spawnSandClumps(fp.x, gy + 0.28, fp.z, 1, 1.4 + waveHitPower * 0.5);
          }
        } else {
          let dragMult = 0.2;
          let wearRate = 0.06;
          if (matClass === 'fabric') {
            dragMult = 2.05;
            wearRate = 0.14;
          } else if (matClass === 'vessel') {
            dragMult = 2.15;
            wearRate = 0.07;
          } else if (matClass === 'wood') {
            dragMult = fp.buoyant ? 1.5 : 0.52;
            wearRate = 0.095;
          } else if (matClass === 'foliage') {
            dragMult = fp.kind === 'grass' ? 1.35 : fp.kind === 'bush' ? 0.58 : 0.28;
            wearRate = fp.kind === 'grass' ? 0.16 : fp.kind === 'bush' ? 0.11 : 0.075;
          } else if (matClass === 'brick') {
            dragMult = 0.16;
            wearRate = 0.055;
          } else if (matClass === 'stone') {
            dragMult = 0.12;
            wearRate = 0.032;
          } else if (matClass === 'coral') {
            dragMult = 0.35;
            wearRate = 0.06;
          } else {
            dragMult = fp.kind === 'lantern' ? 0.58 : 1.1;
            wearRate = fp.kind === 'lantern' ? 0.12 : 0.08;
          }
          fp.vz -= dragMult * Math.min(2.6, 1.05 * waveHitPower) * dt;
          fp.vx += Math.sin(fp.x + hitWaveId) * 0.72 * dragMult * waveHitPower * dt;
          fp.vRot += Math.sin(this.elapsed + fp.z) * 0.62 * dragMult * dt;
          fp.tiltX -= 0.55 * dragMult * waveHitPower * dt;
          fp.tiltZ += Math.cos(this.elapsed + fp.x) * 0.35 * dragMult * waveHitPower * dt;
          if (Math.hypot(fp.tiltX, fp.tiltZ) > 0.58) fp.toppled = true;
          fp.erosion += dt * wearRate * waveHitPower;
          fp.hp -= dt * Math.max(8, wearRate * 140) * waveHitPower;
          if (Math.random() < dt * 2.2 * waveHitPower) {
            this.spawnDebris(
              fp.x,
              gy + 0.42,
              fp.z,
              matClass === 'foliage' || matClass === 'fabric' ? 'leaf' : matClass === 'stone' || matClass === 'brick' || matClass === 'coral' ? 'rock' : 'wood',
              1,
              2.2,
            );
          }
        }
      }

      // Real surut/backwash & swash dragging + rolling for unburied floating, light, or toppled objects!
      if (fp.burial < 0.45 && (submerged || depthNow > -0.14)) {
        const dragBase = fp.buoyant
          ? 1.18
          : fp.toppled
            ? 0.72
            : matClass === 'fabric' || matClass === 'light_prop'
              ? 0.95
              : matClass === 'wood'
                ? 0.48
                : matClass === 'foliage'
                  ? 0.42
                  : matClass === 'brick' || matClass === 'stone'
                    ? 0.14
                    : 0.32;
        fp.vx += flow.fx * dragBase * dt;
        fp.vz += flow.fz * dragBase * dt;
        if (flow.phase === 'backwash' && (fp.buoyant || fp.toppled || dragBase > 0.4)) {
          fp.vRot += Math.sin(fp.x * 1.2 + this.elapsed) * 0.65 * dragBase * dt;
          if (fp.toppled) {
            fp.vTiltX += flow.fz * 0.85 * dt;
            fp.vTiltZ -= flow.fx * 0.75 * dt;
          }
        }
      }

      // Universal destruction: EVERY object (without exception!) breaks into persistent beach trash!
      const vanishAt = matClass === 'sand' ? 1.48 : 1.0;
      if (fp.erosion >= vanishAt || fp.hp <= 0) {
        this.shatterFreePropAt(fpi, false);
        continue;
      }

      // Living ground/intertidal fauna animations (un-tethered & reactive across ALL natural conditions!)
      if (fp.kind === 'sea_turtle') {
        const inWater = depthNow > 0.26;
        const speedMult = isHazard ? 1.55 : isWinter ? 0.62 : isNightMode ? 0.72 : 1.0;
        fp.phase += dt * (inWater ? 3.8 : 5.0) * speedMult;
        const speed = (inWater ? 0.36 : 0.2) * speedMult * (fp.startleTimer && fp.startleTimer > 0.1 ? 1.35 : 1.0);
        if (Math.random() < dt * 0.45) {
          fp.rotY += (Math.random() - 0.5) * 1.1;
        }
        if (isHazard && inWater && fp.z < m.maxZ - 2.2) {
          fp.rotY = THREE.MathUtils.lerp(fp.rotY, 0.0, dt * 1.1);
        }
        let nx = fp.x + Math.sin(fp.rotY) * speed * dt;
        let nz = fp.z + Math.cos(fp.rotY) * speed * dt;
        if (nx < -m.halfW + 1.1 || nx > m.halfW - 1.1) fp.rotY = Math.atan2(-fp.x, Math.cos(fp.rotY));
        if (nz < m.minZ + 1.1 || nz > m.maxZ - 1.1) fp.rotY += Math.PI * 0.65;
        const colTut = this.resolveCircleWorldCollisions(
          THREE.MathUtils.clamp(nx, -m.halfW + 1.1, m.halfW - 1.1),
          THREE.MathUtils.clamp(nz, m.minZ + 1.1, m.maxZ - 1.1),
          0.32 * fp.scale,
          { ignoreFreeId: fp.id, ignoreNpcs: true },
        );
        fp.x = colTut.x;
        fp.z = colTut.z;
        if (colTut.hit) fp.rotY += Math.PI * 0.62;
        if (fp.visual.turtleFlippers) {
          const [fL, fR, bL, bR] = fp.visual.turtleFlippers;
          const stroke = Math.sin(fp.phase) * (inWater ? 0.44 : 0.26);
          fL.rotation.z = stroke;
          fR.rotation.z = -stroke;
          fL.rotation.y = Math.cos(fp.phase) * 0.24;
          fR.rotation.y = -Math.cos(fp.phase) * 0.24;
          bL.rotation.y = Math.sin(fp.phase + 1.2) * 0.18;
          bR.rotation.y = -Math.sin(fp.phase + 1.2) * 0.18;
        }
      } else if (fp.kind === 'hermit_crab') {
        let nearHuman = false;
        let threatX = fp.x;
        let threatZ = fp.z;
        let bestDist = Infinity;
        if (this.explorer.active) {
          const dExp = Math.hypot(this.explorer.x - fp.x, this.explorer.z - fp.z);
          if (dExp < 1.65 && dExp < bestDist) {
            bestDist = dExp;
            threatX = this.explorer.x;
            threatZ = this.explorer.z;
            nearHuman = true;
          }
        }
        const npcRootsHC = [this.girlChar?.root, this.girlChar2?.root, this.boyChar?.root, this.friendChar?.root];
        for (const r of npcRootsHC) {
          if (r && r.visible) {
            const dNpc = Math.hypot(r.position.x - fp.x, r.position.z - fp.z);
            if (dNpc < 1.5 && dNpc < bestDist) {
              bestDist = dNpc;
              threatX = r.position.x;
              threatZ = r.position.z;
              nearHuman = true;
            }
          }
        }
        const scared = Boolean((fp.startleTimer && fp.startleTimer > 0.1) || waveHitPower > 0.05 || isHazard || nearHuman);
        fp.phase += dt * (scared ? 2.0 : 5.8);
        if (!scared) {
          if (Math.random() < dt * 0.55) fp.rotY += (Math.random() - 0.5) * 1.4;
          const cSpd = 0.18 * (isWinter ? 0.55 : 1.0);
          const tx = THREE.MathUtils.clamp(fp.x + Math.sin(fp.rotY) * cSpd * dt, -m.halfW + 1.1, m.halfW - 1.1);
          const tz = THREE.MathUtils.clamp(fp.z + Math.cos(fp.rotY) * cSpd * dt, m.minZ + 1.1, m.maxZ - 1.1);
          const depthC = this.waterHeightAt(tx, tz, this.elapsed) - this.effectiveGroundY(tx, tz);
          const colHC = this.resolveCircleWorldCollisions(tx, tz, 0.24 * fp.scale, { ignoreFreeId: fp.id, ignoreNpcs: true });
          if (depthC > 0.16 || colHC.hit) {
            fp.rotY += Math.PI * 0.72;
            fp.x = colHC.x;
            fp.z = colHC.z;
          } else {
            fp.x = tx;
            fp.z = tz;
          }
        } else if (waveHitPower > 0.05 || this.tsunamiPhase !== 'none') {
          const flee = this.resolveCircleWorldCollisions(fp.x, Math.max(m.minZ + 1.3, fp.z - dt * 0.48), 0.24 * fp.scale, { ignoreFreeId: fp.id, ignoreNpcs: true });
          fp.x = flee.x;
          fp.z = flee.z;
        } else if (nearHuman) {
          // Scuttle away from approaching explorer or NPC on dry beach sand
          const awayX = fp.x - threatX;
          const awayZ = fp.z - threatZ;
          const awayLen = Math.hypot(awayX, awayZ) || 1;
          const ux = awayX / awayLen;
          const uz = awayZ / awayLen;
          const fleeSpd = 0.34;
          const nx = THREE.MathUtils.clamp(fp.x + ux * fleeSpd * dt, -m.halfW + 1.1, m.halfW - 1.1);
          const nz = THREE.MathUtils.clamp(fp.z + uz * fleeSpd * dt, m.minZ + 1.1, m.shoreZ + 0.25);
          const aheadDepthF = this.waterHeightAt(nx, nz, this.elapsed) - this.effectiveGroundY(nx, nz);
          if (aheadDepthF <= 0.16) {
            const flee = this.resolveCircleWorldCollisions(nx, nz, 0.24 * fp.scale, { ignoreFreeId: fp.id, ignoreNpcs: true });
            fp.x = THREE.MathUtils.clamp(flee.x, -m.halfW + 1.1, m.halfW - 1.1);
            fp.z = THREE.MathUtils.clamp(flee.z, m.minZ + 1.1, m.shoreZ + 0.25);
            fp.rotY = Math.atan2(ux, uz);
          }
        }
        if (depthNow > 0.22) {
          const dry = this.findDryLandPos(fp.x, fp.z, 0.12);
          fp.x = THREE.MathUtils.lerp(fp.x, dry.x, Math.min(1, dt * 1.5));
          fp.z = THREE.MathUtils.lerp(fp.z, dry.z, Math.min(1, dt * 1.5));
        }
        if (fp.visual.hermitBody) {
          fp.visual.hermitBody.position.z = THREE.MathUtils.lerp(
            fp.visual.hermitBody.position.z,
            scared ? 0.01 : 0.16,
            dt * 6.0,
          );
          fp.visual.hermitBody.scale.setScalar(
            THREE.MathUtils.lerp(fp.visual.hermitBody.scale.x, scared ? 0.55 : 1.0, dt * 6.0),
          );
        }
        if (fp.visual.hermitClaws) {
          fp.visual.hermitClaws[0].rotation.x = Math.sin(fp.phase) * 0.16;
          fp.visual.hermitClaws[1].rotation.x = -Math.sin(fp.phase) * 0.16;
        }
      } else if (fp.kind === 'living_clam' && fp.visual.clamLid) {
        const shut = Boolean(waveHitPower > 0.05 || isHazard || (fp.startleTimer && fp.startleTimer > 0.1));
        const targetOpen = shut ? 0.02 : -0.32 - Math.abs(Math.sin(this.elapsed * 0.45 + fp.phase)) * 0.24;
        fp.visual.clamLid.rotation.x = THREE.MathUtils.lerp(
          fp.visual.clamLid.rotation.x,
          targetOpen,
          dt * (shut ? 12.0 : 2.2),
        );
      } else if (fp.kind === 'starfish') {
        fp.phase += dt * 0.35;
        fp.rotY = fp.phase * 0.35;
      }

      // Unified PHYSICS & BIOLOGY reactions from ENVIRONMENT_RESPONSE_MAP
      const envResp = ENVIRONMENT_RESPONSE_MAP[matClass];
      if (submerged || waveHitPower > 0.05 || this.rainIntensity > 0.05) {
        const wetGain = submerged
          ? 2.2
          : waveHitPower > 0.05
            ? 1.4
            : this.rainIntensity * envResp.rainWetRate;
        fp.wetness = Math.min(1, fp.wetness + dt * wetGain);
      } else {
        const humDryFactor = Math.max(0.22, 1 - this.humidity * 0.72);
        fp.wetness = Math.max(0, fp.wetness - dt * envResp.drySpeed * humDryFactor);
      }
      // Rain erosion melts sand/earth slowly; heavy rain accelerates living plant growth while harsh storms stress fragile flora!
      if (this.rainIntensity > 0.08 && envResp.rainErosion > 0) {
        fp.erosion = Math.min(1.48, fp.erosion + dt * this.rainIntensity * envResp.rainErosion);
        if (matClass === 'sand') {
          fp.hp = Math.max(0, fp.hp - dt * this.rainIntensity * 3.8);
        }
      }
      if (isLiving) {
        if (this.rainIntensity > 0.15 && envResp.bioRainGrowth > 0 && fp.lifeStage === 'growing') {
          fp.lifeAge += dt * envResp.bioRainGrowth * this.rainIntensity;
        }
        if (this.weatherMode === 'storm' && envResp.bioStormStress > 0 && !submerged) {
          fp.erosion = Math.min(1.0, fp.erosion + dt * envResp.bioStormStress * 0.045);
        }
      }
      // Strong wind pushes light props, umbrellas, flags & vessels subtly
      if (this.windStrength > 0.35 && envResp.windDrag > 0.3 && !fp.toppled && fp.burial < 0.3) {
        fp.vx += this.windVecX * envResp.windDrag * 0.28 * dt;
        fp.vz += this.windVecZ * envResp.windDrag * 0.28 * dt;
      }

      // Apply velocity & damping (kept inside diorama boundaries)
      fp.vx *= Math.exp(-dt * (fp.buoyant ? 2.2 : 4.2));
      fp.vz *= Math.exp(-dt * (fp.buoyant ? 2.2 : 4.2));
      fp.vRot *= Math.exp(-dt * 2.8);
      fp.x = THREE.MathUtils.clamp(fp.x + fp.vx * dt, -m.halfW + 0.9, m.halfW - 0.9);
      fp.z = THREE.MathUtils.clamp(fp.z + fp.vz * dt, m.minZ + 0.9, m.maxZ - 0.9);
      fp.rotY += fp.vRot * dt;
      // Keep toppled objects tipped & rolling smoothly along velocity instead of magically standing back up!
      fp.vTiltX *= Math.exp(-dt * 2.6);
      fp.vTiltZ *= Math.exp(-dt * 2.6);
      if (Math.hypot(fp.tiltX, fp.tiltZ) > 0.58) fp.toppled = true;
      if (!fp.toppled) {
        fp.tiltX = THREE.MathUtils.clamp(THREE.MathUtils.lerp(fp.tiltX, 0, dt * 1.9), -1.55, 1.55);
        fp.tiltZ = THREE.MathUtils.clamp(THREE.MathUtils.lerp(fp.tiltZ, 0, dt * 1.9), -1.55, 1.55);
      } else {
        const moveSpd = Math.hypot(fp.vx, fp.vz);
        if (moveSpd > 0.1) {
          fp.tiltX += fp.vz * dt * 1.15;
          fp.tiltZ -= fp.vx * dt * 1.15;
        }
        fp.tiltX += fp.vTiltX * dt;
        fp.tiltZ += fp.vTiltZ * dt;
      }

      // Visual wetness, sand burial dust tint, life-cycle wilt tint & smooth progressive erosion/crack shader updates
      const dampK = fp.wetness * 0.92;
      const buryTint = fp.burial * 0.42;
      const smoothEr = Math.min(1.0, fp.smoothErosion);
      if (fp.visual.wetUniforms) {
        fp.visual.wetUniforms.uWet.value = fp.wetness;
        fp.visual.wetUniforms.uWetHeight.value = Math.max(0.15, fp.wetness * 0.95);
        fp.visual.wetUniforms.uStain.value = fp.wetness * 0.65;
        fp.visual.wetUniforms.uErosion.value = smoothEr;
        if (fp.visual.wetUniforms.uImpactDir) {
          const fDirX = this.windStrength > 0.58 && fp.wetness < 0.4 ? -this.windVecX : (Math.abs(fp.vx) > 0.08 ? -fp.vx : 0.18);
          const fDirZ = this.windStrength > 0.58 && fp.wetness < 0.4 ? -this.windVecZ : (Math.abs(fp.vz) > 0.08 ? -fp.vz : 1.0);
          fp.visual.wetUniforms.uImpactDir.value.set(fDirX, fDirZ);
        }
      }
      if (fp.visual.wetMaterials) {
        const sandTintHex = SAND_PALETTES[this.sandPalette].castleTint;
        for (const wm of fp.visual.wetMaterials) {
          _color.setHex(wm.baseHex).lerp(_color2.setHex(wm.wetHex), dampK);
          // Progressive aging/crack darkening on wood, brick, stone, vessels, and props
          if (smoothEr > 0.02) {
            _color.lerp(_color2.setHex(0x4a3d31), Math.min(0.62, smoothEr * 0.56));
          }
          if (lifeWilt > 0.01) {
            _color.lerp(_color2.setHex(0x8e7446), lifeWilt * 0.55);
          }
          if (buryTint > 0.02) {
            _color.lerp(_color2.setHex(sandTintHex), buryTint);
          }
          wm.mat.color.copy(_color);
          wm.mat.roughness = THREE.MathUtils.lerp(
            THREE.MathUtils.lerp(wm.baseRoughness, wm.wetRoughness, dampK),
            0.96,
            Math.min(0.8, smoothEr * 0.65),
          );
        }
      }
      if (fp.visual.wetBaseRing) {
        (fp.visual.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = fp.wetness * 0.58;
      }
      if (fp.visual.meltAttachments) {
        const fDirX = fp.visual.wetUniforms?.uImpactDir?.value.x ?? 0;
        const fDirZ = fp.visual.wetUniforms?.uImpactDir?.value.y ?? 1;
        this.applyMeltAttachments(fp.visual.meltAttachments, Math.min(1.0, fp.erosion), true, fDirX, fDirZ);
      }
      if (fp.visual.destructibleParts) {
        const fDirX = fp.visual.wetUniforms?.uImpactDir?.value.x ?? 0;
        const fDirZ = fp.visual.wetUniforms?.uImpactDir?.value.y ?? 1;
        this.applyDestructibleParts(
          fp.visual.destructibleParts,
          fp.smoothErosion,
          0,
          fDirX,
          fDirZ,
          fp.visual.group,
          matClass,
          fp.x,
          fp.y,
          fp.z,
          true,
        );
      }
      if (fp.visual.lanternLight) {
        const extinguished = fp.wetness > 0.72 || fp.erosion > 0.45;
        const isFlame = fp.kind === 'campfire' || fp.kind === 'tiki_torch';
        const rainMul = isFlame ? Math.max(0, 1 - this.rainIntensity * 0.88) : 1.0;
        const showLamp = isFlame || isNightMode || this.timeOfDay === 'sunset' || this.weatherDarken > 0.12;
        const lampPulse = Math.sin(this.elapsed * (isFlame ? 10.5 : 4) + fp.phase);
        const litVal =
          showLamp && !extinguished
            ? ((isFlame ? 2.05 : 2.4) + lampPulse * 0.3 + this.weatherDarken * 0.85) * rainMul
            : 0;
        fp.visual.lanternLight.intensity = litVal;
        if (fp.visual.glowHalos) {
          const haloOp =
            showLamp && !extinguished
              ? Math.min(0.66, (isNightMode ? 0.56 : this.timeOfDay === 'sunset' ? 0.42 : isFlame ? 0.32 : 0.16) * rainMul + this.weatherDarken * 0.2)
              : 0;
          const hScale = 1.0 + lampPulse * (isFlame ? 0.09 : 0.04);
          for (const h of fp.visual.glowHalos) {
            const hm = h.material as THREE.SpriteMaterial;
            hm.opacity = haloOp;
            h.visible = haloOp > 0.02;
            const base = (h.userData.baseHaloSize as number) || 1.2;
            h.scale.set(base * hScale, base * hScale, 1);
          }
        }
        if (fp.visual.flameMeshes) {
          const fVis = !extinguished && rainMul > 0.08;
          const leanX = THREE.MathUtils.clamp(this.windVecZ * 0.36, -0.34, 0.34);
          const leanZ = THREE.MathUtils.clamp(-this.windVecX * 0.36, -0.34, 0.34);
          for (let fi = 0; fi < fp.visual.flameMeshes.length; fi++) {
            const fm = fp.visual.flameMeshes[fi];
            fm.visible = fVis;
            if (fVis) {
              const fy = rainMul * (0.86 + Math.sin(this.elapsed * (12.0 + fi * 2.3) + fp.phase) * 0.14);
              const fx = 0.92 + Math.cos(this.elapsed * (9.2 + fi) + fp.phase) * 0.09;
              fm.scale.set(fx, Math.max(0.2, fy), fx);
              fm.rotation.set(
                leanX + Math.sin(this.elapsed * 9.0 + fi + fp.phase) * 0.06,
                0,
                leanZ + Math.cos(this.elapsed * 8.2 + fi + fp.phase) * 0.06,
              );
            }
          }
        }
        if (isFlame && !extinguished && rainMul > 0.16 && !fp.suspended && this.phase !== 'paused') {
          const isTorch = fp.kind === 'tiki_torch';
          if (Math.random() < dt * (isTorch ? 1.9 : 2.8)) {
            this.spawnSmokeWisp(fp.x, fp.y + (isTorch ? 2.18 : 0.62) * fp.scale, fp.z, (isTorch ? 0.68 : 1.0) * fp.scale);
          }
          if (Math.random() < dt * (isTorch ? 1.4 : 2.2)) {
            this.spawnEmberSpark(fp.x, fp.y + (isTorch ? 2.02 : 0.48) * fp.scale, fp.z);
          }
        }
      }
      // Subtle wind-swept leaf/petal flutter off thriving trees & flowering shrubs
      if (
        (fp.kind === 'tree' || fp.kind === 'coastal_pine' || fp.kind === 'hibiscus_bush') &&
        !fp.suspended &&
        this.rainIntensity < 0.35 &&
        this.phase !== 'paused'
      ) {
        const breezeChance = (0.14 + this.windStrength * 0.35) * (this.season === 'autumn' || this.season === 'spring' ? 1.55 : 0.8);
        if (Math.random() < dt * breezeChance) {
          const isFlw = fp.kind === 'hibiscus_bush';
          this.spawnLeafFlutter(
            fp.x + (Math.random() - 0.5) * 0.9 * fp.scale,
            fp.y + (isFlw ? 0.75 : 2.15) * fp.scale,
            fp.z + (Math.random() - 0.5) * 0.9 * fp.scale,
            isFlw,
          );
        }
      }
      if (fp.visual.beamPivot) {
        const extinguished = fp.wetness > 0.72 || fp.erosion > 0.45;
        fp.visual.beamPivot.rotation.y += dt * 0.85;
        const beamWeatherAdd = this.weatherDarken * 0.24 + this.rainIntensity * 0.14;
        const beamOp = extinguished
          ? 0
          : Math.min(
              0.42,
              (this.timeOfDay === 'night'
                ? 0.26
                : this.timeOfDay === 'sunset'
                  ? 0.16
                  : this.timeOfDay === 'morning'
                    ? 0.06
                    : 0) + beamWeatherAdd,
            );
        const spotI = extinguished
          ? 0
          : Math.min(
              42,
              (this.timeOfDay === 'night'
                ? 26
                : this.timeOfDay === 'sunset'
                  ? 14
                  : this.timeOfDay === 'morning'
                    ? 6
                    : 0) +
                beamWeatherAdd * 36,
            );
        for (const ch of fp.visual.beamPivot.children) {
          if ((ch as THREE.Mesh).isMesh) {
            const sm = (ch as THREE.Mesh).material as THREE.ShaderMaterial;
            if (sm.uniforms?.uOpacity) sm.uniforms.uOpacity.value = beamOp;
          } else if ((ch as THREE.SpotLight).isSpotLight) {
            (ch as THREE.SpotLight).intensity = spotI;
          }
        }
      }

      // Wind sway on coastal foliage & flags driven by live windStrength & gusts
      const wFreq = 2.1 + this.windStrength * 3.2;
      const wAmp = 0.08 + this.oceanChop * 0.04 + this.windStrength * 0.18;
      const windSway = Math.sin(this.elapsed * wFreq + fp.phase + fp.x * 0.35) * wAmp;
      if (fp.visual.grassGroup) {
        fp.visual.grassGroup.rotation.z = windSway - this.windVecX * 0.16;
        fp.visual.grassGroup.rotation.x = windSway * 0.5 + this.windVecZ * 0.14;
      }
      if (fp.visual.flagMesh) {
        const fDir = Math.atan2(this.windVecX, this.windVecZ);
        const fSpd = 4.6 + this.windStrength * 8.4;
        const fAmp = 0.16 + this.windStrength * 0.34;
        fp.visual.flagMesh.rotation.y =
          fDir * 0.55 - fp.rotY * 0.55 + Math.sin(this.elapsed * fSpd + fp.phase) * fAmp;
        fp.visual.flagMesh.rotation.z = Math.cos(this.elapsed * fSpd * 0.72 + fp.phase) * (0.04 + this.windStrength * 0.14);
      }

      // Material-aware smooth visual wear, life-cycle growth/wilt scaling & sand mound dissolution
      const effScale = fp.scale * lifeScaleMul;
      if (matClass === 'sand') {
        const dissolve = fp.smoothErosion > 1.0 ? Math.min(1.0, (fp.smoothErosion - 1.0) / 0.48) : 0;
        const squashY = Math.max(0.05, 1 - fp.smoothErosion * 0.48 - dissolve * 0.46);
        const shrinkXZ = Math.max(0.18, (1 + Math.min(0.14, fp.smoothErosion * 0.14)) * (1 - dissolve * 0.76));
        fp.visual.group.scale.set(effScale * shrinkXZ, effScale * squashY, effScale * shrinkXZ);
      } else if (matClass === 'foliage') {
        const wearScale = Math.max(0.62, 1 - fp.smoothErosion * 0.22);
        const ySquash = Math.max(0.42, 1 - fp.smoothErosion * 0.52);
        fp.visual.group.scale.set(effScale * wearScale, effScale * ySquash, effScale * wearScale);
      } else {
        // Wood, brick, stone & fabric stay properly sized and lean/slump under damage instead of shrinking!
        const wearScale = Math.max(0.88, 1 - fp.smoothErosion * 0.10);
        const ySlump = Math.max(0.82, 1 - fp.smoothErosion * 0.16);
        fp.visual.group.scale.set(effScale * wearScale, effScale * ySlump, effScale * wearScale);
      }

      const sp = getAssetShadowProfile(fp.kind, 1);
      const burialSink = fp.burial * 0.72 * sp.h * fp.scale;
      const gy2 = this.effectiveGroundY(fp.x, fp.z);
      const wy2 = this.waterHeightAt(fp.x, fp.z, this.elapsed);
      if (fp.buoyant && wy2 > gy2 + 0.06 && fp.burial < 0.55) {
        const isVessel = isAutoBoatKind(fp.kind);
        const isSelectedDrive = !this.explorer.active && this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id;
        const opOk = isVessel
          ? isBoatOperational({
              inWater: wy2 > gy2 + 0.08,
              toppled: fp.toppled,
              tiltX: fp.tiltX,
              tiltZ: fp.tiltZ,
              erosion: fp.erosion,
              hp: fp.hp,
              maxHp: fp.maxHp,
              suspended: fp.suspended,
              isAirborne: fp.isAirborne,
              burial: fp.burial,
            })
          : false;
        const bCurrX = Math.sin(this.elapsed * 0.28 + fp.z * 0.22 + fp.phase) * (0.16 + this.oceanChop * 0.2);
        const bCurrZ = Math.cos(this.elapsed * 0.22 + fp.x * 0.18) * (0.14 + this.oceanChop * 0.16);
        const vesselWind = isVessel ? ENVIRONMENT_RESPONSE_MAP.vessel.windDrag : envResp.windDrag * 0.5;
        fp.vx += (bCurrX + flow.fx * (isVessel ? 0.85 : 0.62) + this.windVecX * vesselWind * 0.65) * dt;
        fp.vz += (bCurrZ + flow.fz * (isVessel ? 0.92 : 0.68) + this.windVecZ * vesselWind * 0.65) * dt;

        // Player-controlled steering & throttle for selected boat OR autonomous cruising while operational!
        if (isVessel && opOk) {
          let vThr = 0;
          let vSteer = 0;
          if (isSelectedDrive) {
            vThr = this.vehicleTouchInput.throttle;
            vSteer = this.vehicleTouchInput.steer;
            if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) vThr += 1;
            if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) vThr -= 1;
            if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) vSteer += 1;
            if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) vSteer -= 1;
            vThr = THREE.MathUtils.clamp(vThr, -1, 1);
            vSteer = THREE.MathUtils.clamp(vSteer, -1, 1);
          }
          if (Math.abs(vThr) > 0.05 || Math.abs(vSteer) > 0.05) {
            fp.rotY += vSteer * 1.9 * dt;
            fp.vx += Math.sin(fp.rotY) * vThr * 3.8 * dt;
            fp.vz += Math.cos(fp.rotY) * vThr * 3.8 * dt;
          } else {
            // Smooth self-cruising along a gentle curved loop in deep water (stops when grounded/flipped/destroyed)
            const cruiseTurn = Math.sin(this.elapsed * 0.22 + fp.phase) * 0.28;
            fp.rotY += cruiseTurn * dt;
            const fwdX = Math.sin(fp.rotY);
            const fwdZ = Math.cos(fp.rotY);
            const lookZ = fp.z + fwdZ * 1.4;
            const lookX = fp.x + fwdX * 1.4;
            const aheadClear =
              Math.abs(lookX) < m.halfW - 1.2 &&
              lookZ > this.shorelineZAt(lookX, this.elapsed) + 0.9 &&
              lookZ < m.maxZ - 1.0;
            if (aheadClear) {
              fp.vx += fwdX * 1.15 * dt;
              fp.vz += fwdZ * 1.15 * dt;
            } else {
              fp.rotY += 1.35 * dt;
            }
          }
        }
        // Unified solid collision bounce for floating boats against rocks, walls, breakwaters, other boats & characters
        if (isVessel) {
          const prevBx = fp.x;
          const prevBz = fp.z;
          const colBoat = this.resolveCircleWorldCollisions(fp.x, fp.z, 0.72 * fp.scale, { ignoreFreeId: fp.id });
          if (colBoat.hit) {
            const nxB = colBoat.x - prevBx;
            const nzB = colBoat.z - prevBz;
            const nLen = Math.hypot(nxB, nzB) || 1;
            fp.x = colBoat.x;
            fp.z = colBoat.z;
            fp.vx = (fp.vx + (nxB / nLen) * 0.45) * 0.55;
            fp.vz = (fp.vz + (nzB / nLen) * 0.45) * 0.55;
          }
          const spd = Math.hypot(fp.vx, fp.vz);
          if ((spd > 0.28 || this.oceanChop > 0.65) && Math.random() < dt * 2.1) {
            this.spawnSplashPlume(fp.x, wy2 + 0.05, fp.z, Math.min(0.85, 0.24 + spd * 0.22 + waveHitPower * 0.24));
          }
        } else if (waveHitPower > 0.2 && Math.random() < dt * 2.2) {
          this.spawnSplashPlume(fp.x, wy2 + 0.04, fp.z, Math.min(0.85, 0.35 + waveHitPower * 0.28));
        }
        // 4-point boat-local wave slope sampling for lifelike pitch, roll & heave!
        const probe = isVessel ? 0.62 * fp.scale : 0.4 * fp.scale;
        const hF = this.waterHeightAt(fp.x, fp.z + probe, this.elapsed);
        const hB = this.waterHeightAt(fp.x, fp.z - probe, this.elapsed);
        const hL = this.waterHeightAt(fp.x - probe, fp.z, this.elapsed);
        const hR = this.waterHeightAt(fp.x + probe, fp.z, this.elapsed);
        const floatOff = fp.kind === 'sea_turtle' ? 0.02 : isVessel ? -0.04 : -0.05;
        fp.y = (hF + hB + hL + hR) * 0.25 + floatOff - burialSink * 0.3;
        fp.visual.group.position.set(fp.x, fp.y, fp.z);
        fp.visual.group.rotation.set(
          THREE.MathUtils.clamp((hB - hF) * (isVessel ? 0.85 : 0.9), -0.48, 0.48) + (fp.toppled ? fp.tiltX * 0.55 : 0),
          fp.rotY,
          THREE.MathUtils.clamp((hL - hR) * (isVessel ? 0.95 : 0.9), -0.48, 0.48) + (fp.toppled ? fp.tiltZ * 0.55 : 0),
        );
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = true;
          const h = Math.max(0.12, wy2 - gy2);
          const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * h * 0.65, -2.2, 2.2);
          const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * h * 0.65, -2.2, 2.2);
          fp.shadowMesh.position.set(fp.x + ox, gy2 + 0.04, fp.z + oz);
          fp.shadowMesh.rotation.y = fp.rotY;
          const shBase = isNightMode ? 0.07 : Math.max(0.08, 0.38 - h * 0.09);
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            this.isSoftwareGl ? shBase : shBase * 0.46;
        }
      } else {
        // Player-controllable & autonomous land toy vehicles (toy_truck hauls & dumps real sand mounds; toy_car/army_jeep/motorbike cruise open sand!)
        let dumpTiltPitch = 0;
        let loadBounceY = 0;
        if (
          isLandVehicleKind(fp.kind) &&
          !fp.toppled &&
          !fp.suspended &&
          !fp.isAirborne &&
          fp.burial < 0.5
        ) {
          const isPlayerVeh =
            !this.explorer.active &&
            this.selectedObjRef?.source === 'free' &&
            this.selectedObjRef.id === fp.id;
          const vehR = fp.kind === 'motorbike' ? 0.44 * fp.scale : 0.7 * fp.scale;
          if (isPlayerVeh) {
            this.vehicleAi.delete(fp.id);
            let vThr = this.vehicleTouchInput.throttle;
            let vSteer = this.vehicleTouchInput.steer;
            if (this.keysDown.has('KeyW') || this.keysDown.has('ArrowUp')) vThr += 1;
            if (this.keysDown.has('KeyS') || this.keysDown.has('ArrowDown')) vThr -= 1;
            if (this.keysDown.has('KeyA') || this.keysDown.has('ArrowLeft')) vSteer += 1;
            if (this.keysDown.has('KeyD') || this.keysDown.has('ArrowRight')) vSteer -= 1;
            vThr = THREE.MathUtils.clamp(vThr, -1, 1);
            vSteer = THREE.MathUtils.clamp(vSteer, -1, 1);
            if (Math.abs(vThr) > 0.05 || Math.abs(vSteer) > 0.05) {
              fp.rotY += vSteer * (fp.kind === 'motorbike' ? 2.85 : 2.35) * dt * (vThr >= -0.05 ? 1 : -1);
              const driveSpd = (fp.kind === 'motorbike' ? 4.2 : 3.2) * vThr;
              const rawX = THREE.MathUtils.clamp(fp.x + Math.sin(fp.rotY) * driveSpd * dt, -m.halfW + 0.55, m.halfW - 0.55);
              const rawZ = THREE.MathUtils.clamp(fp.z + Math.cos(fp.rotY) * driveSpd * dt, m.minZ + 0.55, m.maxZ - 0.55);
              const targetDepth = this.waterHeightAt(rawX, rawZ, this.elapsed) - this.effectiveGroundY(rawX, rawZ);
              if (targetDepth < 0.34) {
                const resolved = this.resolveCircleWorldCollisions(rawX, rawZ, vehR, { ignoreFreeId: fp.id });
                fp.x = resolved.x;
                fp.z = resolved.z;
                fp.homeX = resolved.x;
                fp.homeZ = resolved.z;
              }
              if (Math.abs(vThr) > 0.25 && Math.random() < dt * 8) {
                this.spawnBurst(fp.x, gy2 + 0.06, fp.z, SAND_PALETTES[this.sandPalette].particleHex, 2);
              }
            }
          } else if (wy2 - gy2 < 0.28 && !isHazard) {
            // Autonomous lively beach vehicles!
            let ai = this.vehicleAi.get(fp.id);
            if (!ai) {
              const p1 = this.pickDrySandPoint(fp.x, m.shoreZ - 2.3, 4.0, 1.35);
              ai = {
                mode: fp.kind === 'toy_truck' ? 'to_load' : 'cruise',
                timer: 0,
                targetX: p1.x,
                targetZ: p1.z,
                load: 0,
                loadX: p1.x,
                loadZ: p1.z,
              };
              this.vehicleAi.set(fp.id, ai);
            }
            const driveToward = (tx: number, tz: number, speed: number): boolean => {
              const dxV = tx - fp.x;
              const dzV = tz - fp.z;
              const dV = Math.hypot(dxV, dzV);
              if (dV < 0.55) return true;
              const desiredYaw = Math.atan2(dxV, dzV);
              let dy = desiredYaw - fp.rotY;
              while (dy > Math.PI) dy -= Math.PI * 2;
              while (dy < -Math.PI) dy += Math.PI * 2;
              fp.rotY += THREE.MathUtils.clamp(dy, -2.1 * dt, 2.1 * dt);
              const align = Math.max(0.22, Math.cos(dy));
              const step = Math.min(dV, speed * align * dt);
              const rawX = THREE.MathUtils.clamp(fp.x + Math.sin(fp.rotY) * step, -m.halfW + 0.65, m.halfW - 0.65);
              const rawZ = THREE.MathUtils.clamp(fp.z + Math.cos(fp.rotY) * step, m.minZ + 0.65, m.maxZ - 0.65);
              const nextD = this.waterHeightAt(rawX, rawZ, this.elapsed) - this.effectiveGroundY(rawX, rawZ);
              if (nextD < 0.28) {
                const res = this.resolveCircleWorldCollisions(rawX, rawZ, vehR, { ignoreFreeId: fp.id });
                if (res.hit) {
                  ai!.timer += dt * 1.4;
                  fp.rotY += 1.2 * dt;
                  if (ai!.timer > 2.2) {
                    const alt = this.pickDrySandPoint(0, m.shoreZ - 2.4, m.halfW * 0.65, 1.45);
                    ai!.targetX = alt.x;
                    ai!.targetZ = alt.z;
                    ai!.timer = 0;
                  }
                }
                fp.x = res.x;
                fp.z = res.z;
                fp.homeX = res.x;
                fp.homeZ = res.z;
                if (Math.random() < dt * 4.5) {
                  this.spawnBurst(fp.x, gy2 + 0.05, fp.z, SAND_PALETTES[this.sandPalette].particleHex, 1);
                }
              } else {
                const alt = this.pickDrySandPoint(fp.x, m.shoreZ - 2.4, 3.6, 1.2);
                ai!.targetX = alt.x;
                ai!.targetZ = alt.z;
              }
              return false;
            };

            if (fp.kind === 'toy_truck') {
              if (ai.mode === 'to_load') {
                if (driveToward(ai.targetX, ai.targetZ, 1.35)) {
                  ai.mode = 'loading';
                  ai.timer = 2.4;
                  ai.loadX = fp.x;
                  ai.loadZ = fp.z;
                }
              } else if (ai.mode === 'loading') {
                ai.timer -= dt;
                loadBounceY = Math.abs(Math.sin(this.elapsed * 7.5)) * 0.032;
                if (Math.random() < dt * 5.0) {
                  this.spawnSandClumps(fp.x + Math.sin(fp.rotY) * 0.35, gy2 + 0.28, fp.z + Math.cos(fp.rotY) * 0.35, 2, 1.2);
                }
                if (ai.timer <= 0) {
                  // Scoop a subtle real hollow at load spot (keeps overall beach height balanced!)
                  if (!this.explorerSolidAt(ai.loadX, ai.loadZ, 0.85)) {
                    this.sculptTerrainCircle(ai.loadX, ai.loadZ, 0.58, -0.028);
                    this.updateBeachGeometryFromErosion();
                  }
                  const dumpPt = this.pickDrySandPoint(-ai.loadX * 0.55, m.shoreZ - 2.1, 3.4, 1.25);
                  ai.targetX = dumpPt.x;
                  ai.targetZ = dumpPt.z;
                  ai.load = 1;
                  ai.mode = 'to_dump';
                  ai.timer = 0;
                }
              } else if (ai.mode === 'to_dump') {
                if (driveToward(ai.targetX, ai.targetZ, 1.15)) {
                  ai.mode = 'dumping';
                  ai.timer = 2.1;
                }
              } else if (ai.mode === 'dumping') {
                ai.timer -= dt;
                dumpTiltPitch = -Math.sin(Math.min(1, (2.1 - ai.timer) / 0.55) * Math.PI * 0.5) * 0.28;
                loadBounceY = Math.sin(this.elapsed * 14) * 0.015;
                if (Math.random() < dt * 6.5) {
                  this.spawnSandClumps(fp.x - Math.sin(fp.rotY) * 0.45, gy2 + 0.22, fp.z - Math.cos(fp.rotY) * 0.45, 2, 1.4);
                }
                if (ai.timer <= 0) {
                  const dropX = fp.x - Math.sin(fp.rotY) * 0.55;
                  const dropZ = fp.z - Math.cos(fp.rotY) * 0.55;
                  if (!this.explorerSolidAt(dropX, dropZ, 0.9)) {
                    this.sculptTerrainCircle(dropX, dropZ, 0.72, 0.048);
                    this.updateBeachGeometryFromErosion();
                  }
                  this.spawnBurst(dropX, gy2 + 0.14, dropZ, SAND_PALETTES[this.sandPalette].particleHex, 6);
                  ai.load = 0;
                  const loadPt = this.pickDrySandPoint((Math.random() - 0.5) * 6.5, m.shoreZ - 2.35, 2.2, 1.15);
                  ai.targetX = loadPt.x;
                  ai.targetZ = loadPt.z;
                  ai.mode = 'to_load';
                  ai.timer = 0;
                }
              }
            } else {
              // toy_car, army_jeep, motorbike cruise gracefully on dry sand lanes!
              const spd = fp.kind === 'motorbike' ? 1.95 : fp.kind === 'army_jeep' ? 1.48 : 1.65;
              if (driveToward(ai.targetX, ai.targetZ, spd)) {
                const nextPt = this.pickDrySandPoint((Math.random() - 0.5) * 7.2, m.shoreZ - 2.35, 2.8, 1.25);
                ai.targetX = nextPt.x;
                ai.targetZ = nextPt.z;
                ai.timer = 0;
              }
            }
          }
        }
        const sandSink = matClass === 'sand' && fp.erosion > 1.0 ? (fp.erosion - 1.0) * 0.35 : 0;
        const baseTilt = matClass === 'fauna' || fp.toppled ? 0 : -fp.erosion * 0.24 * (matClass === 'stone' ? 0.3 : 1.0);
        const toppleLift = fp.toppled ? 0.12 * fp.scale : 0;
        // Slope-adaptive seating: YXZ rotation order so local pitch/roll accurately follow sand contour without burying flat props
        const slopeEps = 0.28;
        const slHx = this.effectiveGroundY(fp.x + slopeEps, fp.z) - this.effectiveGroundY(fp.x - slopeEps, fp.z);
        const slHz = this.effectiveGroundY(fp.x, fp.z + slopeEps) - this.effectiveGroundY(fp.x, fp.z - slopeEps);
        const slopeMag = Math.hypot(slHx, slHz) / (slopeEps * 2);
        const isUltraFlat = fp.kind === 'beach_towel' || fp.kind === 'starfish';
        const isLowNatural =
          fp.kind === 'shell' ||
          fp.kind === 'driftwood' ||
          fp.kind === 'tussock_flowers' ||
          fp.kind === 'grass' ||
          fp.kind === 'sea_oat' ||
          fp.kind === 'sand_bucket';
        const maxSeat = isUltraFlat ? 0.024 : isLowNatural ? 0.065 : 0.17;
        const slopeSeat = matClass === 'fauna' || fp.toppled ? 0 : Math.min(maxSeat, slopeMag * 0.2) * fp.scale;
        let slopePitch = 0;
        let slopeRoll = 0;
        if (!fp.toppled && matClass !== 'fauna') {
          const hugsSlope =
            isUltraFlat ||
            isLowNatural ||
            fp.kind === 'rockprop' ||
            fp.kind === 'barnacle_rock' ||
            fp.kind === 'boulder_cluster' ||
            fp.kind === 'sea_anchor' ||
            fp.kind === 'bush' ||
            fp.kind === 'hibiscus_bush' ||
            fp.kind === 'crates_barrels';
          if (hugsSlope) {
            const worldPitch = THREE.MathUtils.clamp(Math.atan2(slHz, slopeEps * 2), -0.36, 0.36);
            const worldRoll = THREE.MathUtils.clamp(-Math.atan2(slHx, slopeEps * 2), -0.36, 0.36);
            const cy = Math.cos(fp.rotY);
            const sy = Math.sin(fp.rotY);
            slopePitch = (worldPitch * cy - worldRoll * sy) * 0.72;
            slopeRoll = (worldRoll * cy + worldPitch * sy) * 0.72;
          }
        }
        fp.y = gy2 - 0.02 - sandSink - burialSink - slopeSeat + toppleLift + loadBounceY;
        fp.visual.group.position.set(fp.x, fp.y, fp.z);
        fp.visual.group.rotation.order = 'YXZ';
        fp.visual.group.rotation.set(fp.tiltX + baseTilt + dumpTiltPitch + slopePitch, fp.rotY, fp.tiltZ + slopeRoll);
        if (fp.shadowMesh) {
          fp.shadowMesh.visible = fp.burial < 0.92;
          const shH = sp.h * fp.scale * Math.max(0.2, 1 - fp.burial * 0.7);
          const sunLen = Math.min(2.6, Math.max(0.18, (shH / sunSlopeY) * 0.42));
          const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * shH * 0.34, -2.1, 2.1);
          const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * shH * 0.34, -2.1, 2.1);
          const sx = THREE.MathUtils.clamp(fp.x + ox, -m.halfW + 0.55, m.halfW - 0.55);
          const sz = THREE.MathUtils.clamp(fp.z + oz, m.minZ + 0.55, m.maxZ - 0.55);
          fp.shadowMesh.position.set(sx, this.effectiveGroundY(sx, sz) + 0.045, sz);
          fp.shadowMesh.rotation.y = Math.atan2(-sunDir.x, -sunDir.z);
          fp.shadowMesh.scale.set(sp.rx * fp.scale * 0.92, 1, sp.rz * fp.scale * (0.72 + sunLen * 0.38));
          const baseOp = isNightMode ? 0.07 : THREE.MathUtils.clamp(0.18 + sunDir.y * 0.22, 0.16, 0.38);
          (fp.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (wy2 > gy2 + 0.15 ? baseOp * 0.55 : baseOp) * (1 - fp.burial * 0.65);
        }
      }
    }

    // Fluttering keep flags oriented to live wind angle & gust strength
    const keepWindYaw = Math.atan2(this.windVecX, this.windVecZ);
    const keepWindSpd = 4.4 + this.windStrength * 8.6;
    const keepWindAmp = 0.14 + this.windStrength * 0.34;
    this.keepFlags.forEach((f, idx) => {
      f.rotation.y = keepWindYaw * 0.65 + Math.sin(this.elapsed * keepWindSpd + idx * 1.4) * keepWindAmp;
      f.rotation.z = Math.cos(this.elapsed * keepWindSpd * 0.75 + idx) * (0.04 + this.windStrength * 0.14);
    });

    // Seasonal floating particles
    const pArr = this.seasonalPoints.geometry.attributes.position as THREE.BufferAttribute;
    const isSummer = this.season === 'summer';
    this.seasonalMat.opacity = isSummer ? 0.36 : 0.78;
    for (let i = 0; i < pArr.count; i++) {
      let x = pArr.getX(i) + (isSummer ? 0.14 : this.seasonalVelocities[i * 3]) * dt;
      let y =
        pArr.getY(i) +
        (isWinter
          ? this.seasonalVelocities[i * 3 + 1] * 1.15
          : isSummer
            ? Math.sin(this.elapsed + i) * 0.22
            : this.seasonalVelocities[i * 3 + 1] * 0.65) *
          dt;
      let z = pArr.getZ(i) + this.seasonalVelocities[i * 3 + 2] * dt;
      if (y < 0.2) {
        y = 13 + Math.random() * 2;
        x = (Math.random() - 0.5) * m.width;
      }
      if (x > m.halfW + 4) x = -m.halfW - 4;
      pArr.setXYZ(i, x, y, z);
    }
    pArr.needsUpdate = true;

    // Ambient atmosphere layer: additive night fireflies & sunlit golden morning/sunset motes
    if (this.ambientMotes) {
      const mPos = this.ambientMotes.geometry.attributes.position as THREE.BufferAttribute;
      const mCol = this.ambientMotes.geometry.attributes.color as THREE.BufferAttribute;
      const dryMul = Math.max(0, 1 - this.rainIntensity * 0.85);
      const fireflyAmt = (this.timeOfDay === 'night' ? 1.0 : this.timeOfDay === 'sunset' ? 0.32 : 0.0) * dryMul;
      const goldenAmt =
        (this.timeOfDay === 'sunset'
          ? 0.78
          : this.timeOfDay === 'morning'
            ? 0.62
            : this.season === 'spring' || this.season === 'autumn'
              ? 0.32
              : 0.16) * dryMul;

      for (let i = 0; i < this.ambientMoteData.length; i++) {
        const d = this.ambientMoteData[i];
        d.x += (d.vx + this.windVecX * 0.18) * dt;
        d.z += (d.vz + this.windVecZ * 0.18) * dt;
        d.y += Math.sin(this.elapsed * d.speed + d.phase) * 0.16 * dt;
        if (Math.abs(d.x) > m.halfW - 0.5) {
          d.x = THREE.MathUtils.clamp(d.x, -m.halfW + 0.55, m.halfW - 0.55);
          d.vx *= -1;
        }
        if (d.z < m.minZ + 0.8 || d.z > m.shoreZ - 0.4) {
          d.z = THREE.MathUtils.clamp(d.z, m.minZ + 0.85, Math.max(m.minZ + 1.2, m.shoreZ - 0.45));
          d.vz *= -1;
        }
        const gBase = this.effectiveGroundY(d.x, d.z);
        d.y = THREE.MathUtils.clamp(d.y, gBase + 0.45, gBase + 3.2);
        if (d.role === 0) {
          const pulse = Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * (1.8 + d.speed * 0.9) + d.phase), 2.2);
          const lum = fireflyAmt * pulse * 0.95;
          mCol.setXYZ(i, lum * 0.92, lum * 1.0, lum * 0.42);
        } else {
          const shimmer = 0.55 + 0.45 * Math.sin(this.elapsed * (0.9 + d.speed * 0.6) + d.phase);
          const lum = goldenAmt * shimmer * 0.58;
          mCol.setXYZ(i, lum * 1.0, lum * 0.84, lum * 0.54);
        }
        mPos.setXYZ(i, d.x, d.y, d.z);
      }
      mPos.needsUpdate = true;
      mCol.needsUpdate = true;
      this.ambientMotes.visible = fireflyAmt > 0.02 || goldenAmt > 0.02;
    }

    // Real translucent NormalBlending sea-spray mist drifting landward from active breaking shoreline
    const seaEnergy =
      this.activeSeaState === 'high' || this.activeWavePower === 'storm' || this.activeWavePower === 'strong'
        ? 0.92
        : this.activeSeaState === 'moderate'
          ? 0.44
          : 0.08;
    this.seaSprayTimer -= dt;
    if (this.phase !== 'paused' && seaEnergy > 0.25 && this.seaSprayTimer <= 0) {
      this.seaSprayTimer = seaEnergy > 0.7 ? 0.22 + Math.random() * 0.2 : 0.58 + Math.random() * 0.35;
      const sx = (Math.random() - 0.5) * Math.max(10, m.width * 0.82);
      const sz = m.shoreZ - 0.1 + Math.random() * 2.2;
      const sBaseY = Math.max(this.effectiveGroundY(sx, sz), this.waterHeightAt(sx, sz, this.elapsed));
      this.spawnSeaSprayMist(sx, sBaseY + 0.16, sz, seaEnergy);
    }

    // Fade & wash away temporary explorer sand footprints
    for (let i = 0; i < this.footprints.length; i++) {
      const fp = this.footprints[i];
      if (!fp.active) continue;
      const gy = this.effectiveGroundY(fp.x, fp.z);
      const wy = this.waterHeightAt(fp.x, fp.z, this.elapsed);
      const washed = wy > gy + 0.03 ? 6.5 : 1.0;
      fp.age += dt * washed;
      if (fp.age >= fp.maxAge) {
        fp.active = false;
        fp.mesh.visible = false;
        continue;
      }
      const life = 1 - fp.age / fp.maxAge;
      fp.mat.opacity = (this.wetnessAt(fp.x, fp.z) > 0.35 ? 0.30 : 0.22) * life * life;
      fp.mesh.position.y = gy + 0.022;
    }

    // Keep the cell hit-targets for grid snapping, but never render a square overlay on the sand.
    this.tileOutlinesGroup.visible = this.phase !== 'idle' && this.phase !== 'gameover';

    const toppleCollapsedIds = new Set<string>();

    this.placedMap.forEach((rec) => {
      const cell = this.grid.find((c) => c.id === rec.cellId);
      let bounce = 1;
      if (rec.popAge < 0.35) {
        rec.popAge += dt;
        const t = Math.min(rec.popAge / 0.35, 1);
        bounce = t < 1 ? 1 - Math.pow(1 - t, 3) + Math.sin(t * Math.PI) * 0.14 : 1;
      }
      if (cell) {
        const isResilientProp =
          cell.kind === 'grass' || cell.kind === 'driftwood' || cell.kind === 'rockprop';
        const style = cell.collapseStyle;
        const useShaderMelt = style === 'melt' || style === 'slump';
        const cMatClass = cell.kind === 'empty' ? 'sand' : getAssetMaterialClass(cell.kind);
        const cPx = cell.x + cell.permPushX;
        const cPz = cell.z + cell.permPushZ;
        const gyCell = this.effectiveGroundY(cPx, cPz);
        const wyCell = this.waterHeightAt(cPx, cPz, this.elapsed);
        const cDepth = wyCell - gyCell;
        const cFlow = this.getWaterFlowAt(cPx, cPz);
        const cSp = getAssetShadowProfile(cell.kind === 'empty' ? 'wall' : cell.kind, cell.stackLevel);

        // Suspended in air (dragged or lifted by user)
        if (cell.suspended) {
          rec.visual.group.position.set(cPx, gyCell + (cell.offsetY ?? 0) - 0.03, cPz);
          rec.visual.group.rotation.set(cell.permTiltX, cell.permRotY, cell.permTiltZ);
          rec.visual.group.scale.setScalar(bounce);
          if (rec.shadowMesh) {
            const baseSurf = Math.max(gyCell, wyCell);
            const h = Math.max(0.08, gyCell + (cell.offsetY ?? 0) - baseSurf);
            rec.shadowMesh.position.set(cPx, baseSurf + 0.045, cPz);
            (rec.shadowMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.08, 0.36 - h * 0.045);
          }
          return;
        }

        // Airborne drop physics (gravity, splash/crater, bounce, topple, shatter!)
        if (cell.isAirborne) {
          cell.vy = (cell.vy ?? 0) - 14.5 * dt;
          cell.offsetY = (cell.offsetY ?? 0) + cell.vy * dt;
          cell.permTiltX += (cell.vTiltX ?? 0) * dt;
          cell.permTiltZ += (cell.vTiltZ ?? 0) * dt;
          const worldY = gyCell + cell.offsetY;
          if (wyCell > gyCell + 0.1 && worldY <= wyCell + 0.02 && cell.offsetY > 0.05) {
            const imp = Math.abs(cell.vy);
            this.spawnSplashPlume(cPx, wyCell + 0.05, cPz, Math.min(1.5, 0.45 + imp * 0.15));
            this.spawnWaterRipple(cPx, cPz, Math.min(3.0, 1.3 + imp * 0.2));
            this.audio.playPropPlace('water');
            cell.wetness = 1;
            cell.vy *= 0.45;
          }
          if (cell.offsetY <= 0) {
            const imp = Math.abs(cell.vy);
            cell.offsetY = 0;
            cell.vy = 0;
            cell.vTiltX = 0;
            cell.vTiltZ = 0;
            cell.isAirborne = false;
            if (imp > 4.0) {
              this.spawnSandClumps(cPx, gyCell + 0.18, cPz, Math.min(6, Math.round(imp * 0.55)), 2.2);
              this.erodeSandCircle(cPx, cPz, 0.78, Math.min(0.2, imp * 0.02));
              this.audio.playPropPlace('sand');
              if (cMatClass !== 'fauna' && cell.kind !== 'empty') {
                const dmg = Math.round((imp - 3.4) * (cMatClass === 'sand' ? 20 : 14));
                cell.hp = Math.max(0, cell.hp - dmg);
                cell.erosion = Math.min(1.0, cell.erosion + dmg / Math.max(50, cell.maxHp));
                if (imp > 6.0) {
                  cell.permTiltX -= 0.62;
                  cell.toppled = true;
                }
                if (cell.hp <= 0) {
                  this.shatterCell(cell, false);
                  return;
                }
              }
            } else if (cell.kind !== 'empty') {
              this.audio.playPropPlace(this.propSoundMaterial(cell.kind));
            }
          }
          rec.visual.group.position.set(cPx, gyCell + (cell.offsetY ?? 0) - 0.03, cPz);
          rec.visual.group.rotation.set(cell.permTiltX, cell.permRotY, cell.permTiltZ);
          rec.visual.group.scale.setScalar(bounce);
          if (rec.shadowMesh) {
            const baseSurf = Math.max(gyCell, wyCell);
            const h = Math.max(0.08, gyCell + (cell.offsetY ?? 0) - baseSurf);
            rec.shadowMesh.position.set(cPx, baseSurf + 0.045, cPz);
            (rec.shadowMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.06, 0.34 - h * 0.05);
          }
          return;
        }

        // Gradual unburial when hit by seawater or receding backwash!
        if ((cell.burial ?? 0) > 0 && (cDepth > 0.04 || (cFlow.phase === 'backwash' && cDepth > -0.18))) {
          const unburyRate = 0.11 + (cFlow.phase === 'backwash' ? 0.18 : 0.06);
          cell.burial = Math.max(0, (cell.burial ?? 0) - dt * unburyRate);
          if (Math.random() < dt * 1.8) {
            this.spawnSandClumps(cPx, gyCell + 0.12, cPz, 1, 1.2);
          }
        }
        const cBurialSink = (cell.burial ?? 0) * 0.68 * cSp.h;
        const cSlHx = this.effectiveGroundY(cPx + 0.35, cPz) - this.effectiveGroundY(cPx - 0.35, cPz);
        const cSlHz = this.effectiveGroundY(cPx, cPz + 0.35) - this.effectiveGroundY(cPx, cPz - 0.35);
        const cSlopeSeat =
          cell.kind !== 'empty' && this.baseStructKinds.has(cell.kind)
            ? Math.min(0.2, (Math.hypot(cSlHx, cSlHz) / 0.7) * 0.24)
            : 0.04;
        const baseY = gyCell - 0.03 - cSlopeSeat - cBurialSink;

        // Ambient lapping tide synced to EXACT shorelineZAt(cell.x, elapsed)!
        const exactShoreZ = this.shorelineZAt(cell.x, this.elapsed);
        if (cell.z > exactShoreZ - 0.55) {
          cell.wetness = Math.max(cell.wetness, 0.48);
          cell.wetHeight = Math.max(cell.wetHeight, 0.34);
          cell.waterStain = Math.max(cell.waterStain, 0.62);
        }

        // Slow water erosion for sand buildings standing in water!
        if (!cell.collapsed && cell.fallProgress <= 0 && cMatClass === 'sand' && cDepth > 0.06) {
          const rate = 0.085 + Math.min(0.16, cDepth * 0.14);
          cell.erosion = Math.min(1.0, cell.erosion + dt * rate);
          cell.hp = Math.max(0, cell.hp - dt * 12);
          if (Math.random() < dt * 1.6) {
            this.spawnSandClumps(cPx, gyCell + 0.18, cPz, 1, 1.1);
          }
          if (cell.erosion >= 1.0 && !cell.collapsed) {
            cell.fallProgress = 0.01;
          }
        }

        // Ocean surut/backwash & swash dragging + rolling for unburied, damaged, or toppled cells!
        if (
          !cell.collapsed &&
          (cell.burial ?? 0) < 0.45 &&
          (cDepth > 0.02 || (cFlow.phase === 'backwash' && cDepth > -0.14)) &&
          (cell.toppled || cMatClass === 'wood' || cMatClass === 'fabric' || cMatClass === 'vessel' || cell.kind === 'driftwood')
        ) {
          const cDrag = cell.toppled ? 0.62 : cMatClass === 'vessel' || cMatClass === 'fabric' ? 0.85 : 0.36;
          cell.permPushX = THREE.MathUtils.clamp(cell.x + cell.permPushX + cFlow.fx * cDrag * dt, -m.halfW + 0.65, m.halfW - 0.65) - cell.x;
          cell.permPushZ = THREE.MathUtils.clamp(cell.z + cell.permPushZ + cFlow.fz * cDrag * dt, m.minZ + 0.65, m.maxZ - 0.65) - cell.z;
          if (cFlow.phase === 'backwash') {
            cell.permRotY += Math.sin(cPx + this.elapsed) * 0.42 * cDrag * dt;
            if (cell.toppled) {
              cell.permTiltX += cFlow.fz * cDrag * 0.55 * dt;
              cell.permTiltZ -= cFlow.fx * cDrag * 0.48 * dt;
            }
          }
        }

        // Unified weather response: rain wetting, rain erosion on sand/earth, humidity-modulated drying!
        const cResp = ENVIRONMENT_RESPONSE_MAP[cMatClass];
        if (this.rainIntensity > 0.05) {
          cell.wetness = Math.min(1, cell.wetness + dt * this.rainIntensity * cResp.rainWetRate);
          cell.waterStain = Math.min(1, cell.waterStain + dt * this.rainIntensity * cResp.rainWetRate * 0.65);
          if (cResp.rainErosion > 0 && !cell.collapsed && cell.fallProgress <= 0) {
            cell.erosion = Math.min(1.0, cell.erosion + dt * this.rainIntensity * cResp.rainErosion);
            if (cMatClass === 'sand') {
              cell.hp = Math.max(0, cell.hp - dt * this.rainIntensity * 3.4);
              if (cell.erosion >= 1.0) cell.fallProgress = 0.01;
            }
          }
        } else {
          const humDry = Math.max(0.22, 1 - this.humidity * 0.72);
          cell.wetness = Math.max(0, cell.wetness - dt * cResp.drySpeed * humDry);
          cell.waterStain = Math.max(0, cell.waterStain - dt * 0.017 * humDry);
        }

        // Wind-driven storm sway, toppling risk on light props, dry sandblasting & wind-drift burial!
        if (!cell.collapsed && cell.fallProgress <= 0 && this.windStrength > 0.56) {
          const windExcess = THREE.MathUtils.clamp((this.windStrength - 0.56) / 0.7, 0, 1);
          const isWindLightProp =
            cell.kind === 'umbrella' ||
            cell.kind === 'beach_cabana' ||
            cell.kind === 'flag' ||
            cell.kind === 'lantern' ||
            cell.kind === 'tiki_torch' ||
            cell.kind === 'wind_chime' ||
            cell.kind === 'beach_chair' ||
            cell.kind === 'crates_barrels' ||
            cell.kind === 'sand_bucket' ||
            cell.kind === 'lifebuoy';
          if (isWindLightProp && !cell.toppled && (cell.burial ?? 0) < 0.35) {
            const gustJitter = Math.sin(this.elapsed * (6.2 + windExcess * 5.0) + cell.collapseSeed * 3.1);
            cell.tiltVel += (this.windVecZ * windExcess * 2.2 + gustJitter * windExcess * 1.15) * dt;
            if (this.weatherMode === 'storm' && this.windStrength > 0.88 && Math.random() < dt * 0.09) {
              cell.toppled = true;
              cell.permTiltX += this.windVecZ * 0.95;
              cell.permTiltZ -= this.windVecX * 0.95;
              cell.hitShake = 0.9;
              this.spawnSandDust(cPx, gyCell + 0.14, cPz, 3);
              if (cell.kind !== 'empty') {
                this.audio.playPropPlace(this.propSoundMaterial(cell.kind));
              }
            }
          }
          // Dry wind sandblasting (capped gently at 0.58 so wind ages castles without wiping them flat!)
          if (cMatClass === 'sand' && cell.wetness < 0.45 && this.windStrength > 0.62 && cell.erosion < 0.58) {
            cell.erosion = Math.min(0.58, cell.erosion + dt * windExcess * 0.016);
            if (Math.random() < dt * windExcess * 0.55) {
              this.spawnSandDust(cPx + this.windVecX * 0.25, gyCell + 0.38, cPz + this.windVecZ * 0.25, 1);
            }
          }
          // Gentle wind-drift sand piling at base of exposed coastal structures & props
          if (
            cMatClass !== 'fauna' &&
            cDepth < -0.08 &&
            this.windStrength > 0.66 &&
            (cell.burial ?? 0) < 0.38
          ) {
            cell.burial = Math.min(0.38, (cell.burial ?? 0) + dt * windExcess * 0.012);
          }
        }

        // Mid-stage material-specific damage debris bursts when crossing erosion thresholds (0.35 & 0.68)
        if (!cell.collapsed && cell.kind !== 'empty' && cMatClass !== 'fauna') {
          const prevStage = (rec.visual.group.userData.dmgStage as number) ?? 0;
          const nextStage = cell.erosion >= 0.68 ? 2 : cell.erosion >= 0.35 ? 1 : 0;
          if (nextStage > prevStage) {
            rec.visual.group.userData.dmgStage = nextStage;
            if (cMatClass === 'sand') {
              this.spawnSandClumps(cPx, gyCell + 0.55, cPz, nextStage === 2 ? 6 : 4, 2.5);
              this.spawnSandDust(cPx, gyCell + 0.42, cPz, 3);
            } else {
              this.spawnBeachTrash(cPx, gyCell + 0.55, cPz, this.getTrashMaterialForClass(cMatClass), nextStage === 2 ? 3 : 2, 2.1);
            }
            cell.hitShake = Math.max(cell.hitShake, 0.55);
          } else if (nextStage < prevStage) {
            rec.visual.group.userData.dmgStage = nextStage;
          }
        }
        cell.hitShake = Math.max(0, cell.hitShake - dt * 3.6);

        // Spring-damped wave pushback displacement (clamped clear of adjacent solid cells & world obstacles!)
        const pushSpringK = cell.kind === 'rockprop' ? 14.0 : cell.kind === 'driftwood' ? 9.5 : 16.0;
        cell.wavePushVx = (cell.wavePushVx - cell.wavePushX * pushSpringK * dt) * Math.exp(-dt * 4.2);
        cell.wavePushVz = (cell.wavePushVz - cell.wavePushZ * pushSpringK * dt) * Math.exp(-dt * 4.2);
        cell.wavePushX = THREE.MathUtils.clamp(cell.wavePushX + cell.wavePushVx * dt, -0.58, 0.58);
        cell.wavePushZ = THREE.MathUtils.clamp(cell.wavePushZ + cell.wavePushVz * dt, -0.58, 0.58);

        if (Math.abs(cell.wavePushX) > 0.02 || Math.abs(cell.wavePushZ) > 0.02) {
          let px = cell.x + cell.wavePushX;
          let pz = cell.z + cell.wavePushZ;
          for (const other of this.grid) {
            if (other.id === cell.id || other.kind === 'empty' || other.collapsed) continue;
            if (other.kind !== 'wall' && other.kind !== 'breakwater' && other.kind !== 'tower' && other.kind !== 'turret' && other.kind !== 'rockprop') {
              continue;
            }
            const dx = px - other.x;
            const dz = pz - other.z;
            const minSep = m.cellSize * 0.92;
            if (Math.abs(dx) < minSep && Math.abs(dz) < minSep) {
              const penX = minSep - Math.abs(dx);
              const penZ = minSep - Math.abs(dz);
              if (penX < penZ) {
                px += dx >= 0 ? penX * 0.5 : -penX * 0.5;
                cell.wavePushVx *= 0.4;
              } else {
                pz += dz >= 0 ? penZ * 0.5 : -penZ * 0.5;
                cell.wavePushVz *= 0.4;
              }
            }
          }
          for (const obs of this.worldObstacles) {
            if (!obs.solid) continue;
            const dx = px - obs.x;
            const dz = pz - obs.z;
            const minDist = obs.radius + 0.72;
            const dist = Math.hypot(dx, dz);
            if (dist > 0.001 && dist < minDist) {
              const nx = dx / dist;
              const nz = dz / dist;
              px = obs.x + nx * minDist;
              pz = obs.z + nz * minDist;
            }
          }
          cell.wavePushX = px - cell.x;
          cell.wavePushZ = pz - cell.z;
        }

        // Slowly recover washed-away snow caps during winter snowfall
        if (rec.snowWash > 0 && this.season === 'winter') {
          rec.snowWash = Math.max(0, rec.snowWash - dt * 0.045);
        }
        this.applySnowWash(rec.visual.snowMeshes, rec.snowWash);

        // Smooth wet darkening + sand burial dust tint + damp matte-satin roughness!
        if (rec.visual.wetMaterials) {
          const dampK = Math.max(cell.wetness * 0.92, cell.waterStain * 0.55);
          const bTint = (cell.burial ?? 0) * 0.4;
          const sandTintHex = SAND_PALETTES[this.sandPalette].castleTint;
          for (const wm of rec.visual.wetMaterials) {
            _color.setHex(wm.baseHex);
            _color2.setHex(wm.wetHex);
            wm.mat.color.copy(_color).lerp(_color2, dampK);
            if (bTint > 0.02) wm.mat.color.lerp(_color2.setHex(sandTintHex), bTint);
            wm.mat.roughness = THREE.MathUtils.lerp(wm.baseRoughness, wm.wetRoughness, dampK);
          }
        }

        let effectiveErosion = cell.erosion;

        if (!cell.collapsed) {
          if (isResilientProp) {
            // Keep toppled props tipped instead of springing back upright!
            if (!cell.toppled) {
              const springK = cell.kind === 'grass' ? 8.5 : cell.kind === 'driftwood' ? 12.0 : 20.0;
              const springF = -cell.tiltAngle * springK;
              cell.tiltVel = (cell.tiltVel + springF * dt) * Math.exp(-dt * (cell.kind === 'grass' ? 2.6 : 4.6));
              cell.tiltAngle += cell.tiltVel * dt;
            }
            const shakeZ =
              cell.hitShake > 0.01 ? Math.sin(this.elapsed * 34 + cell.collapseSeed) * 0.038 * cell.hitShake : 0;
            let propY = baseY;
            let propSx = bounce;
            let propSy = bounce;
            let propSz = bounce;
            if (cell.kind === 'grass') {
              propSy = bounce * (1 - cell.erosion * 0.28);
              propSx = bounce * (1 + cell.erosion * 0.08);
              propSz = bounce * (1 + cell.erosion * 0.08);
            } else if (cell.kind === 'driftwood') {
              propY = baseY - cell.erosion * 0.07;
              const sWear = 1 - cell.erosion * 0.14;
              propSx = bounce * sWear;
              propSy = bounce * sWear;
              propSz = bounce * sWear;
            } else {
              propY = baseY - cell.erosion * 0.09;
              const rWear = 1 - cell.erosion * 0.12;
              propSx = bounce * rWear;
              propSy = bounce * rWear;
              propSz = bounce * rWear;
            }
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX,
              propY + (cell.toppled ? 0.08 : 0),
              cell.z + cell.permPushZ + cell.wavePushZ,
            );
            rec.visual.group.rotation.set(
              cell.permTiltX + cell.tiltAngle - (cell.kind === 'grass' ? cell.erosion * 0.24 : 0),
              cell.permRotY,
              cell.permTiltZ + shakeZ + cell.tiltAngle * cell.collapseDirX * 0.35,
            );
            rec.visual.group.scale.set(propSx, propSy, propSz);
          } else if (cell.fallProgress > 0) {
            const speed = style === 'topple' ? 0.86 : style === 'shift' ? 0.78 : 0.68;
            cell.fallProgress = Math.min(1, cell.fallProgress + dt * speed);
            const t = cell.fallProgress;
            const easeIn = t * t * (3 - 2 * t);
            const wobble = Math.sin(t * Math.PI * 2.5 + cell.collapseSeed) * (1 - t) * 0.065;

            if (t > 0.12 && t < 0.94 && Math.random() < dt * 9.5) {
              const sandCol = SAND_PALETTES[this.sandPalette].particleHex;
              this.spawnBurst(
                cell.x + cell.permPushX + (Math.random() - 0.5) * 0.9,
                baseY + Math.max(0.22, (1 - easeIn) * 0.95),
                cell.z + cell.permPushZ + (Math.random() - 0.5) * 0.7,
                sandCol,
                1,
              );
            }

            if (style === 'topple') {
              cell.tiltAngle = THREE.MathUtils.lerp(-0.24, -1.42, easeIn);
              rec.visual.group.position.set(
                cell.x + cell.permPushX + cell.collapseDirX * easeIn * 0.24,
                baseY - easeIn * 0.28,
                cell.z + cell.permPushZ - easeIn * 0.28,
              );
              rec.visual.group.rotation.set(
                cell.permTiltX + cell.tiltAngle,
                cell.permRotY + cell.collapseDirX * easeIn * 0.22,
                cell.permTiltZ + cell.collapseDirX * easeIn * 0.38 + wobble,
              );
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.14),
                bounce * (1 - easeIn * 0.32),
                bounce * (1 + easeIn * 0.12),
              );
            } else if (style === 'shift') {
              rec.visual.group.position.set(
                cell.x + cell.permPushX + cell.collapseDirX * easeIn * 0.42,
                baseY - easeIn * 0.42,
                cell.z + cell.permPushZ - easeIn * 0.38,
              );
              rec.visual.group.rotation.set(
                cell.permTiltX - easeIn * 0.65,
                cell.permRotY + cell.collapseDirX * easeIn * 0.55,
                cell.permTiltZ + cell.collapseDirX * easeIn * 0.35 + wobble,
              );
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.24),
                bounce * Math.max(0.28, 1 - easeIn * 0.72),
                bounce * (1 + easeIn * 0.2),
              );
            } else if (style === 'slump') {
              effectiveErosion = 1.0 + easeIn * 0.42;
              rec.visual.group.position.set(cell.x + cell.permPushX, baseY - easeIn * 0.22, cell.z + cell.permPushZ - easeIn * 0.1);
              rec.visual.group.rotation.set(cell.permTiltX - easeIn * 0.12, cell.permRotY, cell.permTiltZ + wobble * 1.15);
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.42),
                bounce * Math.max(0.24, 1 - easeIn * 0.76),
                bounce * (1 + easeIn * 0.38),
              );
            } else {
              effectiveErosion = 1.0 + easeIn * 0.48;
              rec.visual.group.position.set(cell.x + cell.permPushX, baseY - easeIn * 0.26, cell.z + cell.permPushZ - easeIn * 0.14);
              rec.visual.group.rotation.set(cell.permTiltX - easeIn * 0.1, cell.permRotY, cell.permTiltZ + cell.collapseDirX * easeIn * 0.08 + wobble * 0.8);
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.36),
                bounce * Math.max(0.26, 1 - easeIn * 0.72),
                bounce * (1 + easeIn * 0.34),
              );
            }

            if (cell.fallProgress >= 1) {
              cell.collapsed = true;
              cell.hp = 0;
              cell.moundRise = 0.54;
              const cy = this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ);
              const sandCol = SAND_PALETTES[this.sandPalette].particleHex;
              if (cell.kind !== 'empty' && this.isUnifiedSandKind(cell.kind)) {
                // Transfer collapsed sand structure volume directly into a real beach heightfield mound!
                this.stampSandMoundIntoTerrain(
                  cell.x + cell.permPushX,
                  cell.z + cell.permPushZ,
                  cell.kind === 'castle_fort' ? 0.34 : 0.22,
                  cell.kind === 'castle_fort' ? 2.6 : 1.95,
                  false,
                );
              }
              this.spawnSandClumps(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.35, 8, 3.1);
              this.spawnBeachTrash(cell.x + cell.permPushX, cy + 0.35, cell.z + cell.permPushZ, this.getTrashMaterialForClass(cMatClass), 3, 2.5);
              this.spawnSplashPlume(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.35, 1.15);
              this.spawnBurst(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.45, sandCol, 12);
              this.spawnWaterRipple(cell.x + cell.permPushX, Math.max(m.shoreZ - 0.5, cell.z + cell.permPushZ), 3.0);
              this.spawnPuddle(cell.x + cell.permPushX, cell.z + cell.permPushZ + 0.25, 1.18);
              this.audio.playSandCollapse(style === 'topple');
              this.getNeighborIds(cell).forEach((id) => toppleCollapsedIds.add(id));
              this.supportCheckDirty = true;
            }
          } else {
            if (!cell.toppled) {
              const targetTilt = -cell.erosion * (style === 'topple' ? 0.38 : style === 'shift' ? 0.24 : 0.1);
              const springForce = (targetTilt - cell.tiltAngle) * 16.0;
              cell.tiltVel = (cell.tiltVel + springForce * dt) * Math.exp(-dt * 4.5);
              cell.tiltAngle += cell.tiltVel * dt;
            }
            const shakeZ =
              cell.hitShake > 0.01 ? Math.sin(this.elapsed * 40 + cell.collapseSeed) * 0.048 * cell.hitShake : 0;
            const squashY = cell.hitShake > 0.01 ? 1 - Math.sin(cell.hitShake * Math.PI) * 0.065 : 1;
            const squashXZ = cell.hitShake > 0.01 ? 1 + Math.sin(cell.hitShake * Math.PI) * 0.045 : 1;
            const cellUserScale = cell.scale ?? 1.0;
            cell.smoothErosion = THREE.MathUtils.damp(cell.smoothErosion ?? cell.erosion, cell.erosion, 3.6, dt);
            const smErCell = cell.smoothErosion;
            const shiftSide = style === 'shift' ? smErCell * cell.collapseDirX * 0.14 : 0;
            const slumpY = (useShaderMelt ? 1 - smErCell * 0.18 : 1 - smErCell * 0.06) * squashY;
            const bulgeXZ = (useShaderMelt ? 1 + smErCell * 0.16 : 1 + smErCell * 0.05) * squashXZ;
            let cellLifeScale = 1.0;
            if (cell.kind !== 'empty' && isLivingKind(cell.kind)) {
              if (cell.lifeDuration === undefined) {
                cell.lifeDuration = getLifeDurationForKind(cell.kind) * (0.85 + Math.random() * 0.35);
                cell.lifeAge = cell.lifeDuration * (0.28 + Math.random() * 0.18);
                cell.lifeStage = 'thriving';
              }
              cell.lifeAge = (cell.lifeAge ?? 0) + dt;
              // Sync biological rain growth & storm stress identically with freeProps!
              const bioResp = ENVIRONMENT_RESPONSE_MAP[cMatClass];
              if (this.rainIntensity > 0.15 && bioResp.bioRainGrowth > 0 && cell.lifeStage === 'growing') {
                cell.lifeAge += dt * bioResp.bioRainGrowth * this.rainIntensity;
              }
              if (this.weatherMode === 'storm' && bioResp.bioStormStress > 0 && cDepth < 0.05) {
                cell.erosion = Math.min(1.0, cell.erosion + dt * bioResp.bioStormStress * 0.045);
              }
              const clp = Math.min(1, cell.lifeAge / Math.max(1, cell.lifeDuration));
              if (clp < 0.28) {
                cell.lifeStage = 'growing';
                cellLifeScale = THREE.MathUtils.lerp(0.45, 1.0, clp / 0.28);
              } else if (clp < 0.72) {
                cell.lifeStage = 'thriving';
              } else if (clp < 0.94) {
                cell.lifeStage = 'wilting';
                cellLifeScale = THREE.MathUtils.lerp(1.0, 0.82, (clp - 0.72) / 0.22);
              } else {
                cell.lifeStage = 'dead';
                cellLifeScale = Math.max(0.32, THREE.MathUtils.lerp(0.82, 0.32, (clp - 0.94) / 0.06));
                if (clp >= 1.0) {
                  this.shatterCell(cell, false);
                  return;
                }
              }
            }
            const cEff = bounce * cellUserScale * cellLifeScale;
            // Grid-placed boats/rafts gently bob & rock on live water waves whenever water rises underneath!
            const isGridVessel = cell.kind === 'boat' || cell.kind === 'fishing_boat';
            let cellY = baseY + (cell.toppled ? 0.08 : 0);
            let cellPitch = cell.permTiltX + cell.tiltAngle;
            let cellRoll = cell.permTiltZ + shakeZ + (style === 'topple' ? smErCell * cell.collapseDirX * 0.09 : 0);
            if (isGridVessel && cDepth > 0.06 && (cell.burial ?? 0) < 0.55) {
              const gF = this.waterHeightAt(cPx, cPz + 0.52, this.elapsed);
              const gB = this.waterHeightAt(cPx, cPz - 0.52, this.elapsed);
              const gL = this.waterHeightAt(cPx - 0.52, cPz, this.elapsed);
              const gR = this.waterHeightAt(cPx + 0.52, cPz, this.elapsed);
              cellY = (gF + gB + gL + gR) * 0.25 - 0.04;
              cellPitch += THREE.MathUtils.clamp((gB - gF) * 0.85, -0.45, 0.45);
              cellRoll += THREE.MathUtils.clamp((gL - gR) * 0.92, -0.45, 0.45);
            }
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX + shiftSide,
              cellY,
              cell.z + cell.permPushZ + cell.wavePushZ,
            );
            rec.visual.group.rotation.set(
              cellPitch,
              cell.permRotY + (style === 'shift' ? smErCell * cell.collapseDirX * 0.12 : 0),
              cellRoll,
            );
            rec.visual.group.scale.set(cEff * bulgeXZ, cEff * slumpY, cEff * bulgeXZ);
            // Smooth water-contact ripple when waves wash past standing/submerged structures
            if (cDepth > 0.06 && cFlow.strength > 0.35 && Math.random() < dt * 0.85) {
              this.spawnWaterRipple(cPx, cPz, Math.min(2.2, 0.9 + cFlow.strength * 0.22));
            }
            // Subtle wind-swept leaf/petal flutter off grid-placed trees & flowering shrubs
            if (
              (cell.kind === 'tree' || cell.kind === 'coastal_pine' || cell.kind === 'hibiscus_bush') &&
              this.rainIntensity < 0.35 &&
              this.phase !== 'paused'
            ) {
              const breezeChance =
                (0.14 + this.windStrength * 0.35) * (this.season === 'autumn' || this.season === 'spring' ? 1.55 : 0.8);
              if (Math.random() < dt * breezeChance) {
                const isFlw = cell.kind === 'hibiscus_bush';
                this.spawnLeafFlutter(
                  cPx + (Math.random() - 0.5) * 0.9 * cEff,
                  cellY + (isFlw ? 0.75 : 2.15) * cEff,
                  cPz + (Math.random() - 0.5) * 0.9 * cEff,
                  isFlw,
                );
              }
            }
          }
        } else {
          cell.moundRise = THREE.MathUtils.damp(cell.moundRise, 1.0, 5.2, dt);
          const dis = cell.dissolve ?? 0;
          const isRealSand = cell.kind !== 'empty' && this.isUnifiedSandKind(cell.kind);
          const isRealModular = cell.kind !== 'empty' && this.isModularDestructibleKind(cell.kind);
          if (isRealSand) {
            // Stage 4 wash-out: real sand mesh stays flattened & flared smoothly into the beach heightfield mound!
            effectiveErosion = 1.48 + dis * 0.16;
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX * 0.3,
              this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ) - 0.12 - dis * 0.14 - cBurialSink * 0.4,
              cell.z + cell.permPushZ + cell.wavePushZ * 0.3,
            );
            rec.visual.group.rotation.set(cell.permTiltX * 0.15, cell.permRotY, cell.permTiltZ * 0.15);
            rec.visual.group.scale.set(
              bounce * (1.28 + dis * 0.25),
              bounce * Math.max(0.18, 0.56 - dis * 0.36),
              bounce * (1.28 + dis * 0.25),
            );
          } else if (isRealModular) {
            // Modular ruined non-sand building stays visible with broken roof/walls/planks!
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX * 0.25,
              this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ) - 0.08 - dis * 0.08 - cBurialSink * 0.5,
              cell.z + cell.permPushZ + cell.wavePushZ * 0.25,
            );
            rec.visual.group.rotation.set(cell.permTiltX * 0.35 + 0.04, cell.permRotY, cell.permTiltZ * 0.35 + cell.collapseDirX * 0.08);
            rec.visual.group.scale.setScalar(bounce * Math.max(0.86, 1 - dis * 0.14));
          } else {
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX * 0.4,
              this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ) - 0.03 - dis * 0.16 - cBurialSink * 0.5,
              cell.z + cell.permPushZ + cell.wavePushZ * 0.4,
            );
            rec.visual.group.rotation.set(cell.permTiltX * 0.25, cell.permRotY, cell.permTiltZ * 0.25);
            rec.visual.group.scale.set(
              bounce * (1 + dis * 0.34),
              bounce * cell.moundRise * Math.max(0.05, 1 - dis * 0.92),
              bounce * (1 + dis * 0.34),
            );
          }
        }

        // Update sun-aligned directional cast shadow on sand/seabed for EVERY placed asset!
        if (rec.shadowMesh) {
          const sp = getAssetShadowProfile(cell.kind === 'empty' ? 'wall' : cell.kind, cell.stackLevel);
          const shH = cell.collapsed ? 0.24 : sp.h * Math.max(0.28, 1 - cell.fallProgress * 0.72);
          const px = rec.visual.group.position.x;
          const pz = rec.visual.group.position.z;
          const sunLen = Math.min(2.6, Math.max(0.18, shH / sunSlopeY * 0.42));
          const ox = THREE.MathUtils.clamp((-sunDir.x / sunSlopeY) * shH * 0.34, -2.1, 2.1);
          const oz = THREE.MathUtils.clamp((-sunDir.z / sunSlopeY) * shH * 0.34, -2.1, 2.1);
          const sx = THREE.MathUtils.clamp(px + ox, -m.halfW + 0.55, m.halfW - 0.55);
          const sz = THREE.MathUtils.clamp(pz + oz, m.minZ + 0.55, m.maxZ - 0.55);
          const sgy = this.effectiveGroundY(sx, sz);
          const swy = this.waterHeightAt(sx, sz, this.elapsed);
          rec.shadowMesh.position.set(sx, sgy + 0.045, sz);
          rec.shadowMesh.rotation.y = Math.atan2(-sunDir.x, -sunDir.z);
          rec.shadowMesh.scale.set(
            sp.rx * (cell.collapsed ? 1.12 : 0.92),
            1,
            sp.rz * (cell.collapsed ? 0.95 : 0.72 + sunLen * 0.38),
          );
          const baseOp = isNightMode
            ? 0.07
            : THREE.MathUtils.clamp(0.18 + sunDir.y * 0.24, 0.16, 0.4) * (cell.collapsed ? 0.55 : 1.0);
          const gpuScale = this.isSoftwareGl ? 1.0 : 0.42;
          (rec.shadowMesh.material as THREE.MeshBasicMaterial).opacity =
            (swy > sgy + 0.14 ? baseOp * 0.55 : baseOp) * gpuScale;
        }

        const impX =
          cDepth > 0.02 && Math.hypot(cFlow.fx, cFlow.fz) > 0.08
            ? -cFlow.fx
            : this.windStrength > 0.6 && cell.wetness < 0.45
              ? -this.windVecX
              : cell.collapseDirX;
        const impZ =
          cDepth > 0.02 && Math.hypot(cFlow.fx, cFlow.fz) > 0.08
            ? -cFlow.fz
            : this.windStrength > 0.6 && cell.wetness < 0.45
              ? -this.windVecZ
              : 0.85;
        this.applyMeltAttachments(
          rec.visual.meltAttachments,
          cell.collapsed && cell.kind !== 'empty' && this.isUnifiedSandKind(cell.kind) ? 1.35 : effectiveErosion,
          useShaderMelt && !(cell.collapsed && (cell.kind === 'empty' || !this.isUnifiedSandKind(cell.kind))),
          impX,
          impZ,
        );
        this.applyDestructibleParts(
          rec.visual.destructibleParts,
          cell.collapsed ? 1.0 : (cell.smoothErosion ?? cell.erosion),
          cell.collapsed ? 1.0 : cell.fallProgress,
          impX,
          impZ,
          rec.visual.group,
          cMatClass,
          cPx,
          gyCell,
          cPz,
          !cell.collapsed,
        );

        const smErUniform = cell.smoothErosion ?? effectiveErosion;
        if (rec.visual.wetUniforms) {
          rec.visual.wetUniforms.uWet.value = cell.wetness;
          rec.visual.wetUniforms.uWetHeight.value = Math.max(0.08, cell.wetHeight);
          rec.visual.wetUniforms.uStain.value = cell.waterStain;
          const isUnifiedCollapsed = cell.collapsed && cell.kind !== 'empty' && this.isUnifiedSandKind(cell.kind);
          rec.visual.wetUniforms.uErosion.value = isUnifiedCollapsed
            ? effectiveErosion
            : cell.collapsed
              ? 0
              : cell.fallProgress > 0
                ? effectiveErosion
                : smErUniform;
          rec.visual.wetUniforms.uMeltMode.value = useShaderMelt && (!cell.collapsed || isUnifiedCollapsed) ? 1.0 : 0.0;
          rec.visual.wetUniforms.uImpactDir.value.set(impX, impZ);
        }
        if (rec.visual.wetBaseRing) {
          (rec.visual.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = Math.max(
            cell.wetness * 0.65,
            cell.waterStain * 0.44,
          );
        }
      } else {
        rec.visual.group.scale.setScalar(bounce);
      }

      if (rec.visual.flagMesh) {
        const cWindYaw = Math.atan2(this.windVecX, this.windVecZ);
        const cWindSpd = 4.5 + this.windStrength * 8.4;
        const cWindAmp = 0.16 + this.windStrength * 0.34;
        rec.visual.flagMesh.rotation.y =
          cWindYaw * 0.6 - (cell ? cell.permRotY * 0.5 : 0) +
          Math.sin(this.elapsed * cWindSpd + rec.visual.group.position.x) * cWindAmp +
          (cell ? cell.hitShake * 0.28 : 0);
        rec.visual.flagMesh.rotation.z =
          Math.cos(this.elapsed * cWindSpd * 0.72 + rec.visual.group.position.z) * (0.04 + this.windStrength * 0.14);
      }
      if (rec.visual.grassGroup) {
        const gFreq = 2.0 + this.windStrength * 3.4;
        const gAmp = 0.09 + this.windStrength * 0.22;
        const s = Math.sin(this.elapsed * gFreq + rec.visual.group.position.x * 0.6) * gAmp;
        const gLean = 0.24 + this.sustainedWindBend * 0.58;
        rec.visual.grassGroup.rotation.z = s - this.windVecX * gLean;
        rec.visual.grassGroup.rotation.x = s * 0.5 + this.windVecZ * gLean;
      }
      // Keep ALL Grid-placed animals vividly alive (wing flaps, tail wags, flipper paddles, pulsing bells, breathing clams!)
      if (cell && !cell.collapsed) {
        const ap = this.elapsed + (cell.collapseSeed || 0);
        if (rec.visual.birdWings) {
          const flap = Math.sin(ap * (isHazard ? 8.6 : 5.6)) * (isHazard ? 0.62 : 0.46);
          rec.visual.birdWings[0].rotation.z = -flap;
          rec.visual.birdWings[1].rotation.z = flap;
          rec.visual.group.position.y += (isHazard ? 1.1 : 0.28) + Math.sin(ap * 2.4) * 0.18;
          rec.visual.group.rotation.y = Math.sin(ap * 0.65) * 0.35;
        }
        if (rec.visual.fishTail) {
          const fSpeed = isHazard ? 14.5 : isQuietTime || isWinter ? 6.5 : 10.5;
          rec.visual.fishTail.rotation.y = Math.sin(ap * fSpeed) * 0.46;
          rec.visual.group.rotation.y = Math.sin(ap * 1.1) * 0.42;
          const gyF = this.effectiveGroundY(cell.x, cell.z);
          const wyF = this.waterHeightAt(cell.x, cell.z, this.elapsed);
          if (cell.kind === 'dolphin') {
            const leap = isQuietTime ? -0.05 : Math.max(0, Math.sin(ap * 1.35) - 0.55) * 1.6;
            rec.visual.group.position.y = wyF - 0.12 + leap;
            rec.visual.group.rotation.x = Math.cos(ap * 1.35) * (leap > 0.05 ? -0.4 : -0.08);
          } else {
            rec.visual.group.position.y = Math.max(
              gyF + 0.16,
              Math.min(wyF - 0.18, gyF + (wyF - gyF) * 0.52 + Math.sin(ap * 2.1) * 0.1),
            );
          }
        }
        if (rec.visual.turtleFlippers) {
          const sw = Math.sin(ap * 3.8) * 0.36;
          rec.visual.turtleFlippers[0].rotation.y = sw;
          rec.visual.turtleFlippers[1].rotation.y = -sw;
          rec.visual.turtleFlippers[2].rotation.y = -sw * 0.55;
          rec.visual.turtleFlippers[3].rotation.y = sw * 0.55;
          rec.visual.group.rotation.y = Math.sin(ap * 0.5) * 0.24;
        }
        if (rec.visual.hermitBody) {
          const hide = cell.wetness > 0.7 ? -0.18 : 0;
          rec.visual.hermitBody.position.z = THREE.MathUtils.lerp(rec.visual.hermitBody.position.z, hide, Math.min(1, dt * 4));
          rec.visual.hermitBody.rotation.y = Math.sin(ap * 2.6) * 0.2;
          if (rec.visual.hermitClaws) {
            rec.visual.hermitClaws[0].rotation.x = Math.sin(ap * 4.5) * 0.16;
            rec.visual.hermitClaws[1].rotation.x = -Math.sin(ap * 4.5) * 0.16;
          }
        }
        if (rec.visual.insectWings) {
          rec.visual.group.visible = !isStormyOrNight;
          const isD = Boolean(rec.visual.insectIsDragonfly);
          const flap = Math.sin(ap * (isD ? 26.0 : 12.0)) * (isD ? 0.32 : 0.84);
          rec.visual.insectWings[0].rotation.z = flap;
          rec.visual.insectWings[1].rotation.z = -flap;
          rec.visual.group.position.x = cell.x + Math.cos(ap * (isD ? 1.5 : 0.9)) * 0.42;
          rec.visual.group.position.z = cell.z + Math.sin(ap * (isD ? 1.3 : 0.75)) * 0.35;
          rec.visual.group.position.y += (isD ? 1.1 : 1.45) + Math.sin(ap * 3.2) * 0.22;
        }
        if (rec.visual.jellyBell) {
          const pulse = Math.sin(ap * 2.0);
          rec.visual.jellyBell.scale.set(1 + pulse * 0.14, 1 - pulse * 0.18, 1 + pulse * 0.14);
          rec.visual.group.position.y += 0.36 + pulse * 0.14;
          if (rec.visual.jellyTentacles) {
            rec.visual.jellyTentacles.forEach((t, ti) => {
              t.rotation.z = Math.sin(ap * 2.2 + ti) * 0.16;
            });
          }
          if (rec.visual.jellyMat) {
            rec.visual.jellyMat.emissiveIntensity = isNightMode ? 1.15 + pulse * 0.25 : 0.22;
          }
        }
        if (rec.visual.rayWings) {
          const wFlap = Math.sin(ap * 3.2) * 0.28;
          rec.visual.rayWings[0].rotation.z = wFlap;
          rec.visual.rayWings[1].rotation.z = -wFlap;
          rec.visual.group.rotation.y = Math.sin(ap * 0.65) * 0.35;
          const gyR = this.effectiveGroundY(cell.x, cell.z);
          const wyR = this.waterHeightAt(cell.x, cell.z, this.elapsed);
          rec.visual.group.position.y = Math.max(gyR + 0.18, Math.min(wyR - 0.18, gyR + (wyR - gyR) * 0.44 + Math.sin(ap * 1.4) * 0.06));
        }
        if (rec.visual.clamLid) {
          const targetOpen = cell.wetness > 0.55 ? 0.08 : 0.52 + Math.sin(ap * 1.5) * 0.12;
          rec.visual.clamLid.rotation.x = THREE.MathUtils.lerp(rec.visual.clamLid.rotation.x, -targetOpen, Math.min(1, dt * 3.0));
        }
        if (cell.kind === 'starfish') {
          rec.visual.group.rotation.y = cell.permRotY + Math.sin(ap * 0.9) * 0.08;
        }
      }
      if (cell && this.mode === 'defense' && cell.maxHp > 0 && cell.hp < cell.maxHp) {
        rec.visual.hpBarGroup.visible = true;
        rec.visual.hpBarGroup.lookAt(this.camera.position);
        const ratio = Math.max(0.02, cell.hp / cell.maxHp);
        rec.visual.hpBarFill.scale.x = ratio;
        rec.visual.hpBarFill.position.x = -(1 - ratio) * 0.54;
        (rec.visual.hpBarFill.material as THREE.MeshBasicMaterial).color.setHex(
          ratio > 0.55 ? 0x4ade80 : ratio > 0.28 ? 0xfacc15 : 0xf87171,
        );
      } else {
        rec.visual.hpBarGroup.visible = false;
      }
    });

    // Collectibles: wave drift, obstacle clamping, dynamic sand/water buoyancy bob & spin
    const colDamp = Math.exp(-3.2 * dt);
    for (let i = this.collectibles.length - 1; i >= 0; i--) {
      const item = this.collectibles[i];
      item.age += dt;
      item.x += item.vx * dt;
      item.z += item.vz * dt;
      item.vx *= colDamp;
      item.vz *= colDamp;
      item.wetTilt = THREE.MathUtils.damp(item.wetTilt, 0, 3.8, dt);

      // Push clear of solid placed blocks & world obstacles
      for (const cell of this.grid) {
        if (cell.kind === 'empty' || cell.collapsed) continue;
        if (cell.kind !== 'wall' && cell.kind !== 'breakwater' && cell.kind !== 'tower' && cell.kind !== 'turret' && cell.kind !== 'rockprop') {
          continue;
        }
        const dx = item.x - cell.x;
        const dz = item.z - cell.z;
        const dist = Math.hypot(dx, dz);
        const minDist = 1.05;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          item.x = cell.x + nx * minDist;
          item.z = cell.z + nz * minDist;
          item.vx += nx * 0.3;
          item.vz += nz * 0.3;
        }
      }
      for (const obs of this.worldObstacles) {
        if (!obs.solid) continue;
        const dx = item.x - obs.x;
        const dz = item.z - obs.z;
        const dist = Math.hypot(dx, dz);
        const minDist = obs.radius + 0.55;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          item.x = obs.x + nx * minDist;
          item.z = obs.z + nz * minDist;
        }
      }

      item.x = THREE.MathUtils.clamp(item.x, -m.halfW + 0.9, m.halfW - 0.9);
      item.z = THREE.MathUtils.clamp(item.z, m.keepZ + 2.2, m.maxZ - 0.9);

      item.baseY = Math.max(
        this.effectiveGroundY(item.x, item.z),
        this.waterHeightAt(item.x, item.z, this.elapsed) - 0.02,
      );
      item.mesh.position.set(
        item.x,
        item.baseY + Math.sin(this.elapsed * 2.8 + item.id) * 0.12,
        item.z,
      );
      item.mesh.rotation.y += dt * 1.1;
      item.mesh.rotation.x = item.wetTilt;
      if (item.age > item.maxAge) {
        this.dioramaRoot.remove(item.mesh);
        this.disposeSubtree(item.mesh);
        this.collectibles.splice(i, 1);
      }
    }

    // Burst, smoke, ember & sandDust particles (per-kind physical feel + clean pooling)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      const progress = Math.min(1, p.age / p.maxAge);
      const life = Math.max(0, 1 - progress);
      const kind = p.kind ?? 'burst';

      if (kind === 'smoke') {
        p.vx += (this.windVecX * 0.45 - p.vx * 0.65) * dt;
        p.vz += (this.windVecZ * 0.45 - p.vz * 0.65) * dt;
        p.vy += 0.22 * dt;
        p.x += (p.vx + Math.sin(this.elapsed * 2.1 + (p.phase ?? 0)) * 0.14) * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.sprite.position.set(p.x, Math.max(0.12, p.y), p.z);
        p.sprite.scale.setScalar(Math.max(0.08, p.size * (0.72 + progress * 1.65)));
        const fadeIn = Math.min(1, progress * 4.5);
        p.mat.opacity = (p.baseOpacity ?? 0.24) * fadeIn * life * life;
      } else if (kind === 'ember') {
        p.vx += this.windVecX * 0.3 * dt;
        p.vz += this.windVecZ * 0.3 * dt;
        p.vy += 0.16 * dt;
        p.x += (p.vx + Math.sin(this.elapsed * 6.8 + (p.phase ?? 0)) * 0.48) * dt;
        p.y += p.vy * dt;
        p.z += (p.vz + Math.cos(this.elapsed * 5.6 + (p.phase ?? 0)) * 0.38) * dt;
        p.sprite.position.set(p.x, Math.max(0.12, p.y), p.z);
        const twinkle = 0.72 + 0.28 * Math.sin(this.elapsed * 22 + (p.phase ?? 0));
        p.sprite.scale.setScalar(Math.max(0.03, p.size * (0.45 + life * 0.65)));
        p.mat.opacity = (p.baseOpacity ?? 0.9) * life * twinkle;
      } else if (kind === 'sandDust') {
        p.vx *= 1 - Math.min(0.95, 2.8 * dt);
        p.vz *= 1 - Math.min(0.95, 2.8 * dt);
        p.vy -= 3.2 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        const gy = this.effectiveGroundY(p.x, p.z);
        p.sprite.position.set(p.x, Math.max(gy + 0.05, p.y), p.z);
        p.sprite.scale.setScalar(Math.max(0.08, p.size * (0.78 + progress * 1.15)));
        const fadeIn = Math.min(1, progress * 6.0);
        p.mat.opacity = (p.baseOpacity ?? 0.38) * fadeIn * life * life;
      } else {
        p.vy -= 9.5 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.sprite.position.set(p.x, Math.max(0.1, p.y), p.z);
        p.sprite.scale.setScalar(Math.max(0.04, p.size * (0.65 + progress * 0.72)));
        p.mat.opacity = life * life * (p.baseOpacity ?? 0.88);
      }

      if (p.age >= p.maxAge) {
        this.dioramaRoot.remove(p.sprite);
        if (this.particlePool.length < 180) {
          p.sprite.visible = false;
          p.mat.blending = THREE.NormalBlending;
          this.particlePool.push({ sprite: p.sprite, mat: p.mat });
        } else {
          p.mat.dispose();
        }
        this.particles.splice(i, 1);
      }
    }

    // Floating world labels
    for (let i = this.worldLabels.length - 1; i >= 0; i--) {
      const lbl = this.worldLabels[i];
      lbl.age += dt;
      lbl.y += dt * 1.15;
      if (lbl.age >= lbl.maxAge) this.worldLabels.splice(i, 1);
    }

    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) {
        this.waveClearToast = null;
        this.emitHud();
      }
    }

    // Finalize any topple-style structures that finished tipping over this frame
    if (toppleCollapsedIds.size > 0) {
      this.refreshCellsVisual(Array.from(toppleCollapsedIds));
      this.persistAutoSave();
      this.emitHud();
    }

    // Physical falling macro-sediment grains (heavy pebbles drop fast, shells align flat, organic bits float along foam line!)
    for (let i = this.sandClumps.length - 1; i >= 0; i--) {
      const sc = this.sandClumps[i];
      sc.age += dt;
      const gMul = sc.gravityMul ?? 1.0;
      sc.vy -= 12.5 * gMul * dt;
      sc.x += sc.vx * dt;
      sc.y += sc.vy * dt;
      sc.z += sc.vz * dt;
      if (!sc.alignsToSlope) {
        sc.rotX += sc.vRot * dt;
        sc.rotZ += sc.vRot * 0.6 * dt;
      } else {
        sc.rotY += sc.vRot * 0.4 * dt;
      }

      // Ground rest & slope alignment along eroded beach
      const gy = this.effectiveGroundY(sc.x, sc.z);
      const restY = gy + 0.022 * sc.scaleY;
      if (sc.y <= restY) {
        sc.y = restY;
        if (Math.abs(sc.vy) > 1.2 && !sc.alignsToSlope) {
          sc.vy = -sc.vy * 0.14;
          sc.vx *= 0.55;
          sc.vz *= 0.55;
          sc.vRot *= 0.45;
        } else {
          sc.vy = 0;
          sc.vx *= Math.exp(-7.5 * dt);
          sc.vz *= Math.exp(-7.5 * dt);
          sc.vRot *= Math.exp(-7.5 * dt);
          if (sc.alignsToSlope) {
            const hx = this.effectiveGroundY(sc.x + 0.15, sc.z) - this.effectiveGroundY(sc.x - 0.15, sc.z);
            const hz = this.effectiveGroundY(sc.x, sc.z + 0.15) - this.effectiveGroundY(sc.x, sc.z - 0.15);
            sc.rotX = THREE.MathUtils.lerp(sc.rotX, THREE.MathUtils.clamp(Math.atan2(hz, 0.3), -0.42, 0.42), Math.min(1, dt * 8));
            sc.rotZ = THREE.MathUtils.lerp(sc.rotZ, THREE.MathUtils.clamp(-Math.atan2(hx, 0.3), -0.42, 0.42), Math.min(1, dt * 8));
          }
        }
      }

      // Water buoyancy (organic seaweed/driftwood) & swash/backwash sorting
      const wy = this.waterHeightAt(sc.x, sc.z, this.elapsed);
      if (wy > gy + 0.03 && sc.y < wy + 0.05) {
        const flow = this.getWaterFlowAt(sc.x, sc.z);
        const drag = sc.swashDrag ?? 0.35;
        const wMul = sc.floats ? 0.55 : 0;
        sc.vx += (flow.fx * drag + this.windVecX * wMul) * dt;
        sc.vz += (flow.fz * drag + this.windVecZ * wMul + 0.25 * drag) * dt;
        if (sc.floats) {
          sc.y = THREE.MathUtils.lerp(sc.y, wy - 0.004, Math.min(1, dt * 9));
          sc.vy = 0;
          sc.vx *= Math.exp(-2.2 * dt);
          sc.vz *= Math.exp(-2.2 * dt);
        } else {
          const dampWater = Math.exp(-3.0 * dt);
          sc.vx *= dampWater;
          sc.vz *= dampWater;
          sc.age += dt * 0.45;
        }
      }

      if (!sc.isWet && !sc.sedimentKind && (sc.y < wy + 0.14 || sc.z > this.shorelineZAt(sc.x, this.elapsed) - 0.55)) {
        sc.isWet = true;
        sc.mesh.material = this.mats.sandWet;
      }

      // Keep grains inside diorama box
      sc.x = THREE.MathUtils.clamp(sc.x, -m.halfW + 0.45, m.halfW - 0.45);
      sc.z = THREE.MathUtils.clamp(sc.z, m.minZ + 0.5, m.maxZ - 0.45);

      // Sink & merge naturally back into the sand surface over final 2.5s
      const sinkDur = Math.min(2.6, sc.maxAge * 0.38);
      const sinkT = sc.age > sc.maxAge - sinkDur ? (sc.age - (sc.maxAge - sinkDur)) / sinkDur : 0;
      const sMult = Math.max(0.01, 1 - sinkT * 0.94);
      sc.mesh.position.set(sc.x, sc.y - sinkT * 0.06, sc.z);
      sc.mesh.rotation.set(sc.rotX, sc.rotY, sc.rotZ);
      sc.mesh.scale.set(sc.scaleX * sMult, sc.scaleY * sMult, sc.scaleZ * sMult);

      if (sc.age >= sc.maxAge) {
        this.dioramaRoot.remove(sc.mesh);
        this.sandClumps.splice(i, 1);
      }
    }

    // Persistent beach trash / debris ("sampah di pantai") with gravity, buoyancy, burial/unburial & wave/surut drag!
    for (let i = this.beachTrash.length - 1; i >= 0; i--) {
      const tr = this.beachTrash[i];
      const gy = this.effectiveGroundY(tr.x, tr.z);
      const wy = this.waterHeightAt(tr.x, tr.z, this.elapsed);
      const flow = this.getWaterFlowAt(tr.x, tr.z);
      const inWater = wy > gy + 0.04 && tr.y <= wy + 0.06;

      if (tr.burial > 0 && (wy > gy + 0.04 || flow.phase === 'backwash')) {
        tr.burial = Math.max(0, tr.burial - dt * (flow.phase === 'backwash' ? 0.34 : 0.14));
      }

      if (inWater && tr.buoyancy > 0.45 && tr.burial < 0.35) {
        // Float & ride swash/backwash waves!
        const targetY = wy - 0.015;
        tr.vy = (targetY - tr.y) * 9.0;
        tr.y += tr.vy * dt;
        const dScale = (0.55 + tr.buoyancy * 0.9) / Math.max(0.35, tr.mass);
        const windPush = tr.buoyancy * 0.65;
        tr.vx += (flow.fx * dScale + this.windVecX * windPush) * dt;
        tr.vz += (flow.fz * dScale + this.windVecZ * windPush) * dt;
        tr.vx *= Math.exp(-2.1 * dt);
        tr.vz *= Math.exp(-2.1 * dt);
        tr.vRotX += (flow.fz * 0.5 - tr.vRotX) * dt * 2.5;
        tr.vRotY += (flow.fx * 0.6 - tr.vRotY) * dt * 2.0;
        if (!tr.splashed) {
          tr.splashed = true;
          this.spawnWaterRipple(tr.x, tr.z, 1.15);
        }
      } else {
        tr.vy -= 13.0 * dt;
        tr.y += tr.vy * dt;
        const restY = gy + 0.04 * tr.scaleY - tr.burial * 0.14;
        if (tr.y <= restY) {
          tr.y = restY;
          if (Math.abs(tr.vy) > 1.2) {
            tr.vy = -tr.vy * 0.25;
            tr.vx *= 0.62;
            tr.vz *= 0.62;
            tr.vRotX *= 0.5;
            tr.vRotZ *= 0.5;
          } else {
            tr.vy = 0;
            tr.vx *= Math.exp(-5.5 * dt);
            tr.vz *= Math.exp(-5.5 * dt);
            tr.vRotX *= Math.exp(-5.5 * dt);
            tr.vRotY *= Math.exp(-5.5 * dt);
            tr.vRotZ *= Math.exp(-5.5 * dt);
          }
        }
        // Light unburied leaves/organic bits tumble gently across dry sand in breezy gusts!
        if (tr.burial < 0.25 && tr.buoyancy > 0.7 && tr.mass < 0.8 && this.windStrength > 0.42) {
          const dryWindPush = (this.windStrength - 0.35) * 0.9;
          tr.vx += this.windVecX * dryWindPush * dt;
          tr.vz += this.windVecZ * dryWindPush * dt;
          tr.vRotY += this.windVecX * 1.4 * dt;
        }
        // Wet shore backwash pulls even heavy debris seaward on big surut!
        if (tr.burial < 0.35 && (wy > gy - 0.04 || flow.phase === 'backwash' && wy > gy - 0.16)) {
          const dScale = (0.3 + tr.buoyancy * 0.7) / Math.max(0.45, tr.mass);
          tr.vx += flow.fx * dScale * dt;
          tr.vz += flow.fz * dScale * dt;
        }
      }

      tr.x = THREE.MathUtils.clamp(tr.x + tr.vx * dt, -m.halfW + 0.5, m.halfW - 0.5);
      tr.z = THREE.MathUtils.clamp(tr.z + tr.vz * dt, m.minZ + 0.5, m.maxZ - 0.5);
      tr.rotX += tr.vRotX * dt;
      tr.rotY += tr.vRotY * dt;
      tr.rotZ += tr.vRotZ * dt;
      tr.mesh.position.set(tr.x, tr.y, tr.z);
      tr.mesh.rotation.set(tr.rotX, tr.rotY, tr.rotZ);
      tr.mesh.visible = tr.burial < 0.96;
    }

    // Sync glowing sky-blue selection ring around the currently selected object
    const selSnap = this.getSelectedObjectSnapshot();
    if (selSnap) {
      if (!this.selectionRing) {
        const ringGeo = new THREE.RingGeometry(0.88, 1.06, 36);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthWrite: false,
        });
        this.selectionRing = new THREE.Mesh(ringGeo, ringMat);
        this.selectionRing.renderOrder = 6;
        this.dioramaRoot.add(this.selectionRing);
      }
      const rSurf = Math.max(this.effectiveGroundY(selSnap.x, selSnap.z), this.waterHeightAt(selSnap.x, selSnap.z, this.elapsed));
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      this.selectionRing.visible = true;
      this.selectionRing.position.set(selSnap.x, Math.max(rSurf + 0.07, selSnap.y + 0.06), selSnap.z);
      let baseRingScale = 1.05;
      let gizmoRadius = 1.25;
      if (selSnap.source === 'free') {
        baseRingScale = Math.max(0.85, selSnap.scale);
        gizmoRadius = Math.max(1.0, selSnap.scale * 1.15);
      } else if (selSnap.source === 'world') {
        const wObs = this.worldObstacles.find((o) => o.id === selSnap.id);
        baseRingScale = Math.max(0.85, (wObs?.radius ?? 1.2) * 0.92 * selSnap.scale);
        gizmoRadius = Math.max(1.1, (wObs?.radius ?? 1.2) * 0.95 * selSnap.scale);
      } else if (selSnap.source === 'node') {
        const nd = this.fineCastleStamps.get(selSnap.id);
        gizmoRadius = nd
          ? getNodeRadius(nd.stamp.recipe.kind, nd.stamp.recipe.scale, nd.stamp.recipe.lengthScale ?? 1)
          : 1.25;
        baseRingScale = Math.max(0.9, gizmoRadius * 1.04);
      }
      this.selectionRing.scale.setScalar(baseRingScale * pulse);
      this.selectionRing.position.set(
        selSnap.x + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.x : 0),
        Math.max(rSurf + 0.07, selSnap.y + 0.06) + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.y : 0),
        selSnap.z + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.z : 0),
      );
      if (!this.buildingGizmo) {
        this.buildingGizmo = new BuildingGizmo3D();
        this.dioramaRoot.add(this.buildingGizmo.root);
      }
      const showGizmo =
        !this.explorer.active &&
        this.activeVoxelTool === 'none' &&
        (this.selectedTool === 'inspect' || this.selectedTool === 'move');
      const gx = selSnap.x + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.x : 0);
      const gy = selSnap.y + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.y : 0);
      const gz = selSnap.z + (selSnap.source === 'node' ? this.gizmoDragPreviewOffset.z : 0);
      const gRot = ((selSnap.rotYDeg * Math.PI) / 180) + (selSnap.source === 'node' ? this.gizmoDragPreviewRotDelta : 0);
      this.buildingGizmo.setState({
        visible: showGizmo,
        x: gx,
        y: Math.max(gy, rSurf - 0.02),
        z: gz,
        rotY: gRot,
        radius: gizmoRadius,
        showExpand: selSnap.source === 'node' && !selSnap.isSmartWall,
        camera: this.camera,
      });
    } else {
      if (this.selectionRing) this.selectionRing.visible = false;
      if (this.buildingGizmo) {
        this.buildingGizmo.setState({ visible: false });
        if (!this.activeGizmoPart) this.buildingGizmo.showLinkPreview(null);
      }
    }

    // Expanding surface water ripples (strictly hidden over dry land / exposed seabed!)
    for (let i = this.waterRipples.length - 1; i >= 0; i--) {
      const wr = this.waterRipples[i];
      wr.age += dt;
      const t = Math.min(1, wr.age / wr.maxAge);
      const rwy = this.waterHeightAt(wr.x, wr.z, this.elapsed);
      const rgy = this.effectiveGroundY(wr.x, wr.z);
      const overWater = rwy > rgy + 0.05;
      wr.mesh.visible = overWater;
      if (overWater) {
        wr.mesh.position.y = rwy + 0.04;
        wr.mesh.scale.setScalar(0.6 + t * wr.maxScale);
        wr.mat.opacity = (1 - t) * 0.48;
      }
      if (wr.age >= wr.maxAge) {
        this.dioramaRoot.remove(wr.mesh);
        this.rippleMatPool.push(wr.mat);
        this.waterRipples.splice(i, 1);
      }
    }
  }

  private updateWavesAndCombat(dt: number): void {
    // Freeze wave surges, erosion & combat cleanly while paused!
    if (this.phase === 'paused') return;
    const m = this.metrics;

    // Move deformable multi-column waves with real obstacle blocking, energy spill & erosion collapse!
    const solidObstacles = SandcastleEngine.SOLID_WAVE_OBSTACLES;
    const collapsedToRefresh = new Set<string>();
    const keepObsCached = this.waves.length > 0 ? this.worldObstacles.find((o) => o.kind === 'keep') : undefined;
    const kxCached = keepObsCached ? keepObsCached.x : m.keepX;
    const kzCached = keepObsCached ? keepObsCached.z : m.keepZ;
    const hasFluidGrid = !!this.fluidGrid;

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.birthAge += dt;
      // Dramatic breaking-crest sea-spray mist & foam plumes scaled by wave power and tsunami state!
      w.mistAccum += dt * w.sprayScale;
      const mistInterval = w.isTsunami
        ? 0.075
        : w.powerKey === 'storm'
          ? 0.11
          : w.powerKey === 'strong'
            ? 0.17
            : w.powerKey === 'normal'
              ? 0.29
              : 0.56;
      if (w.birthAge > 0.2 && w.mistAccum >= mistInterval) {
        w.mistAccum = 0;
        const burstCount = w.isTsunami ? 3 : w.powerKey === 'storm' ? 2 : 1;
        for (let bi = 0; bi < burstCount; bi++) {
          const mc = Math.floor(Math.random() * w.cols);
          if (!w.colDone[mc] && w.colBackwash[mc] < 0.25 && w.colEnergy[mc] > 0.22) {
            const mx = w.colX[mc];
            const arcOffset = Math.sin(mx * 0.24 + w.id * 1.7) * (w.isTsunami ? 0.65 : 0.42);
            const mz = w.colZ[mc] + arcOffset + 0.28;
            const my =
              Math.max(this.effectiveGroundY(mx, mz), this.calmWaterHeightAt(mx, mz, this.elapsed)) +
              (w.isTsunami ? 1.15 : 0.58) * w.scaleH;
            this.spawnSplashPlume(mx, my, mz, Math.min(1.85, (w.isTsunami ? 0.95 : 0.52) * w.sprayScale));
          }
        }
      }
      const cols = w.cols;
      let activeCols = 0;
      let boatPushZ = 0;
      let boatPushX = 0;
      let boatRollSum = 0;
      let boatPitchSum = 0;
      let boatHitCols = 0;

      for (let c = 0; c < cols; c++) {
        if (w.colDone[c]) continue;
        const x = w.colX[c];
        // Smooth natural backwash (Surut) retreat curve: accelerates off the beach, then eases gently seaward!
        if (w.colBackwash[c] > 0) {
          w.colBackwash[c] += dt * 0.52;
          const bwEase = Math.sin(Math.min(1, w.colBackwash[c]) * Math.PI);
          w.colZ[c] += dt * (0.48 + bwEase * 1.38);
          w.colBlocked[c] = Math.max(0, w.colBlocked[c] - dt * 2.4);
          if (w.colBackwash[c] >= 1.0 || w.colZ[c] > m.maxZ - 0.15) {
            w.colDone[c] = 1;
          } else {
            activeCols++;
          }
          continue;
        }
        const energy = w.colEnergy[c];
        if (energy <= 0.06 || w.colZ[c] <= m.keepZ + 0.45) {
          w.colBackwash[c] = 0.01;
          activeCols++;
          continue;
        }
        activeCols++;

        // Momentum-based wave advance: strong/storm/tsunami surges keep charging fast over low sand instead of going slow-motion!
        const curGy = this.effectiveGroundY(x, w.colZ[c]);
        const curCalmY = this.calmWaterHeightAt(x, w.colZ[c], this.elapsed);
        const elevAboveSea = Math.max(0, curGy - curCalmY);
        const aheadGy = this.effectiveGroundY(x, w.colZ[c] - 0.48);
        const slopeUp = Math.max(0, (aheadGy - curGy) / 0.48);
        const momFactor = Math.max(0.55, w.power * (w.isTsunami ? 1.85 : 1.1));
        const sandDragMul = Math.max(
          0.18,
          1.0 / (1.0 + (elevAboveSea * 2.15 + slopeUp * 1.45) / momFactor),
        );
        const nextZ = w.colZ[c] - w.colSpeed[c] * sandDragMul * (0.46 + Math.min(0.95, energy * 0.72)) * dt;
        let blockingCell: GridCellState | null = null;
        let blockingWorldObs: WorldObstacle | null = null;
        let bestBlockZ = -Infinity;

        // 1. Collide against user-placed blocks at their live dragged position (including collapsed mounds!)
        for (const cell of this.grid) {
          if (cell.kind === 'empty') continue;
          const cx = cell.x + cell.permPushX;
          const cz = cell.z + cell.permPushZ;
          if (Math.abs(x - cx) > m.cellSize * 0.62) continue;

          if (cell.collapsed) {
            if (nextZ <= cz + 0.64 && w.colZ[c] >= cz - 0.64) {
              w.colEnergy[c] = Math.max(0.06, w.colEnergy[c] - dt * 0.22);
              if (!w.colHitIds[c].has(cell.id)) {
                w.colHitIds[c].add(cell.id);
                cell.wetness = 1.0;
                cell.waterStain = 1.0;
                // Big/strong waves slide & gradually DISSOLVE collapsed sand mounds until completely gone!
                const slide = 0.22 * w.power;
                cell.permPushZ = THREE.MathUtils.clamp(cz - slide, m.minZ + 0.65, m.maxZ - 0.65) - cell.z;
                cell.permPushX = THREE.MathUtils.clamp(cx + cell.collapseDirX * slide * 0.45, -m.halfW + 0.65, m.halfW - 0.65) - cell.x;
                cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.14 * w.power;
                this.paintWetnessCircle(cx, cz, 1.1 + w.power * 0.35, Math.min(1.0, 0.58 + w.power * 0.22));
                this.erodeSandCircle(cx, cz + 0.3, 1.0 + w.power * 0.28, 0.04 * w.erosionScale);
                this.spawnBurst(cx, this.effectiveGroundY(cx, cz) + 0.28, cz + 0.15, 0xe8faff, Math.max(2, Math.round(3 * w.sprayScale)));
                if (w.puddleScale > 0.9 || Math.random() < 0.35 * w.puddleScale) {
                  this.spawnPuddle(cx, cz + 0.2, 0.86 * w.puddleScale);
                }
                const matC = getAssetMaterialClass(cell.kind);
                const dissolveStep = (matC === 'sand' ? 0.32 : 0.45) * w.damageScale;
                cell.dissolve = (cell.dissolve ?? 0) + dissolveStep;
                if (cell.dissolve >= 1.0) {
                  const prevNeighbors = this.getNeighborIds(cell);
                  cell.kind = 'empty';
                  cell.collapsed = false;
                  cell.dissolve = 0;
                  cell.erosion = 0;
                  cell.hp = 0;
                  cell.maxHp = 0;
                  this.spawnSandClumps(cx, this.effectiveGroundY(cx, cz) + 0.18, cz, 5, 2.2);
                  collapsedToRefresh.add(cell.id);
                  prevNeighbors.forEach((nid) => collapsedToRefresh.add(nid));
                  this.supportCheckDirty = true;
                }
              }
            }
            continue;
          }

          if (!solidObstacles.has(cell.kind)) {
            if (nextZ <= cz + 0.58 && w.colZ[c] >= cz - 0.58) {
              const spec = BUILD_CATALOG[cell.kind as BuildableKind];
              w.colEnergy[c] = Math.max(0.08, w.colEnergy[c] - dt * spec.waveDamping * 2.4);
              if (!w.colHitIds[c].has(cell.id)) {
                w.colHitIds[c].add(cell.id);
                const shA = this.fluidGrid ? Math.max(0.24, 1 - this.fluidGrid.sampleInto(cx, cz, _fluidSample).shadow * 0.78) : 1;
                this.applyWaveHitToCell(cell, w, false, collapsedToRefresh, w.colEnergy[c] * shA);
              }
            }
            continue;
          }

          const faceZ = cz + 0.96;
          if (nextZ <= faceZ && w.colZ[c] >= cz - 0.4 && faceZ > bestBlockZ) {
            bestBlockZ = faceZ;
            blockingCell = cell;
            blockingWorldObs = null;
          }
        }

        // 2. Collide against ALL default world assets (main keep, boulders, lighthouse, palms, shrubs!)
        for (const obs of this.worldObstacles) {
          const hitX =
            obs.kind === 'keep'
              ? Math.abs(x - obs.x) <= (obs.halfW ?? obs.radius) + 0.25
              : Math.abs(x - obs.x) <= obs.radius + 0.16;
          if (!hitX) continue;
          const depthZ = obs.kind === 'keep' ? (obs.halfD ?? obs.radius) : obs.radius;
          const faceZ = obs.z + depthZ * 0.96 + 0.22;

          if (!obs.solid) {
            if (nextZ <= obs.z + depthZ + 0.45 && w.colZ[c] >= obs.z - depthZ - 0.35) {
              w.colEnergy[c] = Math.max(0.08, w.colEnergy[c] - dt * 0.3);
              if (!w.colHitIds[c].has(obs.id)) {
                w.colHitIds[c].add(obs.id);
                this.applyWaveHitToWorldObstacle(obs, w, x, faceZ);
              }
            }
            continue;
          }

          if (nextZ <= faceZ && w.colZ[c] >= obs.z - depthZ * 0.45 && faceZ > bestBlockZ) {
            bestBlockZ = faceZ;
            blockingCell = null;
            blockingWorldObs = obs;
          }
        }

        // 3. Accumulate normalized sailboat impulse across overlapping wave columns
        if (
          this.sailboat &&
          Math.abs(x - this.boatX) < 1.45 &&
          Math.abs(w.colZ[c] - this.boatZ) < 1.35
        ) {
          const impulse = 4.2 * w.power * Math.min(1.5, w.colEnergy[c]);
          boatPushZ -= impulse * dt * 3.8;
          boatPushX += Math.sign(this.boatX - x || 1) * impulse * dt * 1.3;
          boatRollSum += (this.boatX >= x ? -1 : 1) * 1.4 * w.power * dt * 5.2;
          boatPitchSum += 1.25 * w.power * dt * 5.2;
          boatHitCols++;
        }

        if (blockingCell) {
          const spec = BUILD_CATALOG[blockingCell.kind as BuildableKind];
          w.colZ[c] = Math.max(w.colZ[c], bestBlockZ);
          w.colBlocked[c] = Math.min(1, w.colBlocked[c] + dt * 6.5);

          if (!w.colHitIds[c].has(blockingCell.id)) {
            w.colHitIds[c].add(blockingCell.id);
            this.applyWaveHitToCell(blockingCell, w, true, collapsedToRefresh, w.colEnergy[c]);
          }

          const spill = Math.min(0.32, w.colEnergy[c] * 0.55) * dt * 1.4;
          if (c > 0 && !w.colDone[c - 1]) {
            w.colEnergy[c - 1] = Math.min(1.75, w.colEnergy[c - 1] + spill);
          }
          if (c < cols - 1 && !w.colDone[c + 1]) {
            w.colEnergy[c + 1] = Math.min(1.75, w.colEnergy[c + 1] + spill);
          }

          const drainRate = spec.waveDamping * 1.65 + (blockingCell.kind === 'breakwater' ? 0.85 : 0.48);
          w.colEnergy[c] -= dt * drainRate;

          this.erodeSandCircle(x, bestBlockZ + 0.35, 0.95 + w.power * 0.36, dt * 0.088 * w.erosionScale);

          if (Math.random() < dt * (2.2 * w.sprayScale)) {
            this.spawnSplashPlume(
              x + (Math.random() - 0.5) * 0.9,
              this.effectiveGroundY(x, bestBlockZ) + 0.48,
              bestBlockZ + 0.08,
              Math.min(1.65, 0.68 * w.sprayScale),
            );
          }
          if (Math.random() < dt * 1.4) {
            this.spawnWaterRipple(x, bestBlockZ + 0.25, 1.9 + w.power * 0.7);
          }
        } else if (blockingWorldObs) {
          w.colZ[c] = Math.max(w.colZ[c], bestBlockZ);
          w.colBlocked[c] = Math.min(1, w.colBlocked[c] + dt * 6.8);

          if (!w.colHitIds[c].has(blockingWorldObs.id)) {
            w.colHitIds[c].add(blockingWorldObs.id);
            this.applyWaveHitToWorldObstacle(blockingWorldObs, w, x, bestBlockZ);
          }

          const spill = Math.min(0.36, w.colEnergy[c] * 0.62) * dt * 1.5;
          if (c > 0 && !w.colDone[c - 1]) {
            w.colEnergy[c - 1] = Math.min(1.95, w.colEnergy[c - 1] + spill);
          }
          if (c < cols - 1 && !w.colDone[c + 1]) {
            w.colEnergy[c + 1] = Math.min(1.95, w.colEnergy[c + 1] + spill);
          }

          const drainRate = blockingWorldObs.kind === 'rock' || blockingWorldObs.kind === 'lighthouse' ? 1.55 : 1.1;
          w.colEnergy[c] -= dt * drainRate;

          this.erodeSandCircle(x, bestBlockZ + 0.32, 1.0 + w.power * 0.4, dt * 0.082 * w.erosionScale);

          if (Math.random() < dt * (2.5 * w.sprayScale)) {
            this.spawnSplashPlume(
              x + (Math.random() - 0.5) * 1.0,
              this.effectiveGroundY(x, bestBlockZ) + 0.56,
              bestBlockZ + 0.08,
              Math.min(1.75, 0.74 * w.sprayScale),
            );
          }
          if (Math.random() < dt * 1.5) {
            this.spawnWaterRipple(x, bestBlockZ + 0.25, 2.0 + w.power * 0.72);
          }
        } else {
          w.colZ[c] = nextZ;
          w.colBlocked[c] = Math.max(0, w.colBlocked[c] - dt * 3.8);
          // Momentum-scaled friction: gentle waves stop fast on wet sand; strong/storm/tsunami surges penetrate decisively!
          const momRes = Math.max(0.55, w.power * (w.isTsunami ? 2.2 : 1.25));
          const sandFriction =
            elevAboveSea <= 0.02
              ? 0.05
              : (0.24 + elevAboveSea * 2.45 + slopeUp * 1.4) / momRes;
          w.colEnergy[c] -= dt * sandFriction;
          // Emit breaking foam mist & run shoreline sand erosion/wetness ONLY in fallback mode;
          // when FluidGrid2D is active, fluidSplashTimer & fluidImpactTimer already own them at true water fronts!
          const fLocal = this.fluidGrid ? this.fluidGrid.sampleInto(x, w.colZ[c], _fluidSample) : null;
          if (
            !hasFluidGrid &&
            elevAboveSea > 0.05 &&
            elevAboveSea < 0.68 &&
            Math.random() < dt * 1.6 * w.sprayScale * Math.min(1.2, w.colEnergy[c])
          ) {
            this.spawnSplashPlume(x + (Math.random() - 0.5) * 0.55, Math.max(curGy, curCalmY) + 0.14, w.colZ[c] + 0.12, Math.min(0.95, 0.42 * w.sprayScale));
          }
          if (w.colEnergy[c] <= 0.06 && elevAboveSea > 0.04) {
            w.colBackwash[c] = 0.01;
            if ((!fLocal || fLocal.depth > 0.02) && Math.random() < 0.45 * w.puddleScale) {
              this.spawnPuddle(x, w.colZ[c] + 0.18, 0.78 * w.puddleScale);
            }
          }
        }

        if (!hasFluidGrid) {
          this.paintWetnessCircle(x, w.colZ[c] + 0.35, 0.92 + w.power * 0.32, Math.min(0.65, 0.24 + w.power * 0.16));
          if (w.colZ[c] < m.shoreZ + 1.8 && w.colZ[c] > m.keepZ + 0.6) {
            this.erodeSandCircle(
              x,
              w.colZ[c] + 0.15,
              1.15 + w.power * 0.4,
              dt * 0.068 * w.erosionScale * Math.min(1.45, energy),
            );
          }
        }

        // Bend nearby ambient shoreline grass tufts physically as waves wash over them!
        for (const gd of this.grassData) {
          if (Math.abs(gd.x - x) < 0.85 && Math.abs(gd.z - w.colZ[c]) < 0.85) {
            gd.bendVel += (w.isBig ? 6.5 : 4.2) * dt * 8;
          }
        }

        // Bend underwater kelp/seaweed with passing wave surge!
        for (const sw of this.seaweedData) {
          if (Math.abs(sw.x - x) < 1.15 && Math.abs(sw.z - w.colZ[c]) < 1.15) {
            sw.bendVel += (w.isBig ? 7.2 : 4.4) * dt * 6.5;
          }
        }

        // Push, wet, wear & wash away loose shoreline props (attenuated behind solid rocks/breakwaters!)
        for (let lpi = this.looseProps.length - 1; lpi >= 0; lpi--) {
          const lp = this.looseProps[lpi];
          if (Math.abs(lp.x - x) < 0.95 && Math.abs(w.colZ[c] - lp.z) < 1.05) {
            const shLp = this.fluidGrid ? Math.max(0.22, 1 - this.fluidGrid.sampleInto(lp.x, lp.z, _fluidSample).shadow * 0.78) : 1;
            const invMass = 1 / lp.mass;
            const impulse = 3.9 * w.power * Math.min(1.5, w.colEnergy[c]) * invMass * shLp;
            lp.vz -= impulse * dt * 11;
            lp.vx += Math.sin(lp.x * 1.9 + w.id) * 1.9 * invMass * dt * 8 * w.power * shLp;
            lp.vRot += Math.sin(lp.z * 2.2 + lp.x) * 4.2 * invMass * dt * 10 * w.power * shLp;
            if (shLp > 0.45) lp.wetness = Math.max(lp.wetness, 1.0);
            lp.erosion = Math.min(1.0, lp.erosion + dt * lp.erodeRate * w.damageScale * 1.4 * shLp);
            if (lp.erosion >= 1.0) {
              this.worldRoot.remove(lp.mesh);
              this.looseProps.splice(lpi, 1);
            }
          }
        }

        // Push, tumble, wet & dissolve resting sand clumps swept by the wave column!
        for (const sc of this.sandClumps) {
          if (Math.abs(sc.x - x) < 1.05 && Math.abs(sc.z - w.colZ[c]) < 1.0) {
            const shSc = this.fluidGrid ? Math.max(0.22, 1 - this.fluidGrid.sampleInto(sc.x, sc.z, _fluidSample).shadow * 0.78) : 1;
            const push = 2.8 * w.power * Math.min(1.4, w.colEnergy[c]) * shSc;
            sc.vz -= push * dt * 5.2;
            sc.vx += Math.sin(sc.z * 3.1 + w.id) * 1.4 * dt * 4.0 * w.power * shSc;
            sc.vy = Math.max(sc.vy, 1.0 * w.power * dt * 12 * shSc);
            sc.vRot += (Math.random() - 0.5) * 9.0 * dt * w.power * shSc;
            if (!sc.isWet && shSc > 0.42) {
              sc.isWet = true;
              sc.mesh.material = this.mats.sandWet;
            }
            sc.age += dt * (1.2 + w.erosionScale * 0.9 * shSc);
          }
        }

        // Gently push, float & tilt collectibles caught in a wave surge!
        for (const item of this.collectibles) {
          if (Math.abs(item.x - x) < 1.05 && Math.abs(item.z - w.colZ[c]) < 1.1) {
            const shIt = this.fluidGrid ? Math.max(0.25, 1 - this.fluidGrid.sampleInto(item.x, item.z, _fluidSample).shadow * 0.75) : 1;
            const push = 1.65 * w.power * Math.min(1.4, w.colEnergy[c]) * shIt;
            item.vz -= push * dt * 4.5;
            item.vx += Math.sin(item.x * 2.1 + w.id) * 0.9 * dt * 3.5 * shIt;
            item.wetTilt = THREE.MathUtils.clamp(item.wetTilt - 0.4 * w.power * dt * 5 * shIt, -0.5, 0.5);
          }
        }

        // Push crabs seaward, soak their shells & wobble them (reduced in sheltered wave shadow!)
        for (const crab of this.crabs) {
          if (Math.abs(crab.x - x) < 1.15 && Math.abs(crab.z - w.colZ[c]) < 1.1) {
            const shCr = this.fluidGrid ? Math.max(0.24, 1 - this.fluidGrid.sampleInto(crab.x, crab.z, _fluidSample).shadow * 0.76) : 1;
            const kMult = crab.kind === 'king' ? 0.4 : crab.kind === 'claw' ? 0.72 : 1.0;
            const push = 3.1 * w.power * Math.min(1.45, w.colEnergy[c]) * kMult * shCr;
            crab.pushVz += push * dt * 8.5;
            crab.pushVx += Math.sign(crab.x - x || 1) * push * dt * 2.1;
            if (shCr > 0.42) crab.wetness = 1.0;
            crab.tiltVel += 3.5 * w.power * kMult * dt * 6 * shCr;
          }
        }

        // Keep impact only if an unblocked column actually reaches the main keep!
        const kx = kxCached;
        const kz = kzCached;
        if (!w.hitKeep && w.colZ[c] <= kz + 2.52 && Math.abs(x - kx) <= 3.85 && w.colEnergy[c] > 0.16) {
          const shKeep = this.fluidGrid ? Math.max(0.25, 1 - this.fluidGrid.sampleInto(x, kz + 2.2, _fluidSample).shadow * 0.75) : 1;
          w.hitKeep = true;
          this.paintWetnessCircle(kx, kz + 1.8, 3.4 + w.power * 0.65, 0.96 * shKeep);
          this.spawnPuddle(kx + (Math.random() - 0.5) * 2.4, kz + 1.9, 1.0 * w.puddleScale * shKeep);
          if (this.mode === 'defense') {
            const dmgToKeep = Math.max(
              2,
              Math.round((14 + this.wave * 5) * w.damageScale * Math.min(1.4, w.colEnergy[c]) * shKeep),
            );
            this.keepHp = Math.max(0, this.keepHp - dmgToKeep);
            this.addWorldLabel(`-${dmgToKeep} HP`, kx + (x - kx) * 0.4, 4.8, kz + 1.5, '#fca5a5');
          }
          this.spawnSplashPlume(kx + (x - kx) * 0.4, 2.0, kz + 2.0, Math.min(1.9, 1.05 * w.sprayScale));
        }
      }

      // Lateral neighbor smoothing pass using reusable scratch arrays (zero per-frame Float32Array allocations!)
      if (cols >= 3) {
        if (this.waveZSnap.length < cols) {
          this.waveZSnap = new Float32Array(cols);
          this.waveESnap = new Float32Array(cols);
          this.waveBSnap = new Float32Array(cols);
        }
        const zSnap = this.waveZSnap;
        const eSnap = this.waveESnap;
        const bSnap = this.waveBSnap;
        zSnap.set(w.colZ.subarray(0, cols));
        eSnap.set(w.colEnergy.subarray(0, cols));
        bSnap.set(w.colBlocked.subarray(0, cols));
        const wrapMix = Math.min(0.32, dt * 7.5);
        for (let c = 1; c < cols - 1; c++) {
          if (w.colDone[c] || w.colBackwash[c] > 0) continue;
          const nZ = (zSnap[c - 1] + zSnap[c + 1]) * 0.5;
          const nE = (eSnap[c - 1] + eSnap[c + 1]) * 0.5;
          const nB = (bSnap[c - 1] + bSnap[c + 1]) * 0.5;
          const zFactor = bSnap[c] > 0.2 ? wrapMix * 0.18 : wrapMix;
          w.colZ[c] = THREE.MathUtils.lerp(zSnap[c], nZ, zFactor);
          w.colEnergy[c] = THREE.MathUtils.lerp(eSnap[c], nE, wrapMix * 0.75);
          w.colBlocked[c] = THREE.MathUtils.lerp(bSnap[c], nB, wrapMix * 0.55);
        }
      }

      // Apply normalized sailboat wave push once per wave (consistent across Mini/Custom sizes!)
      if (boatHitCols > 0) {
        const inv = 1 / boatHitCols;
        this.boatVz += boatPushZ * inv;
        this.boatVx += boatPushX * inv;
        this.boatRollVel += boatRollSum * inv;
        this.boatPitchVel += boatPitchSum * inv;
        this.boatWetness = 1.0;
        if (!w.hitBoat) {
          w.hitBoat = true;
          this.spawnSplashPlume(
            this.boatX,
            this.waterHeightAt(this.boatX, this.boatZ, this.elapsed) + 0.35,
            this.boatZ,
            w.isBig ? 1.35 : 0.9,
          );
          this.spawnWaterRipple(this.boatX, this.boatZ, w.isBig ? 3.2 : 2.3);
        }
      }

      if (activeCols === 0) {
        this.disposeWave(w);
        this.waves.splice(i, 1);
        this.emitHud();
      }
    }

    if (collapsedToRefresh.size > 0) {
      this.refreshCellsVisual(Array.from(collapsedToRefresh));
      this.persistAutoSave();
      this.emitHud();
    }

    if (this.mode === 'sandbox') {
      if (this.phase === 'prep') {
        this.collectibleTimer -= dt;
        if (this.collectibleTimer <= 0) {
          this.spawnCollectible('bottle');
          this.collectibleTimer = 22;
        }
      }
      return;
    }

    if (this.phase === 'prep' || this.phase === 'wave') {
      this.collectibleTimer -= dt;
      if (this.collectibleTimer <= 0) {
        this.spawnCollectible();
        const speedFactor = Math.max(0.55, 1 - (this.tools.bell - 1) * 0.08);
        this.collectibleTimer = (this.phase === 'wave' ? 6.5 : 8.5) * speedFactor;
      }
    }

    if (this.phase !== 'wave') return;

    if (this.crabsToSpawn.length > 0) {
      this.crabSpawnTimer -= dt;
      if (this.crabSpawnTimer <= 0) {
        this.spawnCrab(this.crabsToSpawn.shift()!);
        this.crabSpawnTimer = Math.max(0.68, 1.55 - this.wave * 0.08);
      }
    }

    if (this.waveSurgesToSpawn > 0) {
      this.waveSurgeTimer -= dt;
      if (this.waveSurgeTimer <= 0) {
        this.spawnWaveSurge();
        this.waveSurgesToSpawn -= 1;
        this.waveSurgeTimer = Math.max(4.6, 7.2 - this.wave * 0.25);
      }
    }

    for (let i = this.crabs.length - 1; i >= 0; i--) {
      const crab = this.crabs[i];
      crab.wobblePhase += dt * (crab.speed * 5.2);
      crab.visual.legs.forEach((leg, idx) => {
        leg.rotation.x = Math.sin(crab.wobblePhase + idx * 1.4) * 0.32;
      });
      crab.visual.claws.forEach((claw, idx) => {
        claw.rotation.x = Math.sin(crab.wobblePhase * 0.8 + idx * Math.PI) * 0.16;
      });
      const baseScale = crab.kind === 'king' ? 1.52 : crab.kind === 'claw' ? 1.15 : 0.85;
      crab.visual.group.scale.setScalar(crab.hitFlash > 0 ? baseScale * 1.12 : baseScale);
      if (crab.hitFlash > 0) crab.hitFlash -= dt;

      // Wave pushback damping, shell wetness darkening & wobble spring
      const crabDamp = Math.exp(-4.5 * dt);
      crab.pushVx *= crabDamp;
      crab.pushVz *= crabDamp;
      crab.x = THREE.MathUtils.clamp(crab.x + crab.pushVx * dt, -m.halfW + 0.85, m.halfW - 0.85);
      crab.z = THREE.MathUtils.clamp(crab.z + crab.pushVz * dt, m.keepZ + 2.2, m.maxZ - 0.65);

      const crabShoreZ = this.shorelineZAt(crab.x, this.elapsed);
      if (crab.z > crabShoreZ - 0.35) {
        crab.wetness = Math.max(crab.wetness, 0.72);
      }
      crab.wetness = Math.max(0, crab.wetness - dt * 0.045);
      _color.setHex(crab.visual.baseHex).lerp(_color2.setHex(crab.visual.wetHex), crab.wetness * 0.88);
      crab.visual.shellMat.color.copy(_color);
      crab.visual.shellMat.roughness = THREE.MathUtils.lerp(crab.visual.baseRoughness, 0.72, crab.wetness);

      crab.tiltVel = (crab.tiltVel - crab.tiltAngle * 14.0 * dt) * Math.exp(-dt * 4.2);
      crab.tiltAngle += crab.tiltVel * dt;
      crab.visual.group.rotation.x = crab.tiltAngle;

      let blocker: GridCellState | null = null;
      for (const cell of this.grid) {
        if (cell.kind === 'empty' || cell.collapsed) continue;
        if (Math.hypot(cell.x - crab.x, cell.z - crab.z) < 1.32) {
          blocker = cell;
          break;
        }
      }

      if (blocker) {
        crab.attackCooldown -= dt;
        if (crab.attackCooldown <= 0) {
          this.damageCell(blocker, crab.damage);
          this.spawnBurst(blocker.x, this.effectiveGroundY(blocker.x, blocker.z) + 0.5, blocker.z, 0xe3dcd0, 4);
          crab.attackCooldown = 0.95;
        }
      } else if (crab.z <= m.keepZ + 2.45) {
        crab.attackCooldown -= dt;
        if (crab.attackCooldown <= 0) {
          this.keepHp = Math.max(0, this.keepHp - crab.damage);
          this.addWorldLabel(`-${crab.damage} HP`, crab.x, 2.4, crab.z, '#f87171');
          crab.attackCooldown = 1.0;
        }
      } else {
        const dx = crab.targetX - crab.x;
        const nextCx = crab.x + Math.sign(dx) * Math.min(Math.abs(dx), dt * crab.speed * 0.42);
        const nextCz = crab.z - crab.speed * dt;
        const crabCol = this.resolveCircleWorldCollisions(nextCx, nextCz, crab.kind === 'king' ? 0.48 : 0.28, {
          ignoreNpcs: true,
        });
        crab.x = THREE.MathUtils.clamp(crabCol.x, -m.halfW + 0.85, m.halfW - 0.85);
        crab.z = THREE.MathUtils.clamp(crabCol.z, m.keepZ + 2.2, m.maxZ - 0.65);
        // Subtle damp footprint impression left behind as crabs scuttle across shore sand
        if (Math.random() < dt * 6.0 && crab.z > m.shoreZ - 3.6) {
          this.paintWetnessCircle(crab.x, crab.z, 0.28, 0.14);
        }
      }
      crab.visual.group.position.set(crab.x, this.effectiveGroundY(crab.x, crab.z), crab.z);
    }

    // Turret auto-fire
    this.placedMap.forEach((rec) => {
      const cell = this.grid.find((c) => c.id === rec.cellId);
      if (!cell || cell.kind !== 'turret' || cell.collapsed || !rec.visual.turretHead) return;
      rec.fireCooldown -= dt;
      if (this.crabs.length === 0) return;
      let nearest: CrabEntity | null = null;
      let bestDist = 11.5;
      for (const crab of this.crabs) {
        const d = Math.hypot(crab.x - cell.x, crab.z - cell.z);
        if (d < bestDist) {
          bestDist = d;
          nearest = crab;
        }
      }
      if (!nearest) return;
      rec.visual.turretHead.rotation.y = Math.atan2(nearest.x - cell.x, nearest.z - cell.z);
      if (rec.fireCooldown <= 0) {
        rec.fireCooldown = 1.15;
        const py = this.effectiveGroundY(cell.x, cell.z) + 1.48;
        const mesh = new THREE.Mesh(this.projGeo, this.projMat);
        mesh.position.set(cell.x, py, cell.z);
        this.dioramaRoot.add(mesh);
        this.projectiles.push({
          x: cell.x,
          y: py,
          z: cell.z,
          targetCrabId: nearest.id,
          speed: 14,
          damage: 20 + (this.tools.shovel - 1) * 6,
          mesh,
        });
        this.audio.playTurretShot();
      }
    });

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      const target = this.crabs.find((c) => c.id === pr.targetCrabId);
      if (!target) {
        this.dioramaRoot.remove(pr.mesh);
        this.projectiles.splice(i, 1);
        continue;
      }
      _v3.set(target.x, this.effectiveGroundY(target.x, target.z) + 0.45, target.z);
      _v3b.set(pr.x, pr.y, pr.z);
      if (_v3b.distanceTo(_v3) < 0.65) {
        this.damageCrab(target, pr.damage, false);
        this.dioramaRoot.remove(pr.mesh);
        this.projectiles.splice(i, 1);
      } else {
        _v3.sub(_v3b).normalize().multiplyScalar(pr.speed * dt);
        pr.x += _v3.x;
        pr.y += _v3.y;
        pr.z += _v3.z;
        pr.mesh.position.set(pr.x, pr.y, pr.z);
      }
    }

    if (this.keepHp <= 0) {
      this.keepHp = 0;
      this.phase = 'gameover';
      this.audio.playGameOver();
      this.persistAutoSave();
      this.emitHud();
      return;
    }

    if (
      this.crabsToSpawn.length === 0 &&
      this.crabs.length === 0 &&
      this.waveSurgesToSpawn === 0 &&
      this.waves.length === 0
    ) {
      const baseReward = 45 + this.wave * 18;
      const decorBonus = this.getDecorBonusTotal();
      const totalReward = baseReward + decorBonus;
      this.coins += totalReward;
      this.bestWave = Math.max(this.bestWave, this.wave);
      this.showToast(
        `Gelombang ${this.wave} selesai · +${totalReward} koin${decorBonus > 0 ? ` (bonus hias +${decorBonus})` : ''}`,
      );
      this.wave += 1;
      this.phase = 'prep';
      this.audio.playWaveClear();
      this.spawnCollectible('pearl');
      this.persistAutoSave();
      this.emitHud();
    }
  }

  private projectFloatingCallouts(): FloatingCallout[] {
    return [];
  }

  private applyWaveHitToCell(
    cell: GridCellState,
    w: WaveSurgeEntity,
    isSolidBlock: boolean,
    collapsedToRefresh: Set<string>,
    energyFactor = 1.0,
  ): void {
    if (cell.kind === 'empty' || cell.collapsed || cell.fallProgress > 0 || w.hitCellIds.has(cell.id))
      return;
    w.hitCellIds.add(cell.id);

    const eScale = THREE.MathUtils.clamp(energyFactor, 0.28, 1.65);
    const pwr = w.power;
    const hitHeight = Math.min(0.98, (isSolidBlock ? 0.56 : 0.46) + pwr * 0.28);
    const matClass = getAssetMaterialClass(cell.kind);
    const style = cell.collapseStyle;
    cell.wetness = 1.0;
    cell.wetHeight = Math.min(0.98, Math.max(cell.wetHeight, hitHeight));
    cell.waterStain = Math.min(1.0, Math.max(cell.waterStain, Math.min(1.0, 0.65 + pwr * 0.28)));
    cell.hitShake = Math.min(1.4, 0.55 + pwr * 0.5);
    this.paintWetnessCircle(cell.x, cell.z, 1.7 + pwr * 0.55, Math.min(1.0, 0.72 + pwr * 0.22));

    const rec = this.placedMap.get(cell.id);
    if (rec && (matClass === 'sand' || matClass === 'stone' || matClass === 'coral')) {
      rec.snowWash = Math.min(1.0, rec.snowWash + 0.3 * w.erosionScale * eScale);
    }

    const cy = this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ);
    const hitX = cell.x + cell.permPushX;
    const hitZ = cell.z + cell.permPushZ;
    this.spawnSplashPlume(hitX, cy + 0.65, hitZ, Math.min(1.75, 0.85 * w.sprayScale));
    this.spawnWaterRipple(hitX, hitZ + 0.5, 1.8 + pwr * 0.8);
    if (w.puddleScale > 0.85 || Math.random() < 0.45 * w.puddleScale) {
      this.spawnPuddle(hitX + (Math.random() - 0.5) * 0.6, hitZ + 0.45, 0.82 * w.puddleScale);
    }

    const m = this.metrics;
    const dragScale = pwr * 1.15;

    // Unified material-based wave response — ALL objects including fauna can be displaced, toppled, buried & destroyed!
    if (matClass === 'fauna') {
      cell.tiltVel -= 1.2 * pwr * eScale;
      cell.wavePushVz -= 0.25 * pwr * eScale;
      cell.permPushZ -= 0.14 * dragScale * eScale;
      const faGain = (pwr >= 1.25 ? 0.16 : 0.08) * w.damageScale * eScale;
      cell.erosion = Math.min(1.0, cell.erosion + faGain);
      if (cell.maxHp > 0) cell.hp = Math.max(0, cell.hp - Math.round(cell.maxHp * faGain));
      if (pwr >= 1.25) cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.22 * eScale, -1.4, 1.4);
      if (Math.abs(cell.permTiltX) > 0.58) cell.toppled = true;
    } else if (matClass === 'foliage') {
      cell.tiltVel -= 2.9 * pwr * eScale;
      cell.wavePushVz -= 0.48 * pwr * eScale;
      cell.permPushZ -= 0.14 * dragScale * eScale;
      cell.permPushX += cell.collapseDirX * 0.08 * dragScale * eScale;
      cell.permTiltX = Math.max(-1.28, cell.permTiltX - 0.11 * dragScale * eScale);
      cell.erosion = Math.min(1.0, cell.erosion + (cell.kind === 'grass' ? 0.16 : 0.14) * w.damageScale * eScale);
      this.spawnDebris(hitX, cy + (cell.kind === 'tree' ? 1.4 : 0.4), hitZ, 'leaf', Math.max(1, Math.round(2.5 * w.sprayScale)), 2.6);
      if (cell.kind === 'tree' && cell.erosion > 0.4) {
        this.spawnDebris(hitX, cy + 0.8, hitZ, 'wood', 1, 2.5);
      }
    } else if (matClass === 'wood') {
      cell.tiltVel -= 1.8 * pwr * eScale;
      cell.wavePushVz -= 0.82 * pwr * eScale;
      cell.wavePushVx += cell.collapseDirX * 0.35 * pwr * eScale;
      const moveScale = cell.kind === 'pier_deck' ? 0.08 : 0.34;
      cell.permPushZ -= moveScale * dragScale * eScale;
      cell.permPushX += cell.collapseDirX * moveScale * 0.6 * dragScale * eScale;
      cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.24 * dragScale * eScale;
      cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.14 * dragScale * eScale, -1.25, 1.25);
      cell.permTiltZ = THREE.MathUtils.clamp(cell.permTiltZ + cell.collapseDirX * 0.1 * dragScale * eScale, -1.0, 1.0);
      if (Math.abs(cell.permTiltX) > 0.65) cell.toppled = true;
      const wGain = (cell.kind === 'pier_deck' ? 0.11 : 0.17) * w.damageScale * eScale;
      cell.erosion = Math.min(1.0, cell.erosion + wGain);
      if (cell.maxHp > 0) cell.hp = Math.max(0, cell.hp - Math.round(cell.maxHp * wGain));
      this.spawnDebris(hitX, cy + 0.35, hitZ, 'wood', Math.max(1, Math.round(2.2 * w.sprayScale)), 2.6);
    } else if (matClass === 'brick' || matClass === 'stone' || matClass === 'coral' || matClass === 'earth') {
      cell.tiltVel -= (matClass === 'brick' ? 0.92 : 0.78) * pwr * eScale;
      cell.wavePushVz -= 0.24 * pwr * eScale;
      cell.permPushZ -= (matClass === 'brick' ? 0.18 : 0.15) * dragScale * eScale;
      cell.permPushX += cell.collapseDirX * 0.08 * dragScale * eScale;
      cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.14 * dragScale * eScale;
      cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.12 * dragScale * eScale, -1.1, 1.1);
      if (Math.abs(cell.permTiltX) > 0.54) cell.toppled = true;
      const sGain = (matClass === 'coral' ? 0.14 : matClass === 'brick' || matClass === 'earth' ? 0.12 : 0.09) * w.damageScale * eScale;
      cell.erosion = Math.min(1.0, cell.erosion + sGain);
      if (cell.maxHp > 0) cell.hp = Math.max(0, cell.hp - Math.round(cell.maxHp * sGain));
      this.erodeSandCircle(hitX, hitZ + 0.55, 1.0 + pwr * 0.25, 0.055 * w.erosionScale * eScale);
      this.spawnDebris(hitX, cy + 0.36, hitZ, 'rock', Math.max(1, Math.round(2.2 * w.damageScale)), 2.4);
    } else if (matClass === 'fabric' || matClass === 'light_prop' || matClass === 'vessel') {
      const mDrag = matClass === 'fabric' ? 0.42 : matClass === 'vessel' ? 0.48 : 0.26;
      cell.permPushZ -= mDrag * dragScale * eScale;
      cell.permPushX += cell.collapseDirX * mDrag * 0.65 * dragScale * eScale;
      cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.22 * dragScale * eScale, -1.25, 1.25);
      if (Math.abs(cell.permTiltX) > 0.58) cell.toppled = true;
      cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.32 * dragScale * eScale;
      const fGain = (matClass === 'fabric' ? 0.24 : matClass === 'vessel' ? 0.16 : 0.22) * w.damageScale * eScale;
      cell.erosion = Math.min(1.0, cell.erosion + fGain);
      if (cell.maxHp > 0) cell.hp = Math.max(0, cell.hp - Math.round(cell.maxHp * fGain));
      this.spawnDebris(hitX, cy + 0.45, hitZ, matClass === 'fabric' ? 'leaf' : 'wood', 2, 2.5);
    } else {
      let baseErode = 0.28;
      if (cell.kind === 'wall') baseErode = cell.stackLevel === 1 ? 0.28 : cell.stackLevel === 2 ? 0.22 : 0.18;
      else if (cell.kind === 'tower') baseErode = cell.stackLevel === 1 ? 0.24 : cell.stackLevel === 2 ? 0.19 : 0.16;
      else if (cell.kind === 'castle_fort') baseErode = 0.15;
      else if (cell.kind === 'castle_gate') baseErode = 0.2;
      else if (cell.kind === 'castle_bridge') baseErode = 0.22;
      else if (cell.kind === 'turret') baseErode = 0.27;

      const erodeGain = baseErode * w.damageScale * eScale;
      cell.erosion = Math.min(1.0, cell.erosion + erodeGain);

      const clumpCount = Math.max(1, Math.min(8, Math.round(2.8 * w.damageScale)));
      if (style === 'melt' || style === 'slump') {
        this.spawnSandClumps(hitX, cy + 0.65, hitZ, clumpCount, 2.0 + pwr * 1.1);
        cell.tiltVel -= 0.62 * pwr * eScale;
      } else if (style === 'shift') {
        this.spawnSandClumps(hitX, cy + 0.55, hitZ, clumpCount, 2.2 + pwr * 0.9);
        cell.tiltVel -= 1.45 * pwr * eScale;
        cell.permPushX = THREE.MathUtils.clamp(cell.x + cell.permPushX + cell.collapseDirX * 0.16 * dragScale * eScale, -m.halfW + 0.65, m.halfW - 0.65) - cell.x;
        cell.permPushZ = THREE.MathUtils.clamp(cell.z + cell.permPushZ - 0.18 * dragScale * eScale, m.minZ + 0.65, m.maxZ - 0.65) - cell.z;
      } else {
        cell.tiltVel -= 2.2 * pwr * eScale;
        cell.permTiltX = Math.max(-0.62, cell.permTiltX - 0.08 * dragScale * eScale);
        this.spawnSandClumps(hitX, cy + 0.45, hitZ, Math.max(1, Math.round(2 * w.damageScale)), 1.9 + pwr * 0.8);
      }

      if (cell.maxHp > 0) {
        const dmg = Math.round(cell.maxHp * erodeGain);
        cell.hp = Math.max(0, cell.hp - dmg);
      }

      if (cell.erosion >= 1.0 && !cell.collapsed) {
        cell.fallProgress = 0.01;
        cell.tiltVel -= style === 'topple' ? 2.8 * Math.min(1.5, pwr) : 1.2 * Math.min(1.5, pwr);
      }
      void collapsedToRefresh;
      return;
    }

    // Clamp drifted non-sand props & break into persistent beach trash at full erosion!
    cell.permPushX = THREE.MathUtils.clamp(cell.x + cell.permPushX, -m.halfW + 0.6, m.halfW - 0.6) - cell.x;
    cell.permPushZ = THREE.MathUtils.clamp(cell.z + cell.permPushZ, m.minZ + 0.6, m.maxZ - 0.6) - cell.z;
    if (cell.erosion >= 1.0 || (cell.maxHp > 0 && cell.hp <= 0)) {
      const neighbors = this.getNeighborIds(cell);
      this.spawnBeachTrash(hitX, cy + 0.35, hitZ, this.getTrashMaterialForClass(matClass), 6, 3.0);
      this.spawnBurst(hitX, cy + 0.4, hitZ, matClass === 'brick' ? 0xc26148 : 0xe0d8c8, 8);
      this.audio.playSandCollapse(matClass === 'brick' || matClass === 'stone' || matClass === 'wood');
      if (this.selectedObjRef?.source === 'cell' && this.selectedObjRef.id === cell.id) {
        this.selectedObjRef = null;
      }
      cell.kind = 'empty';
      cell.collapsed = false;
      cell.erosion = 0;
      cell.hp = 0;
      cell.maxHp = 0;
      cell.burial = 0;
      cell.offsetY = 0;
      cell.toppled = false;
      cell.permPushX = 0;
      cell.permPushZ = 0;
      cell.permTiltX = 0;
      cell.permTiltZ = 0;
      cell.permRotY = 0;
      collapsedToRefresh.add(cell.id);
      neighbors.forEach((nid) => collapsedToRefresh.add(nid));
      this.supportCheckDirty = true;
    }
  }

  private applyWaveHitToWorldObstacle(
    obs: WorldObstacle,
    w: WaveSurgeEntity,
    hitX: number,
    hitZ: number,
  ): void {
    if (w.hitWorldIds.has(obs.id)) return;
    w.hitWorldIds.add(obs.id);

    const pwr = w.power;
    obs.wetness = 1.0;
    obs.wetHeight = Math.min(0.96, Math.max(obs.wetHeight, Math.min(0.96, 0.42 + pwr * 0.36)));
    obs.waterStain = 1.0;
    obs.hitShake = Math.min(1.5, 0.5 + pwr * 0.55);

    if (obs.kind === 'keep' || obs.kind === 'rock' || obs.kind === 'shrub') {
      obs.snowWash = Math.min(1.0, (obs.snowWash ?? 0) + 0.32 * w.erosionScale);
    }

    const ey = this.effectiveGroundY(hitX, hitZ);
    this.paintWetnessCircle(obs.x, obs.z, obs.radius + 0.9 + pwr * 0.35, Math.min(1.0, 0.72 + pwr * 0.22));
    this.erodeSandCircle(obs.x, obs.z + obs.radius * 0.5, obs.radius + 0.65 + pwr * 0.35, 0.075 * w.erosionScale);
    this.spawnSplashPlume(hitX, ey + 0.72, hitZ, Math.min(1.9, 0.92 * w.sprayScale));
    this.spawnWaterRipple(hitX, hitZ + 0.3, 2.0 + pwr * 0.95);
    if (w.puddleScale > 0.85 || Math.random() < 0.52 * w.puddleScale) {
      this.spawnPuddle(obs.x + (Math.random() - 0.5) * obs.radius, obs.z + obs.radius * 0.65, 0.95 * w.puddleScale);
    }

    // Weight-based permanent drag, roll, yaw & 4-stage progressive damage scaled by wavePower!
    const invMass = 1 / obs.mass;
    const waveForce = 2.4 * pwr;
    const latDir = Math.sin(obs.homeX * 1.7 + w.id * 0.93);
    obs.vz -= waveForce * invMass;
    obs.vx += latDir * waveForce * 0.42 * invMass;
    obs.restRotY += latDir * 0.16 * pwr * invMass;

    if (obs.kind === 'palm') {
      obs.tiltVel -= 2.4 * pwr;
      obs.restTiltX = Math.max(-1.45, obs.restTiltX - 0.12 * pwr);
      obs.restTiltZ = THREE.MathUtils.clamp(obs.restTiltZ + latDir * 0.09 * pwr, -1.0, 1.0);
      obs.damage = Math.min(1.0, obs.damage + 0.14 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.84 || obs.damage >= 0.92) obs.toppled = true;
      this.spawnDebris(obs.x, ey + 1.8, obs.z + 0.3, 'leaf', Math.max(1, Math.round(2.5 * w.damageScale)), 3.2);
      if (obs.damage > 0.45) {
        this.spawnDebris(obs.x, ey + 0.9, obs.z + 0.2, 'wood', Math.max(1, Math.round(1.5 * w.damageScale)), 2.8);
      }
    } else if (obs.kind === 'shrub') {
      obs.tiltVel -= 2.9 * pwr;
      obs.restTiltX = Math.max(-1.42, obs.restTiltX - 0.16 * pwr);
      obs.restTiltZ = THREE.MathUtils.clamp(obs.restTiltZ + latDir * 0.12 * pwr, -1.0, 1.0);
      obs.damage = Math.min(1.0, obs.damage + 0.18 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.78 || obs.damage >= 0.88) obs.toppled = true;
      this.spawnDebris(obs.x, ey + 0.55, obs.z + 0.2, 'leaf', Math.max(1, Math.round(2.5 * w.damageScale)), 2.8);
    } else if (obs.kind === 'rock') {
      obs.tiltVel -= 0.85 * pwr;
      obs.restTiltX = Math.max(-0.98, obs.restTiltX - 0.08 * pwr);
      obs.restTiltZ = THREE.MathUtils.clamp(obs.restTiltZ + latDir * 0.06 * pwr, -0.88, 0.88);
      obs.erosion = Math.min(0.95, obs.erosion + 0.08 * w.erosionScale);
      obs.damage = Math.min(1.0, obs.damage + 0.13 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.54 || obs.damage >= 0.95) obs.toppled = true;
      this.spawnDebris(obs.x, ey + 0.42, obs.z + obs.radius * 0.4, 'rock', Math.max(1, Math.round(2.5 * w.damageScale)), 2.4);
    } else if (obs.kind === 'lighthouse') {
      obs.tiltVel -= 0.48 * pwr;
      obs.restTiltX = Math.max(-0.62, obs.restTiltX - 0.048 * pwr);
      obs.restTiltZ = THREE.MathUtils.clamp(obs.restTiltZ + latDir * 0.036 * pwr, -0.5, 0.5);
      obs.erosion = Math.min(0.5, obs.erosion + 0.05 * w.erosionScale);
      obs.damage = Math.min(1.0, obs.damage + 0.095 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.36 || obs.damage >= 0.95) obs.toppled = true;
      this.spawnDebris(obs.x, ey + 0.85, obs.z + 0.85, 'rock', Math.max(1, Math.round(2 * w.damageScale)), 2.5);
      this.spawnSplashPlume(obs.x, ey + 1.15, obs.z + 0.85, Math.min(1.9, 1.0 * w.sprayScale));
    } else if (obs.kind === 'keep') {
      obs.tiltVel -= 0.55 * pwr;
      obs.restTiltX = Math.max(-0.46, obs.restTiltX - 0.036 * pwr);
      obs.restTiltZ = THREE.MathUtils.clamp(obs.restTiltZ + latDir * 0.025 * pwr, -0.38, 0.38);
      obs.erosion = Math.min(1.5, obs.erosion + 0.11 * w.erosionScale);
      obs.damage = Math.min(1.0, obs.damage + 0.12 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.28 || obs.damage >= 0.95 || obs.erosion >= 1.0) obs.toppled = true;
      this.spawnSandClumps(hitX, ey + 0.55, hitZ, Math.max(2, Math.round(3.2 * w.damageScale)), 2.2 + pwr * 0.8);
    }
  }

  private emitHud(): void {
    let builtCells = 0;
    let collapsedCount = 0;
    let erodedCount = 0;
    let displacedCells = 0;
    let damagedCells = 0;
    for (let i = 0; i < this.grid.length; i++) {
      const c = this.grid[i];
      if (c.kind === 'empty') continue;
      builtCells++;
      if (c.collapsed) collapsedCount++;
      if (c.collapsed || c.erosion > 0.05 || (c.maxHp > 0 && c.hp < c.maxHp)) erodedCount++;
      if (
        c.toppled ||
        Math.hypot(c.permPushX, c.permPushZ) > 0.08 ||
        Math.abs(c.permTiltX) > 0.05 ||
        Math.abs(c.permTiltZ) > 0.05
      ) {
        displacedCells++;
      }
      if (c.collapsed || c.erosion > 0.08) damagedCells++;
    }
    let displacedWorld = 0;
    let damagedWorld = 0;
    for (let i = 0; i < this.worldObstacles.length; i++) {
      const o = this.worldObstacles[i];
      if (
        o.toppled ||
        Math.hypot(o.driftX, o.driftZ) > 0.08 ||
        Math.abs(o.restTiltX) > 0.05 ||
        Math.abs(o.restTiltZ) > 0.05
      ) {
        displacedWorld++;
      }
      if (o.damage > 0.08) damagedWorld++;
    }
    let displacedFree = 0;
    let damagedFree = 0;
    for (let i = 0; i < this.freeProps.length; i++) {
      const fp = this.freeProps[i];
      if (
        Math.hypot(fp.x - fp.homeX, fp.z - fp.homeZ) > 0.12 ||
        Math.abs(fp.tiltX) > 0.05 ||
        Math.abs(fp.tiltZ) > 0.05
      ) {
        displacedFree++;
      }
      if (fp.erosion > 0.08 || fp.wetness > 0.45) damagedFree++;
    }
    this.onHudUpdate({
      mode: this.mode,
      dioramaSize: this.dioramaSize,
      customCols: this.customCols,
      customRows: this.customRows,
      oceanScale: this.oceanScale,
      lushness: this.lushness,
      sandPalette: this.sandPalette,
      customWaterColor: this.customWaterColor,
      waterClarity: this.waterClarity,
      waterDepthContrast: this.waterDepthContrast,
      landscape: this.landscape,
      scenario: this.scenario,
      quakeActive: this.quakeTimer > 0,
      tsunamiPhase: this.tsunamiPhase,
      placementMode: this.placementMode,
      buildBrushMode: this.buildBrushMode,
      drawSpacing: this.drawSpacing,
      sunCustom: this.sunCustom,
      sunAzimuth: this.sunAzimuth,
      sunElevation: this.sunElevation,
      brushRadius: this.brushRadius,
      brushStrength: this.brushStrength,
      placeRotation: this.placeRotation,
      placeScale: this.placeScale,
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      phase: this.phase,
      coins: this.coins,
      wave: this.wave,
      bestWave: this.bestWave,
      keepHp: Math.round(this.keepHp),
      maxKeepHp: this.maxKeepHp,
      crabsRemaining: this.crabs.length + this.crabsToSpawn.length,
      wavesRemaining: this.waves.length + this.waveSurgesToSpawn,
      season: this.season,
      timeOfDay: this.timeOfDay,
      autoTimeCycle: this.autoTimeCycle,
      seaStateMode: this.seaStateMode,
      activeSeaState: this.activeSeaState,
      wavePowerMode: this.wavePowerMode,
      activeWavePower: this.activeWavePower,
      tools: { ...this.tools },
      selectedTool: this.selectedTool,
      soundEnabled: this.audio.isEnabled(),
      volume: this.audio.getVolume(),
      builtCount: builtCells + this.freeProps.length,
      erodedCount,
      collapsedCount,
      displacedCount: displacedWorld + displacedCells + displacedFree,
      damagedCount: damagedWorld + damagedCells + damagedFree,
      puddleCount: this.puddles.length,
      sandErosionPercent: this.getSandErosionPercent(),
      decorBonus: this.getDecorBonusTotal(),
      waveClearToast: this.waveClearToast,
      activeCollectibles: this.collectibles.length,
      floatingCallouts: this.projectFloatingCallouts(),
      webglError: this.webglError,
      autoSavedAt: this.autoSavedAt,
      graphics: { ...this.graphics },
      selectedObject: this.getSelectedObjectSnapshot(),
      debrisCount: this.beachTrash.length,
      tidePhase: this.tideVelocity < -0.025 ? 'falling' : this.tideVelocity > 0.025 ? 'rising' : 'slack',
      weatherMode: this.weatherMode,
      autoWeather: this.autoWeather,
      windStrength: this.windStrength,
      humidity: this.humidity,
      rainIntensity: this.rainIntensity,
      explorer: this.explorer.getSnapshot(),
      dayCount: this.dayCount,
      clockMinutes: Math.floor(this.timeCycleClock * 1440),
      clockText: formatClockText(this.timeCycleClock),
      autoSeason: this.autoSeason,
      remindersEnabled: this.remindersEnabled,
      weatherReminders: this.weatherReminders.map((r) => ({ ...r })),
      activeReminderLabel: this.activeReminderLabel,
      ambientTempC: computeAmbientTempC(this.season, this.timeOfDay, this.weatherMode),
      timeSpeed: this.timeSpeed,
      voxelTool: this.activeVoxelTool,
      voxelEditedCount: this.voxelSand?.getStats().editedVoxels ?? 0,
      nodeEditSnapMode: this.nodeEditSnapMode,
      draftWall: {
        phase: this.draftWallPhase,
        width: Number(this.draftWallWidth.toFixed(2)),
        height: Number(this.draftWallHeight.toFixed(2)),
        style: this.draftWallStyle,
        pointCount: this.draftWallSpline.length,
      },
      erosionEnabled: this.erosionEnabled,
      waterViscosity: this.waterViscosity,
      bottlesFound: this.bottlesFound,
      totalBottleNotes: BOTTLE_NOTES.length,
    });
  }

  private isPassThroughKind(k: BuildableKind | 'empty'): boolean {
    return (
      k === 'empty' ||
      k === 'shell' ||
      k === 'starfish' ||
      k === 'beach_towel' ||
      k === 'stepping_path' ||
      k === 'boardwalk' ||
      k === 'pier_deck' ||
      k === 'seagrass_bed' ||
      k === 'kelp_cluster' ||
      k === 'butterfly' ||
      k === 'bird' ||
      k === 'pelican' ||
      k === 'fish_prop' ||
      k === 'dolphin' ||
      k === 'manta_ray' ||
      k === 'jellyfish' ||
      k === 'seahorse' ||
      k === 'octopus' ||
      k === 'sea_oat' ||
      k === 'driftwood'
    );
  }

  private getSolidPropRadius(kind: BuildableKind, scale = 1): number {
    switch (kind) {
      case 'castle_fort':
      case 'brick_house':
      case 'stone_chapel':
      case 'wood_cabin':
      case 'earth_house':
      case 'beach_cabana':
      case 'sand_dome':
      case 'sand_pyramid':
      case 'sand_arch':
      case 'sand_stairs':
        return 0.92 * scale;
      case 'wall':
      case 'breakwater':
      case 'brick_wall':
      case 'stone_wall':
      case 'wood_wall':
      case 'castle_gate':
      case 'mossy_arch':
        return 0.78 * scale;
      case 'tower':
      case 'square_tower':
      case 'cone_spire':
      case 'turret':
      case 'mini_lighthouse':
      case 'lifeguard_tower':
      case 'boulder_cluster':
      case 'umbrella':
      case 'sea_anchor':
        return 0.58 * scale;
      case 'boat':
      case 'fishing_boat':
      case 'toy_truck':
        return 0.72 * scale;
      case 'toy_car':
      case 'army_jeep':
        return 0.62 * scale;
      case 'motorbike':
        return 0.44 * scale;
      case 'tree':
      case 'coastal_pine':
      case 'ruin_column':
      case 'stone_lantern':
        return 0.34 * scale;
      default:
        return 0.38 * scale;
    }
  }

  // Solid footprint test for explorer/camera/fauna. Checks world obstacles, pushed grid structures, free props, and boats.
  private explorerSolidAt(x: number, z: number, pad: number, y?: number): boolean {
    const above = (h: number) => y !== undefined && y - this.effectiveGroundY(x, z) > h;
    for (const o of this.worldObstacles) {
      if (!o.solid) continue;
      if (o.kind === 'keep') {
        if (above(4.8)) continue;
        if (Math.abs(x - o.x) < (o.halfW ?? o.radius) + pad && Math.abs(z - o.z) < (o.halfD ?? o.radius) + pad) return true;
        continue;
      }
      if (o.kind === 'shrub' || (o.kind === 'palm' && o.toppled)) continue;
      const r = o.kind === 'palm' ? 0.3 : o.radius * 0.88;
      const h = o.kind === 'lighthouse' ? 7.2 : o.kind === 'palm' ? 5.2 : o.radius * 1.65;
      if (above(h)) continue;
      if (Math.hypot(x - o.x, z - o.z) < r + pad) return true;
    }
    const half = CELL_SIZE * 0.5;
    for (const c of this.grid) {
      if (c.collapsed || c.kind === 'empty' || this.isPassThroughKind(c.kind)) continue;
      const cx = c.x + c.permPushX;
      const cz = c.z + c.permPushZ;
      const isBox =
        c.kind === 'wall' ||
        c.kind === 'breakwater' ||
        c.kind === 'castle_fort' ||
        c.kind === 'brick_wall' ||
        c.kind === 'stone_wall' ||
        c.kind === 'wood_wall' ||
        c.kind === 'brick_house' ||
        c.kind === 'stone_chapel' ||
        c.kind === 'wood_cabin' ||
        c.kind === 'earth_house';
      if (above(c.kind === 'tree' || c.kind === 'coastal_pine' ? 3.5 : 1.5 * Math.max(1, c.stackLevel))) continue;
      if (isBox) {
        if (Math.abs(x - cx) < half * 0.86 + pad && Math.abs(z - cz) < half * 0.86 + pad) return true;
      } else {
        if (Math.hypot(x - cx, z - cz) < this.getSolidPropRadius(c.kind, c.scale ?? 1) + pad) return true;
      }
    }
    for (const fp of this.freeProps) {
      if (fp.burial > 0.65 || fp.isAirborne || this.isPassThroughKind(fp.kind)) continue;
      if (above(2.4 * fp.scale)) continue;
      if (Math.hypot(x - fp.x, z - fp.z) < this.getSolidPropRadius(fp.kind, fp.scale) + pad) return true;
    }
    return false;
  }

  // Unified solid circle-vs-world collision resolver for player, all NPCs, land vehicles, and all wildlife
  private resolveCircleWorldCollisions(
    x: number,
    z: number,
    R: number,
    opts?: {
      ignorePreset?: NaturalPresetId;
      ignoreFreeId?: string;
      ignoreCellId?: string;
      ignoreExplorer?: boolean;
      ignoreNpcs?: boolean;
      ignoreBoat?: boolean;
    },
  ): { x: number; z: number; hit: boolean } {
    let px = x;
    let pz = z;
    let moved = false;
    const half = CELL_SIZE * 0.5 * 0.86;
    const pushBox = (cx: number, cz: number, hw: number, hd: number) => {
      const qx = THREE.MathUtils.clamp(px, cx - hw, cx + hw);
      const qz = THREE.MathUtils.clamp(pz, cz - hd, cz + hd);
      const dx = px - qx;
      const dz = pz - qz;
      const d = Math.hypot(dx, dz);
      if (d >= R) return;
      if (d < 1e-4) {
        const ex = hw - Math.abs(px - cx);
        const ez = hd - Math.abs(pz - cz);
        if (ex < ez) px = cx + Math.sign(px - cx || 1) * (hw + R);
        else pz = cz + Math.sign(pz - cz || 1) * (hd + R);
        moved = true;
        return;
      }
      px = qx + (dx / d) * R;
      pz = qz + (dz / d) * R;
      moved = true;
    };
    const pushCircle = (cx: number, cz: number, r: number) => {
      const dx = px - cx;
      const dz = pz - cz;
      const d = Math.hypot(dx, dz);
      const min = r + R;
      if (d >= min) return;
      const nx = d > 1e-4 ? dx / d : 0;
      const nz = d > 1e-4 ? dz / d : 1;
      px = cx + nx * min;
      pz = cz + nz * min;
      moved = true;
    };

    for (let iter = 0; iter < 3; iter++) {
      for (const o of this.worldObstacles) {
        if (!o.solid) continue;
        if (o.kind === 'keep') pushBox(o.x, o.z, o.halfW ?? o.radius, o.halfD ?? o.radius);
        else if (o.kind === 'shrub' || (o.kind === 'palm' && o.toppled)) continue;
        else pushCircle(o.x, o.z, o.kind === 'palm' ? 0.3 : o.radius * 0.88);
      }
      for (const c of this.grid) {
        if (c.id === opts?.ignoreCellId || c.collapsed || c.kind === 'empty' || this.isPassThroughKind(c.kind)) continue;
        const cx = c.x + c.permPushX;
        const cz = c.z + c.permPushZ;
        if (
          c.kind === 'wall' ||
          c.kind === 'breakwater' ||
          c.kind === 'castle_fort' ||
          c.kind === 'brick_wall' ||
          c.kind === 'stone_wall' ||
          c.kind === 'wood_wall' ||
          c.kind === 'brick_house' ||
          c.kind === 'stone_chapel' ||
          c.kind === 'wood_cabin' ||
          c.kind === 'earth_house'
        ) {
          pushBox(cx, cz, half, half);
        } else {
          pushCircle(cx, cz, this.getSolidPropRadius(c.kind, c.scale ?? 1));
        }
      }
      for (const fp of this.freeProps) {
        if (fp.id === opts?.ignoreFreeId || fp.burial > 0.65 || fp.isAirborne || this.isPassThroughKind(fp.kind)) continue;
        pushCircle(fp.x, fp.z, this.getSolidPropRadius(fp.kind, fp.scale));
      }
      if (this.sailboat && !opts?.ignoreBoat) {
        pushCircle(this.boatX, this.boatZ, 1.08);
      }
      // Solid character-vs-character collision
      if (!opts?.ignoreNpcs) {
        for (const npc of this.getNpcList()) {
          if (npc.id === opts?.ignorePreset || !npc.rig.root.visible) continue;
          pushCircle(npc.rig.root.position.x, npc.rig.root.position.z, 0.35);
        }
      }
      if (!opts?.ignoreExplorer && this.explorer.active) {
        pushCircle(this.explorer.x, this.explorer.z, 0.34);
      }
      // Solid 3D SDF Voxel sand walls/towers (hollow arches remain walk-through!)
      if (this.voxelSand?.hasAnyEdits()) {
        const fy = this.effectiveGroundY(px, pz);
        const vp = this.voxelSand.pushOutCircleXZ(px, pz, R, fy);
        if (vp.hit) {
          px = vp.x;
          pz = vp.z;
          moved = true;
        }
      }
    }
    return { x: px, z: pz, hit: moved };
  }

  private resolveExplorerCollisions(): boolean {
    const res = this.resolveCircleWorldCollisions(this.explorer.x, this.explorer.z, 0.32, {
      ignoreExplorer: true,
    });
    this.explorer.x = res.x;
    this.explorer.z = res.z;
    return res.hit;
  }

  // Open dry sand between the castle and the surf line, away from every structure
  private findExplorerSpawn(): { x: number; z: number } {
    const m = this.metrics;
    const xs = [0, 1.6, -1.6, 3.2, -3.2, 4.8, -4.8];
    for (let zi = 0; zi < 8; zi++) {
      const z = m.shoreZ - 0.9 - zi * 0.7;
      for (const x of xs) {
        if (Math.abs(x) > m.halfW - 1) continue;
        const dry = this.waterHeightAt(x, z, this.elapsed) - this.effectiveGroundY(x, z) < 0.1;
        if (dry && !this.explorerSolidAt(x, z, 0.6)) return { x, z };
      }
    }
    return { x: 0, z: m.shoreZ - 0.9 };
  }

  public setInputBlocked(blocked: boolean): void {
    this.inputBlocked = blocked;
    if (blocked) {
      this.keysDown.clear();
      this.explorerTouchMove.x = 0;
      this.explorerTouchMove.z = 0;
      this.vehicleTouchInput.throttle = 0;
      this.vehicleTouchInput.steer = 0;
      if (this.explorerLookDragging) {
        this.explorerLookDragging = false;
        this.controls.enabled = this.explorer.cameraView === 'orbit';
      }
    }
  }

  private isDesktopPointer(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(pointer: fine)').matches;
  }

  private requestExplorerPointerLock(): void {
    const canvas = this.renderer?.domElement;
    if (!canvas || !this.isDesktopPointer() || this.pointerLocked || this.pointerLockRequestPending) return;
    if (document.pointerLockElement === canvas) return;
    // Chromium blocks re-locking for ~1.3s right after exiting pointer lock; rely on smooth drag-look in the meantime
    if (this.pointerLockExitAt > 0 && performance.now() - this.pointerLockExitAt < 1400) return;
    try {
      this.pointerLockRequestPending = true;
      const result = canvas.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            this.pointerLockRequestPending = false;
          })
          .catch(() => {
            this.pointerLockRequestPending = false;
            this.pointerLockExitAt = performance.now();
          });
      } else {
        this.pointerLockRequestPending = false;
      }
    } catch {
      this.pointerLockRequestPending = false;
      this.pointerLockExitAt = performance.now();
    }
  }

  private releasePointerLock(): void {
    try {
      if (document.pointerLockElement === this.renderer?.domElement) {
        this.pointerLockExitAt = performance.now();
        document.exitPointerLock?.();
      }
    } catch {
      // ignore
    }
    this.pointerLockRequestPending = false;
    this.pointerLocked = false;
  }

  public promoteAndDriveVehicle(target: { source: 'free' | 'cell' | 'sailboat'; id: string }): void {
    this.audio.unlock();
    if (this.explorer.active) this.setExplorerActive(false);
    if (target.source === 'sailboat') {
      this.selectedObjRef = null;
      this.sailboatSelected = true;
      this.emitHud();
      return;
    }
    if (target.source === 'free') {
      this.sailboatSelected = false;
      this.selectedObjRef = { source: 'free', id: target.id };
      this.emitHud();
      return;
    }
    const cell = this.gridById.get(target.id);
    if (!cell || cell.kind === 'empty' || !isControllableVehicleKind(cell.kind)) return;
    const fp = this.spawnFreeProp(cell.kind, cell.x, cell.z, cell.permRotY, cell.scale ?? 1, false);
    const nids = this.getNeighborIds(cell);
    cell.kind = 'empty';
    cell.hp = 0;
    cell.maxHp = 0;
    cell.collapsed = false;
    cell.erosion = 0;
    cell.burial = 0;
    cell.offsetY = 0;
    cell.suspended = false;
    cell.isAirborne = false;
    this.refreshCellsVisual(nids);
    this.supportCheckDirty = true;
    this.sailboatSelected = false;
    if (fp) {
      this.selectedObjRef = { source: 'free', id: fp.id };
    }
    this.emitHud();
  }

  public getControllableVehicles(): Array<{ id: string; source: 'free' | 'cell' | 'sailboat'; kind: string; name: string; isWater: boolean; active: boolean }> {
    const list: Array<{ id: string; source: 'free' | 'cell' | 'sailboat'; kind: string; name: string; isWater: boolean; active: boolean }> = [];
    if (this.sailboat) {
      list.push({
        id: 'main_sailboat',
        source: 'sailboat',
        kind: 'boat',
        name: 'Kapal Layar',
        isWater: true,
        active: !this.explorer.active && this.sailboatSelected,
      });
    }
    for (const fp of this.freeProps) {
      if (!isControllableVehicleKind(fp.kind)) continue;
      list.push({
        id: fp.id,
        source: 'free',
        kind: fp.kind,
        name: BUILD_CATALOG[fp.kind].name,
        isWater: fp.kind === 'boat' || fp.kind === 'fishing_boat',
        active: !this.explorer.active && this.selectedObjRef?.source === 'free' && this.selectedObjRef.id === fp.id,
      });
    }
    for (const c of this.grid) {
      if (c.collapsed || c.kind === 'empty' || !isControllableVehicleKind(c.kind)) continue;
      list.push({
        id: c.id,
        source: 'cell',
        kind: c.kind,
        name: BUILD_CATALOG[c.kind].name,
        isWater: c.kind === 'boat' || c.kind === 'fishing_boat',
        active: false,
      });
    }
    return list;
  }

  public setExplorerActive(active: boolean): void {
    this.vehicleTouchInput.throttle = 0;
    this.vehicleTouchInput.steer = 0;
    this.explorerTouchMove.x = 0;
    this.explorerTouchMove.z = 0;
    this.explorerLookDragging = false;
    this.keysDown.clear();
    if (active) {
      this.sailboatSelected = false;
      this.selectedObjRef = null;
      this.isDraggingObject = false;
      const spawn = this.findExplorerSpawn();
      const spawnY = this.effectiveGroundY(spawn.x, spawn.z);
      this.explorer.setActive(true, spawn.x, spawnY, spawn.z);
      this.controls.enabled = this.explorer.cameraView === 'orbit';
    } else {
      this.releasePointerLock();
      this.explorer.setActive(false, 0, 0, 0);
      if (this.explorer.cameraView !== 'orbit') {
        this.explorer.setCameraView('orbit');
      }
      this.controls.enabled = true;
    }
    this.emitHud();
  }

  public setExplorerOutfit(outfit: 0 | 1): void {
    this.explorer.setOutfit(outfit);
    this.emitHud();
  }

  public setExplorerGender(gender: ExplorerGender): void {
    this.explorer.setGender(gender);
    this.emitHud();
  }

  public setExplorerCharacter(presetId: NaturalPresetId): void {
    this.explorer.setPreset(presetId);
    if (!this.explorer.active) {
      this.setExplorerActive(true);
      return;
    }
    this.emitHud();
  }

  public applyCustomExplorerCharacter(config: CustomChibiConfig): void {
    this.explorer.applyCustomRig(config);
    if (!this.explorer.active) {
      this.setExplorerActive(true);
      return;
    }
    this.emitHud();
  }

  public setExplorerItem(item: ExplorerItem): void {
    this.explorer.setItem(item);
    this.emitHud();
  }

  public setExplorerCameraFollow(enabled: boolean): void {
    this.explorer.setCameraView(enabled ? 'third' : 'orbit');
    this.controls.enabled = !enabled;
    this.emitHud();
  }

  public setTimeSpeed(speed: 0 | 1 | 3): void {
    this.timeSpeed = speed;
    this.autoTimeCycle = speed > 0;
    if (speed > 0) this.sunCustom = false;
    this.emitHud();
  }

  public setExplorerTouchMove(ix: number, iz: number): void {
    this.explorerTouchMove.x = THREE.MathUtils.clamp(ix, -1, 1);
    this.explorerTouchMove.z = THREE.MathUtils.clamp(iz, -1, 1);
  }

  public addExplorerLookDelta(dx: number, dy: number): void {
    if (!this.explorer.active || this.explorer.cameraView === 'orbit') return;
    this.explorerLookYaw -= dx * 0.0068;
    this.explorerLookPitch = THREE.MathUtils.clamp(
      this.explorerLookPitch + dy * 0.0056,
      this.explorer.cameraView === 'first' ? -1.05 : -0.35,
      this.explorer.cameraView === 'first' ? 1.05 : 1.05,
    );
    if (this.explorer.cameraView === 'first') {
      this.explorer.yaw = this.explorerLookYaw;
    }
  }

  public setVehicleDriveInput(throttle: number, steer: number): void {
    this.vehicleTouchInput.throttle = THREE.MathUtils.clamp(throttle, -1, 1);
    this.vehicleTouchInput.steer = THREE.MathUtils.clamp(steer, -1, 1);
  }

  public setExplorerCameraView(view: ExplorerCameraView): void {
    this.explorer.setCameraView(view);
    this.explorerLookYaw = this.explorer.yaw;
    this.explorerLookPitch = view === 'first' ? 0.04 : 0.2;
    this.controls.enabled = view === 'orbit';
    if (view === 'orbit') {
      this.releasePointerLock();
    } else if (this.explorer.active && this.isDesktopPointer()) {
      this.requestExplorerPointerLock();
    }
    if (view === 'first') {
      const eye = this._expPrevPos;
      this.explorer.getEyeWorldPosition(eye);
      this.camera.position.copy(eye);
      const lookDist = 6.0;
      const cosP = Math.cos(this.explorerLookPitch);
      this.controls.target.set(
        eye.x + Math.sin(this.explorerLookYaw) * cosP * lookDist,
        eye.y - Math.sin(this.explorerLookPitch) * lookDist,
        eye.z + Math.cos(this.explorerLookYaw) * cosP * lookDist,
      );
      this.camera.lookAt(this.controls.target);
    } else if (view === 'third') {
      this.explorerCamDistCur = this.explorerCamDist;
      const tx = this.explorer.x;
      const ty = this.explorer.y + 0.85;
      const tz = this.explorer.z;
      const cosP = Math.cos(this.explorerLookPitch);
      const dirX = -Math.sin(this.explorerLookYaw) * cosP;
      const dirY = Math.sin(this.explorerLookPitch) + 0.12;
      const dirZ = -Math.cos(this.explorerLookYaw) * cosP;
      let dist = this.explorerCamDist;
      for (let si = 1; si <= 14; si++) {
        const d = (si / 14) * this.explorerCamDist;
        const sx = tx + dirX * d;
        const sz = tz + dirZ * d;
        const sy = ty + dirY * d;
        if (this.explorerSolidAt(sx, sz, 0.25, sy) || sy < this.effectiveGroundY(sx, sz) + 0.2) {
          dist = Math.max(1.1, d - 0.35);
          break;
        }
      }
      const desiredX = tx + dirX * dist;
      const desiredZ = tz + dirZ * dist;
      const desiredY = Math.max(this.effectiveGroundY(desiredX, desiredZ) + 0.45, ty + dirY * dist);
      this.camera.position.set(desiredX, desiredY, desiredZ);
      this.controls.target.set(tx, ty, tz);
      this.camera.lookAt(this.controls.target);
    }
    const wantNear = view === 'first' ? 0.04 : 0.05;
    if (this.camera.near !== wantNear) this.camera.near = wantNear;
    if (view !== 'orbit') {
      this.camFovTarget = view === 'first' ? 68 : 52;
      this.camera.fov = this.camFovTarget;
    }
    this.camera.updateProjectionMatrix();
    this.explorer.updateFirstPersonViewModel(this.camera, 0);
    this.renderScene();
    this.emitHud();
  }

  public triggerExplorerAction(action: ExplorerAction): void {
    this.explorer.triggerAction(action);
    if (action === 'pickup') {
      // Scoop nearby collectible OR dig sand if holding shovel!
      let picked = false;
      for (const col of this.collectibles) {
        const dx = col.mesh.position.x - this.explorer.x;
        const dz = col.mesh.position.z - this.explorer.z;
        if (Math.hypot(dx, dz) < 1.85) {
          this.collectItem(col);
          this.explorer.pickups += 1;
          picked = true;
          break;
        }
      }
      if (!picked && this.explorer.item === 'shovel' && !this.explorer.inWater) {
        const fx = this.explorer.x + Math.sin(this.explorer.yaw) * 0.72;
        const fz = this.explorer.z + Math.cos(this.explorer.yaw) * 0.72;
        this.erodeSandCircle(fx, fz, 0.72, 0.14);
        this.spawnBurst(fx, this.effectiveGroundY(fx, fz) + 0.15, fz, SAND_PALETTES[this.sandPalette].particleHex, 7);
        this.audio.playScoop(false);
      }
    }
    this.emitHud();
  }

  private raycastBeach(e: PointerEvent): THREE.Vector3 | null {
    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const m = this.metrics;
    if (this.voxelSand?.isFullTerrain() && this.voxelChunkMeshes.size > 0) {
      const targets: THREE.Object3D[] = [];
      this.voxelChunkMeshes.forEach((mesh) => targets.push(mesh));
      const hits = this.raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        if (pt.x >= -m.halfW + 0.08 && pt.x <= m.halfW - 0.08 && pt.z >= m.minZ + 0.08 && pt.z <= m.maxZ - 0.08) {
          return pt;
        }
      }
    } else if (this.beachMesh && this.beachMesh.visible) {
      const hits = this.raycaster.intersectObject(this.beachMesh, false);
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        if (pt.x >= -m.halfW + 0.12 && pt.x <= m.halfW - 0.12 && pt.z >= m.minZ + 0.12 && pt.z <= m.maxZ - 0.12) {
          pt.y = this.effectiveGroundY(pt.x, pt.z);
          return pt;
        }
      }
    }
    if (!this.raycaster.ray.intersectPlane(_rayPlane, _rayHit)) return null;
    if (_rayHit.x < -m.halfW + 0.12 || _rayHit.x > m.halfW - 0.12 || _rayHit.z < m.minZ + 0.12 || _rayHit.z > m.maxZ - 0.12) {
      return null;
    }
    return new THREE.Vector3(_rayHit.x, this.effectiveGroundY(_rayHit.x, _rayHit.z), _rayHit.z);
  }

  private applySculptAtPointer(e: PointerEvent): void {
    const hasVoxel = Boolean(this.voxelSand?.hasAnyEdits());
    const hit = hasVoxel && (this.selectedTool === 'dig' || this.selectedTool === 'raise')
      ? this.raycastVoxelTarget(e)
      : this.raycastBeach(e);
    if (!hit) return;
    if (this.voxelSand?.isFullTerrain()) {
      const radius = this.brushRadius;
      if (this.selectedTool === 'dig') {
        // Vertical smooth column excavation with mass-conserving berm rim (no accidental horizontal caves under feet!)
        this.voxelSand.applyFloorDeltaCircle(hit.x, hit.z, radius * 1.05, -0.14 * this.brushStrength, {
          depositBerm: true,
        });
        if (this.fineCastleStamps.size > 0) {
          this.fineCastleStamps.forEach(({ stamp }) => {
            stamp.scoopSoft(hit.x, hit.y, hit.z, radius * 0.9, 0.35 * this.brushStrength);
          });
          this.rebuildDirtyFineCastleStamps(6);
        }
        this.applyBurialDeltaCircle(hit.x, hit.z, radius * 1.12, -0.14 * this.brushStrength);
      } else if (this.selectedTool === 'raise') {
        // Vertical smooth dune piling straight upward from ground (no leaning diagonal mushroom stacking!)
        this.voxelSand.applyFloorDeltaCircle(hit.x, hit.z, radius * 1.08, 0.14 * this.brushStrength);
        this.applyBurialDeltaCircle(hit.x, hit.z, radius * 1.12, 0.14 * this.brushStrength);
      } else if (this.selectedTool === 'flatten') {
        this.voxelSand.flatten(hit.x, hit.z, this.flattenTargetY, radius, this.brushStrength);
      } else if (this.selectedTool === 'smooth') {
        this.voxelSand.smooth(hit.x, hit.y, hit.z, radius * 1.08, this.brushStrength);
      }
      this.rebuildDirtyVoxelChunks(32);
      this.sandErosionDirty = true;
      this.updateBeachGeometryFromErosion();
    } else {
      if (this.selectedTool === 'dig' || this.selectedTool === 'raise') {
        const isDig = this.selectedTool === 'dig';
        const mag = 0.14 * this.brushStrength;
        const floorY = this.effectiveGroundY(hit.x, hit.z);
        const nearVoxel = Boolean(this.voxelSand && hasVoxel && this.voxelSand.hasEditedNear(hit.x, hit.z, this.brushRadius + 0.35));
        const voxRadius = isDig ? this.brushRadius : Math.max(0.45, this.brushRadius * 0.85);
        const dyFloor = Math.max(0, hit.y - floorY);
        if (!nearVoxel || dyFloor < voxRadius) {
          const floorR = nearVoxel
            ? Math.sqrt(Math.max(0.12, voxRadius * voxRadius - dyFloor * dyFloor))
            : this.brushRadius;
          const depthScale = nearVoxel ? Math.min(1, floorR / Math.max(0.01, voxRadius)) : 1;
          this.sculptTerrainCircle(hit.x, hit.z, floorR, (isDig ? -mag : mag) * depthScale);
          if (this.voxelSand && nearVoxel) {
            this.voxelSand.refreshFloorBaseLocal(hit.x, hit.z, floorR, true);
          }
        }
        if (this.voxelSand && nearVoxel) {
          if (isDig) {
            this.voxelSand.scoop(hit.x, hit.y, hit.z, voxRadius, 0.06);
          } else {
            this.voxelSand.deposit(hit.x, hit.y + 0.12, hit.z, voxRadius, 0.18);
          }
          this.rebuildDirtyVoxelChunks(20);
        }
      } else if (this.selectedTool === 'flatten') {
        this.sculptFlattenOrSmooth(hit.x, hit.z, this.brushRadius, 'flatten', this.flattenTargetY, this.brushStrength);
        if (this.voxelSand && hasVoxel && this.voxelSand.hasEditedNear(hit.x, hit.z, this.brushRadius + 0.35)) {
          this.voxelSand.refreshFloorBaseLocal(hit.x, hit.z, this.brushRadius, true);
        }
      } else if (this.selectedTool === 'smooth') {
        this.sculptFlattenOrSmooth(hit.x, hit.z, this.brushRadius, 'smooth', hit.y, this.brushStrength);
        if (this.voxelSand && hasVoxel && this.voxelSand.hasEditedNear(hit.x, hit.z, this.brushRadius + 0.35)) {
          this.voxelSand.refreshFloorBaseLocal(hit.x, hit.z, this.brushRadius, true);
        }
      }
      this.relaxSandAngleOfRepose(0.26, 0.24);
      this.updateBeachGeometryFromErosion();
    }
    if (this.shovelMesh) {
      this.shovelMesh.visible = true;
      this.shovelMesh.position.set(hit.x, hit.y + 0.08, hit.z);
      this.shovelSwing = 1.0;
    }
    this.previewGroup.visible = true;
    this.previewGroup.position.set(hit.x, hit.y + 0.09, hit.z);
    this.previewRing.scale.setScalar(this.brushRadius * 0.92);
    this.sculptAccum += 1;
    if (this.sculptAccum % 2 === 0) {
      this.spawnSandDust(hit.x, hit.y + 0.06, hit.z, Math.max(0.45, this.brushRadius * 0.8), 4);
    }
    if (this.sculptAccum % 3 === 0) {
      if (this.selectedTool === 'flatten' || this.selectedTool === 'smooth') {
        this.audio.playSandSmooth();
      } else {
        this.audio.playScoop(this.selectedTool === 'raise');
      }
    }
  }

  // --- Chunked 3D SDF Voxel + Naive Surface Nets sand volume integration ---

  public setVoxelSandTool(tool: VoxelSandTool): void {
    this.activeVoxelTool = tool;
    this.isVoxelDragging = false;
    this.hasLastRake = false;
    if (tool !== 'draw_wall') {
      this.cancelDraftWall(false);
    }
    if (tool !== 'none') {
      // Strictly deactivate Kastil/build/sculpt modes so Voxel 3D never overlaps with another active tool
      this.selectedTool = 'inspect';
      this.selectedObjRef = null;
      this.isDraggingObject = false;
      this.isBuildDragging = false;
      this.isSculptDragging = false;
      this.activeGizmoPart = null;
      this.pendingGizmoUndo = null;
      this.controls.enabled = true;
      if (this.shovelMesh) this.shovelMesh.visible = false;
      this.previewGroup.visible = false;
      if (this.buildingGizmo) {
        this.buildingGizmo.setState({ visible: false });
        this.buildingGizmo.showLinkPreview(null);
      }
    } else {
      if (this.voxelPreviewMesh) this.voxelPreviewMesh.visible = false;
      if (this.voxelBoxPreviewMesh) this.voxelBoxPreviewMesh.visible = false;
      if (this.voxelCylPreviewMesh) this.voxelCylPreviewMesh.visible = false;
      if (this.voxelConePreviewMesh) this.voxelConePreviewMesh.visible = false;
      this.pendingVoxelUndo = null;
    }
    this.emitHud();
  }

  public getVoxelSandTool(): VoxelSandTool {
    return this.activeVoxelTool;
  }

  public setErosionEnabled(enabled: boolean): void {
    this.erosionEnabled = Boolean(enabled);
    this.showToast(this.erosionEnabled ? 'Erosi alami aktif.' : 'Mode santai: erosi otomatis dimatikan.');
    this.emitHud();
  }

  public setWaterViscosity(val: number): void {
    this.waterViscosity = THREE.MathUtils.clamp(val, 0.15, 1.0);
    this.emitHud();
  }

  public getVoxelSandStats(): VoxelSandStats | null {
    return this.voxelSand ? this.voxelSand.getStats() : null;
  }

  public stampVoxelSampleCastle(): void {
    if (!this.voxelSand) return;
    this.audio.unlock();
    this.pushUndoState();
    const m = this.metrics;
    const cx = Math.min(m.halfW - 2.8, Math.max(-m.halfW + 2.8, m.keepX));
    const cz = Math.min(m.shoreZ - 2.2, Math.max(m.keepZ + 3.6, m.gridStartZ + (m.rows - 1) * m.cellSize * 0.48));
    this.voxelSand.stampSampleCastle(cx, cz);
    this.rebuildDirtyVoxelChunks(48);
    const baseY = this.effectiveGroundY(cx, cz);
    this.spawnSandDust(cx, baseY + 0.6, cz, 2.2, 12);
    this.spawnSandClumps(cx, baseY + 0.9, cz, 10, 2.6);
    this.audio.playPlace();
    this.showToast('Istana pasir Voxel 3D tercetak! Coba Sekop 3D untuk melubangi dinding.');
    this.persistAutoSave();
    this.emitHud();
  }

  public clearVoxelSand(): void {
    if (!this.voxelSand) return;
    this.pushUndoState();
    if (this.voxelSand.isFullTerrain()) {
      this.terrainOffset.fill(0);
      this.sandErosion.fill(0);
      this.sandErosionDirty = true;
    }
    this.voxelSand.reset();
    this.clearVoxelChunkMeshes();
    this.clearFineCastleStamps();
    if (this.voxelSand.isFullTerrain()) {
      this.rebuildAllVoxelChunks();
    }
    this.updateBeachGeometryFromErosion();
    this.showToast('Bentuk pasir Voxel 3D diratakan.');
    this.persistAutoSave();
    this.emitHud();
  }

  private applyBurialDeltaCircle(wx: number, wz: number, affectR: number, deltaY: number): void {
    if (Math.abs(deltaY) <= 0.002) return;
    for (const fp of this.freeProps) {
      if (fp.isAirborne || fp.suspended || fp.kind === 'bird' || fp.kind === 'pelican' || fp.kind === 'butterfly') continue;
      const d = Math.hypot(fp.x - wx, fp.z - wz);
      if (d < affectR) {
        const w = 1 - d / affectR;
        fp.burial = THREE.MathUtils.clamp(fp.burial + deltaY * 1.45 * w, 0, 1);
      }
    }
    for (const cell of this.grid) {
      if (cell.kind === 'empty' || cell.isAirborne || cell.suspended) continue;
      const cx = cell.x + cell.permPushX;
      const cz = cell.z + cell.permPushZ;
      const d = Math.hypot(cx - wx, cz - wz);
      if (d < affectR) {
        const w = 1 - d / affectR;
        cell.burial = THREE.MathUtils.clamp((cell.burial ?? 0) + deltaY * 1.35 * w, 0, 1);
      }
    }
    for (const tr of this.beachTrash) {
      const d = Math.hypot(tr.x - wx, tr.z - wz);
      if (d < affectR) {
        const w = 1 - d / affectR;
        tr.burial = THREE.MathUtils.clamp(tr.burial + deltaY * 1.8 * w, 0, 1);
      }
    }
  }

  private initVoxelSandField(): void {
    const m = this.metrics;
    const span = Math.max(m.width, m.depth);
    // Single full-diorama 3D SDF terrain with upgraded Dual Contouring resolution (beach + seabed + sculpted dunes!)
    const voxelSize = THREE.MathUtils.clamp(span / 108, 0.19, 0.27);
    const pad = voxelSize;
    this.voxelSand = new VoxelSandField(
      {
        minX: -m.halfW - pad,
        maxX: m.halfW + pad,
        minY: m.floorY - 0.1,
        maxY: 7.2,
        minZ: m.minZ - pad,
        maxZ: m.maxZ + pad,
        voxelSize,
        chunkSize: 12,
        fullTerrain: true,
        clipMinX: -m.halfW,
        clipMaxX: m.halfW,
        clipMinZ: m.minZ,
        clipMaxZ: m.maxZ,
        floorMinY: m.floorY + 0.3,
      },
      // Pure baseline sampler (avoids circular recursion with effectiveGroundY!)
      (x, z) => {
        const base = groundHeightAt(x, z, m, this.landscape);
        const off = this.terrainOffsetAt(x, z);
        const er = this.sandErosionAt(x, z);
        return Math.max(m.floorY + 0.3, Math.min(4.2, base + off - er));
      },
    );
    this.clearVoxelChunkMeshes();
    this.rebuildAllVoxelChunks();
  }

  private clearVoxelChunkMeshes(): void {
    if (!this.voxelGroup) return;
    this.voxelChunkMeshes.forEach((mesh) => {
      this.voxelGroup?.remove(mesh);
      mesh.geometry.dispose();
    });
    this.voxelChunkMeshes.clear();
  }

  private disposeVoxelSand(): void {
    this.clearVoxelChunkMeshes();
    this.clearFineCastleStamps();
    this.voxelSandMat?.dispose();
    this.voxelSandMat = null;
    if (this.voxelPreviewMesh) {
      this.scene.remove(this.voxelPreviewMesh);
      this.voxelPreviewMesh.geometry.dispose();
      (this.voxelPreviewMesh.material as THREE.Material).dispose();
      this.voxelPreviewMesh = null;
    }
    if (this.voxelBoxPreviewMesh) {
      this.scene.remove(this.voxelBoxPreviewMesh);
      this.voxelBoxPreviewMesh.geometry.dispose();
      (this.voxelBoxPreviewMesh.material as THREE.Material).dispose();
      this.voxelBoxPreviewMesh = null;
    }
    if (this.voxelCylPreviewMesh) {
      this.scene.remove(this.voxelCylPreviewMesh);
      this.voxelCylPreviewMesh.geometry.dispose();
      (this.voxelCylPreviewMesh.material as THREE.Material).dispose();
      this.voxelCylPreviewMesh = null;
    }
    if (this.voxelConePreviewMesh) {
      this.scene.remove(this.voxelConePreviewMesh);
      this.voxelConePreviewMesh.geometry.dispose();
      (this.voxelConePreviewMesh.material as THREE.Material).dispose();
      this.voxelConePreviewMesh = null;
    }
    if (this.ghostPreviewGroup) {
      this.scene.remove(this.ghostPreviewGroup);
      this.ghostPreviewGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj !== this.ghostSdfMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
      this.ghostSdfCache.forEach((geo) => geo.dispose());
      this.ghostSdfCache.clear();
      this.ghostSdfMesh = null;
      this.ghostPreviewMat?.dispose();
      this.ghostPreviewMat = null;
      this.ghostPreviewGroup = null;
      this.ghostBoxMesh = null;
      this.ghostCylMesh = null;
      this.ghostConeMesh = null;
      this.ghostDomeMesh = null;
      this.ghostGateGroup = null;
    }
    this.voxelSand = null;
  }

  /** Rebuild every dirty voxel chunk synchronously, enforcing that fullTerrain never stays empty. */
  private rebuildAllVoxelChunks(): void {
    if (!this.voxelSand || !this.voxelGroup || !this.voxelSandMat) return;
    if (this.voxelSand.isFullTerrain() && this.voxelChunkMeshes.size === 0 && !this.voxelSand.hasDirtyChunks()) {
      this.voxelSand.queueAllSurfaceChunks();
    }
    let guard = 0;
    while (this.voxelSand.hasDirtyChunks() && guard < 16) {
      this.rebuildDirtyVoxelChunks(256);
      guard++;
    }
  }

  private rebuildDirtyVoxelChunks(maxPerFrame = 18): void {
    if (!this.voxelSand || !this.voxelGroup || !this.voxelSandMat) return;
    const keys = this.voxelSand.consumeDirtyChunkKeys(maxPerFrame);
    for (const key of keys) {
      const data = this.voxelSand.buildChunkMesh(key);
      const existing = this.voxelChunkMeshes.get(key);
      if (data.triangleCount === 0) {
        if (existing) {
          this.voxelGroup.remove(existing);
          existing.geometry.dispose();
          this.voxelChunkMeshes.delete(key);
        }
        continue;
      }
      if (existing) {
        const oldGeo = existing.geometry;
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
        geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
        geo.computeBoundingSphere();
        existing.geometry = geo;
        oldGeo.dispose();
      } else {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
        geo.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
        geo.setIndex(new THREE.BufferAttribute(data.indices, 1));
        geo.computeBoundingSphere();
        const mesh = new THREE.Mesh(geo, this.voxelSandMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.isVoxelSandChunk = true;
        this.voxelGroup.add(mesh);
        this.voxelChunkMeshes.set(key, mesh);
      }
    }
  }

  private raycastVoxelTargetDetailed(
    e: PointerEvent,
  ): { point: THREE.Vector3; fineCastleId: string | null; fineCastleKind: FineCastleKind | null } | null {
    this.updateMouse(e);
    this.raycaster.setFromCamera(_mouse, this.camera);
    const targets: THREE.Object3D[] = [];
    if (this.beachMesh && this.beachMesh.visible) targets.push(this.beachMesh);
    this.voxelChunkMeshes.forEach((mesh) => targets.push(mesh));
    this.fineCastleStamps.forEach(({ mesh }) => targets.push(mesh));
    if (targets.length > 0) {
      const hits = this.raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const pt = hits[0].point.clone();
        const m = this.metrics;
        if (pt.x >= -m.halfW + 0.15 && pt.x <= m.halfW - 0.15 && pt.z >= m.minZ + 0.15 && pt.z <= m.maxZ - 0.15) {
          const fcId = (hits[0].object.userData?.fineCastleId as string | undefined) ?? null;
          const fcEntry = fcId ? this.fineCastleStamps.get(fcId) : undefined;
          return {
            point: pt,
            fineCastleId: fcId,
            fineCastleKind: fcEntry?.stamp.recipe.kind ?? null,
          };
        }
      }
    }
    const beachHit = this.raycastBeach(e);
    return beachHit ? { point: beachHit, fineCastleId: null, fineCastleKind: null } : null;
  }

  private raycastVoxelTarget(e: PointerEvent): THREE.Vector3 | null {
    return this.raycastVoxelTargetDetailed(e)?.point ?? null;
  }

  private applyVoxelToolAtPointer(
    hit: THREE.Vector3,
    hitFineCastleId: string | null = null,
    hitFineCastleKind: FineCastleKind | null = null,
  ): void {
    if (!this.voxelSand) return;
    const tool = this.activeVoxelTool;
    const baseY = this.effectiveGroundY(hit.x, hit.z);
    const rotY = (this.placeRotation * Math.PI) / 180;
    let changed = 0;

    const tryStampVoxel = (kind: FineCastleKind) => {
      const placement = resolveSmartPlacement(
        { x: hit.x, y: hit.y, z: hit.z },
        {
          type: fineKindToHitObjectType(hitFineCastleKind),
          id: hitFineCastleId ?? undefined,
        },
        fineKindToNodeShapeType(kind),
        (x, z) => this.getTerrainGroundY(x, z),
      );
      if (placement.mode === 'insert_in_wall' && placement.splitWallId) {
        return this.insertNodeAndSplitWall(
          kind,
          placement.splitWallId,
          placement.finalPos.x,
          placement.finalPos.y,
          placement.finalPos.z,
          rotY,
          this.placeScale,
        );
      }
      if (placement.mode === 'stack_on_top') {
        const tris = this.addFineCastleStamp(
          kind,
          placement.finalPos.x,
          placement.finalPos.y,
          placement.finalPos.z,
          rotY,
          this.placeScale,
          2,
          undefined,
          undefined,
          true,
        );
        if (tris > 0) this.showToast('Menara ditumpuk rapi di atas menara!');
        return tris;
      }
      if (this.findOverlappingFineCastle(kind, hit.x, hit.z, 0.72)) {
        this.showToast('Sudah ada bangunan serupa tepat di titik ini.');
        return 0;
      }
      return this.addFineCastleStamp(kind, hit.x, baseY, hit.z, rotY, this.placeScale, 1);
    };

    if (tool === 'tower') {
      changed = tryStampVoxel('tower');
    } else if (tool === 'square_tower') {
      changed = tryStampVoxel('square_tower');
    } else if (tool === 'wall') {
      changed = tryStampVoxel('wall');
    } else if (tool === 'arch') {
      changed = tryStampVoxel('castle_gate');
    } else if (tool === 'dome') {
      changed = tryStampVoxel('sand_dome');
    } else if (tool === 'pyramid') {
      changed = tryStampVoxel('sand_pyramid');
    } else if (tool === 'cone_spire') {
      changed = tryStampVoxel('cone_spire');
    } else if (tool === 'bucket') {
      changed = tryStampVoxel('bucket');
    } else if (tool === 'scoop') {
      const scoopR = 0.62;
      changed = this.voxelSand.scoopSoft(hit.x, hit.y, hit.z, scoopR, 0.36);
      this.fineCastleStamps.forEach(({ stamp }) => {
        changed += stamp.scoopSoft(hit.x, hit.y, hit.z, scoopR, 0.48);
      });
      this.rebuildDirtyFineCastleStamps(8);
      if (this.voxelSand.isFullTerrain()) {
        // Single unified 3D voxel terrain: no dual heightfield carving or mismatch!
        this.applyBurialDeltaCircle(hit.x, hit.z, scoopR * 1.15, -0.14);
        if (hit.y <= this.metrics.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset + 0.25) {
          this.paintWetnessCircle(hit.x, hit.z, scoopR * 1.25, 0.42);
        }
      } else {
        const dyFloor = Math.max(0, hit.y - baseY);
        if (dyFloor < scoopR) {
          const floorR = Math.sqrt(Math.max(0.10, scoopR * scoopR - dyFloor * dyFloor));
          const depth = -0.075 * (floorR / scoopR);
          this.sculptTerrainCircle(hit.x, hit.z, floorR, depth);
          this.relaxSandAngleOfRepose(0.26, 0.24);
          this.voxelSand.refreshFloorBaseLocal(hit.x, hit.z, floorR, true);
          this.updateBeachGeometryFromErosion();
          if (hit.y <= this.metrics.waterLevel + this.seaLevelOffset + 0.25) {
            this.paintWetnessCircle(hit.x, hit.z, floorR * 1.25, 0.42);
          }
        }
      }
    } else if (tool === 'deposit') {
      changed = this.voxelSand.depositSoft(hit.x, hit.y, hit.z, 0.56, 0.38, true);
      this.fineCastleStamps.forEach(({ stamp }) => {
        changed += stamp.depositSoft(hit.x, hit.y, hit.z, 0.56, 0.42);
      });
      this.rebuildDirtyFineCastleStamps(8);
      if (this.voxelSand.isFullTerrain()) {
        this.applyBurialDeltaCircle(hit.x, hit.z, 0.72, 0.14);
      }
    } else if (tool === 'sprayer') {
      // Moisture sprayer: dampens sand visually AND hardens DrySand -> cohesive WetSand!
      this.paintWetnessCircle(hit.x, hit.z, 1.05, 0.58);
      const upgraded = this.voxelSand.dampAndReinforceSphere(hit.x, hit.y, hit.z, 0.95);
      this.spawnBurst(hit.x, hit.y + 0.35, hit.z, 0xbae6fd, 6);
      this.audio.playPropPlace('water');
      if (upgraded > 0) changed = upgraded;
    } else if (tool === 'rake') {
      const dx = this.hasLastRake ? hit.x - this.lastRakeX : 1;
      const dz = this.hasLastRake ? hit.z - this.lastRakeZ : 0;
      const dLen = Math.hypot(dx, dz);
      const dirX = dLen > 0.08 ? dx / dLen : 1;
      const dirZ = dLen > 0.08 ? dz / dLen : 0;
      this.lastRakeX = hit.x;
      this.lastRakeZ = hit.z;
      this.hasLastRake = true;
      changed = this.voxelSand.applyRakeGrooves(hit.x, hit.z, dirX, dirZ, 1.02, 0.065);
    }

    if (changed > 0) {
      if (this.pendingVoxelUndo) {
        this.undoStack.push(this.pendingVoxelUndo);
        if (this.undoStack.length > 24) this.undoStack.shift();
        this.redoStack.length = 0;
        this.pendingVoxelUndo = null;
      }
      if (tool !== 'sprayer') {
        this.rebuildDirtyVoxelChunks(32);
        if (this.voxelSand.isFullTerrain()) {
          this.sandErosionDirty = true;
          this.updateBeachGeometryFromErosion();
        }
      }
      const isScoop = tool === 'scoop';
      if (tool === 'sprayer') {
        // Mist burst and splash SFX already triggered above.
      } else if (tool === 'rake') {
        this.spawnSandDust(hit.x, hit.y + 0.12, hit.z, 0.72, 3);
        this.audio.playScoop(false);
      } else {
        this.spawnSandDust(hit.x, hit.y + 0.18, hit.z, isScoop ? 0.68 : 1.05, isScoop ? 5 : 8);
        this.spawnSandClumps(hit.x, hit.y + 0.28, hit.z, isScoop ? 4 : 6, isScoop ? 2.2 : 1.8);
        if (isScoop) {
          this.audio.playScoop(false);
        } else if (tool === 'deposit') {
          this.audio.playScoop(true);
        } else {
          this.audio.playPlace();
        }
      }
      if (!this.isVoxelDragging) {
        this.persistAutoSave();
        this.emitHud();
      }
    } else if (!this.isVoxelDragging) {
      this.pendingVoxelUndo = null;
    }
  }

  private updateVoxelSand(dt: number): void {
    if (!this.voxelSand) return;
    if (this.mats.sandWorldUniforms?.uWaterLevel) {
      this.mats.sandWorldUniforms.uWaterLevel.value =
        this.metrics.waterLevel + this.seaLevelOffset + this.currentLunarTideOffset;
    }
    if (this.phase === 'paused') return;
    // Cozy mode toggle: turn off environmental erosion (wind/rain/wave/slump/shard weathering)
    // while keeping gravity collapse so scooped-under walls still drop realistically!
    if (!this.erosionEnabled) {
      if (this.voxelSand.hasAnyEdits()) {
        this.voxelStepAccum += dt;
        if (this.voxelStepAccum >= 0.12) {
          this.voxelStepAccum = 0;
          const fall = this.voxelSand.resolveFloatingSandFall(220);
          if (fall.moved > 0 && fall.fallenPositions.length > 0) {
            const samplePos = fall.fallenPositions[Math.floor(Math.random() * fall.fallenPositions.length)];
            const fMat = this.voxelSand.getMaterialAt(samplePos[0], samplePos[1], samplePos[2]);
            this.spawnSandClumps(samplePos[0], samplePos[1], samplePos[2], 3, 1.4, fMat, DEFAULT_MACRO_SPAWN_CHANCE);
            this.spawnSandDust(samplePos[0], samplePos[1] - 0.1, samplePos[2], 0.55, 3);
          }
        }
      }
      if (this.voxelSand.hasDirtyChunks()) {
        this.rebuildDirtyVoxelChunks(24);
        if (this.voxelSand.isFullTerrain()) {
          this.updateBeachGeometryFromErosion();
        }
      }
      return;
    }

    // Gentle aeolian wind sand drift across dry upper beach during strong sustained winds
    if (this.voxelSand.isFullTerrain() && this.windStrength > 0.72 && this.rainIntensity < 0.25) {
      this.aeolianTimer += dt;
      if (this.aeolianTimer >= 0.85) {
        this.aeolianTimer = 0;
        const m = this.metrics;
        const wx = (Math.random() - 0.5) * (m.width * 0.72);
        const wz = m.keepZ + 1.2 + Math.random() * Math.max(2, m.shoreZ - m.keepZ - 2.4);
        const windFactor = this.voxelSand.getSurfaceWindFactor(wx, wz);
        if (this.sampleSandWetness(wx, wz) < 0.2 && windFactor > 0.05) {
          const driftMag = Math.min(0.032, (this.windStrength - 0.65) * 0.035) * windFactor;
          this.voxelSand.applyFloorDeltaCircle(wx, wz, 1.05, -driftMag);
          const leeX = THREE.MathUtils.clamp(wx + this.windVecX * 1.35, -m.halfW + 1.0, m.halfW - 1.0);
          const leeZ = THREE.MathUtils.clamp(wz + this.windVecZ * 1.35, m.keepZ + 0.8, m.shoreZ - 0.6);
          this.voxelSand.applyFloorDeltaCircle(leeX, leeZ, 1.05, driftMag * 0.85);
          this.applyBurialDeltaCircle(leeX, leeZ, 1.15, driftMag * 1.6);
        }
      }
    }

    if (!this.voxelSand.hasAnyEdits() && this.fineCastleStamps.size === 0) return;

    this.voxelStepAccum += dt;
    if (this.voxelStepAccum >= 0.09) {
      this.voxelStepAccum = 0;

      const wetSampler = (wx: number, wz: number) => this.sampleSandWetness(wx, wz);

      // 1) Automatic thin-shard & paper-thin bridge collapse with wet-sand cohesion & mass transfer
      const shards = this.voxelSand.collapseThinShards(3, 0.20, wetSampler);
      if (shards.collapsed > 0 && shards.collapsedPositions.length > 0) {
        const sp = shards.collapsedPositions[Math.floor(Math.random() * shards.collapsedPositions.length)];
        const sMat = this.voxelSand.getMaterialAt(sp[0], sp[1], sp[2]);
        this.spawnSandClumps(sp[0], sp[1], sp[2], 2, 1.2, sMat, DEFAULT_MACRO_SPAWN_CHANCE);
        this.spawnSandDust(sp[0], sp[1], sp[2], 0.42, 2);
      }

      // 2) Structural support + Vertical Sand Fall (no floating castle islands when undercut!)
      const fall = this.voxelSand.resolveFloatingSandFall(260);
      if (fall.moved > 0 && fall.fallenPositions.length > 0) {
        const samplePos = fall.fallenPositions[Math.floor(Math.random() * fall.fallenPositions.length)];
        const fMat = this.voxelSand.getMaterialAt(samplePos[0], samplePos[1], samplePos[2]);
        this.spawnSandClumps(samplePos[0], samplePos[1], samplePos[2], 3, 1.4, fMat, DEFAULT_MACRO_SPAWN_CHANCE);
        this.spawnSandDust(samplePos[0], samplePos[1] - 0.1, samplePos[2], 0.55, 3);
      }

      // 3) Local angle-of-repose settling with real wetness cohesion (extra relaxation during tsunami/flood/waves)
      const isExtreme =
        this.scenario === 'tsunami' || this.scenario === 'flood' || this.tsunamiPhase === 'surge';
      this.voxelSand.stepAngleOfRepose(isExtreme ? 7 : 4, isExtreme ? 0.32 : 0.2, wetSampler);

      // 4) True top-surface mass-conserving rain melting & base-flaring slump
      const overflowCap = isExtreme ? 28 : 20;
      const overflowDeposits: Array<{ x: number; z: number; mass: number }> = [];
      const queueOverflow = (wx: number, wz: number, mass: number) => {
        if (overflowDeposits.length < overflowCap && mass > 0.0005) {
          overflowDeposits.push({ x: wx, z: wz, mass });
        }
      };
      if (this.rainIntensity > 0.12) {
        this.voxelSand.erodeRainSurface(this.rainIntensity, 110, {
          conserveMass: true,
          onOverflowDeposit: queueOverflow,
        });
      }

      // 5) Waterline submergence erosion: strictly require REAL open fluid depth + sweep sand down-current!
      const stormEnergy = Math.max(0, this.oceanChop - 0.55) * 0.022 + (this.waves.length > 0 ? 0.028 : 0);
      const waveRate = 0.009 + stormEnergy;
      const driftX = THREE.MathUtils.clamp(this.windVecX * 1.15, -1, 1);
      const driftZ = this.waves.length > 0 ? -0.45 : 0.85;
      const sub = this.voxelSand.erodeSubmerged(
        (wx, wz) => {
          if (this.fluidGrid) {
            const fs = this.fluidGrid.sampleInto(wx, wz, _fluidSample);
            if (fs.depth < 0.025) return -999;
            return fs.surfaceY;
          }
          const wy = this.waterHeightAt(wx, wz, this.elapsed);
          const gy = this.effectiveGroundY(wx, wz);
          return wy > gy + 0.025 ? wy : -999;
        },
        isExtreme ? waveRate * 2.2 : waveRate,
        isExtreme ? 380 : 280,
        {
          conserveMass: true,
          driftX,
          driftZ,
          onOverflowDeposit: queueOverflow,
        },
      );
      if (sub.eroded > 0 && sub.hitPositions.length > 0) {
        const hp = sub.hitPositions[0];
        const hm = sub.hitMaterials[0] ?? VoxelMaterial.WetSand;
        this.paintWetnessCircle(hp[0], hp[2], 0.9, 0.26);
        if (Math.random() < 0.6) {
          this.spawnSandDust(hp[0], hp[1], hp[2], 0.45, 2);
          this.spawnSandClumps(hp[0], hp[1] + 0.06, hp[2], 2, 1.1, hm, DEFAULT_MACRO_SPAWN_CHANCE);
        }
      }

      // Also rain-melt & wave-erode fine sandcastle stamps scaled by real hydrodynamic waveEnergy = depth * speed²!
      if (this.fineCastleStamps.size > 0) {
        const waterSampler = (wx: number, wz: number) => {
          if (this.fluidGrid) {
            const fs = this.fluidGrid.sampleInto(wx, wz, _fluidSample);
            if (fs.depth < 0.025) return -999;
            return fs.surfaceY;
          }
          const wy = this.waterHeightAt(wx, wz, this.elapsed);
          const gy = groundHeightAt(wx, wz, this.metrics, this.landscape);
          return wy > gy + 0.025 ? wy : -999;
        };
        this.fineCastleStamps.forEach(({ stamp }) => {
          if (this.rainIntensity > 0.16) {
            stamp.erodeRainSurface(this.rainIntensity * 0.45, 28, {
              conserveMass: true,
              onOverflowDeposit: queueOverflow,
            });
          }
          let damageFactor = isExtreme ? 2.4 : 1.0;
          if (this.fluidGrid) {
            const fs = this.fluidGrid.sampleInto(stamp.recipe.wx, stamp.recipe.wz, _fluidSample);
            damageFactor = computeWaveEnergyDamageFactor(fs.depth, Math.hypot(fs.vx, fs.vz), isExtreme);
          }
          stamp.erodeSubmerged(waterSampler, waveRate * 0.7 * damageFactor, isExtreme ? 96 : 42, {
            conserveMass: true,
            driftX,
            driftZ,
            onOverflowDeposit: queueOverflow,
          });
        });
        this.rebuildDirtyFineCastleStamps(isExtreme ? 6 : 3);
      }

      // Deposit slumped/washed overflow sand widely & gently onto the main beach terrain so jagged spikes never form!
      if (this.voxelSand.isFullTerrain() && overflowDeposits.length > 0) {
        for (const dep of overflowDeposits) {
          this.voxelSand.applyFloorDeltaCircle(dep.x, dep.z, 1.35, Math.min(0.016, dep.mass * 0.14));
        }
      }
      if (this.voxelSand.isFullTerrain() && (isExtreme || this.waves.length > 0)) {
        this.relaxSandAngleOfRepose(0.1, isExtreme ? 0.55 : 0.28);
      }

      if (this.voxelSand.hasDirtyChunks()) {
        this.rebuildDirtyVoxelChunks(24);
        this.fluidObstacleDirty = true;
        if (this.voxelSand.isFullTerrain()) {
          this.updateBeachGeometryFromErosion();
        }
      }
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private microDetailAccum = 0;

  private tick = (): void => {
    if (this.disposed) return;
    const rawDelta = this.clock.getDelta();
    const dt = Math.min(rawDelta, 0.05);
    this.elapsed += dt;

    this.updateAtmosphere(dt);
    this.updateLivingWorld(dt);
    this.updateWavesAndCombat(dt);
    this.updateVoxelSand(dt);

    // Late-spawned actors (fauna, debris, explorer props) receive PBR micro-detail too
    this.microDetailAccum += dt;
    if (this.microDetailAccum >= 1.5) {
      this.microDetailAccum = 0;
      applyMicroDetail(this.scene);
    }

    this.renderScene();

    this.hudEmitAccum += dt;
    if (
      this.hudEmitAccum >= 0.1 &&
      (this.phase === 'wave' || this.worldLabels.length > 0 || this.toastTimer > 0)
    ) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    // Gentle optional adaptive resolution guard (never removes objects, shadows, or particles!)
    if (!this.isSoftwareGl && this.graphics.adaptiveFps && !document.hidden && rawDelta > 0 && rawDelta < 0.25) {
      this.fpsFrameCount++;
      this.fpsAccumTime += rawDelta;
      if (this.fpsFrameCount >= 60) {
        const avgFps = this.fpsFrameCount / Math.max(0.01, this.fpsAccumTime);
        this.fpsFrameCount = 0;
        this.fpsAccumTime = 0;
        if (avgFps < 32) {
          this.fpsLowWindows++;
          this.fpsHighWindows = 0;
          if (this.fpsLowWindows >= 2 && this.adaptiveDprScale > 0.72) {
            this.adaptiveDprScale = Math.max(0.72, Math.round((this.adaptiveDprScale - 0.14) * 100) / 100);
            this.renderer.setPixelRatio(this.getTargetPixelRatio());
            this.syncComposerSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
            this.fpsLowWindows = 0;
          }
        } else if (avgFps > 52) {
          this.fpsHighWindows++;
          this.fpsLowWindows = 0;
          if (this.fpsHighWindows >= 3 && this.adaptiveDprScale < 1.0) {
            this.adaptiveDprScale = Math.min(1.0, Math.round((this.adaptiveDprScale + 0.14) * 100) / 100);
            this.renderer.setPixelRatio(this.getTargetPixelRatio());
            this.syncComposerSize(this.container.clientWidth || window.innerWidth, this.container.clientHeight || window.innerHeight);
            this.fpsHighWindows = 0;
          }
        } else {
          this.fpsLowWindows = 0;
          this.fpsHighWindows = 0;
        }
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public getAssetThumbnail(kind: BuildableKind): string | null {
    if (this.disposed || !this.mats) return null;
    if (!this.thumbGen) {
      this.thumbGen = new AssetThumbnailGenerator(this.mats);
    }
    return this.thumbGen.get(kind);
  }

  public dispose(): void {
    this.flushAutoSaveNow();
    this.disposed = true;
    this.container.parentElement?.style.removeProperty('--diorama-focus');
    this.thumbGen?.dispose();
    this.thumbGen = null;
    for (const tex of this.plaqueTextures) tex.dispose();
    this.plaqueTextures = [];
    this.disposeVoxelSand();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('scroll', this.boundScroll);
    document.removeEventListener('visibilitychange', this.boundVisibilityChange);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
    document.removeEventListener('pointerlockerror', this.boundPointerLockError);
    document.removeEventListener('mousemove', this.boundMouseMoveLocked);
    window.removeEventListener('pagehide', this.boundPageHide);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    this.releasePointerLock();
    this.explorer.dispose();
    if (this.girlChar) {
      disposeNaturalCharacter(this.girlChar);
      this.scene.remove(this.girlChar.root);
      this.girlChar = null;
    }
    if (this.girlChar2) {
      disposeNaturalCharacter(this.girlChar2);
      this.scene.remove(this.girlChar2.root);
      this.girlChar2 = null;
    }
    if (this.boyChar) {
      disposeNaturalCharacter(this.boyChar);
      this.scene.remove(this.boyChar.root);
      this.boyChar = null;
    }
    if (this.friendChar) {
      disposeNaturalCharacter(this.friendChar);
      this.scene.remove(this.friendChar.root);
      this.friendChar = null;
    }
    this.surfboardRider = null;
    this.npcInCastle.clear();
    this.trailingWaveQueue = [];
    this.npcBubbles.forEach((sp) => (sp.material as THREE.Material).dispose());
    this.npcBubbles.clear();
    this.bubbleTextures.forEach((tex) => tex.dispose());
    this.bubbleTextures.clear();

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('pointerdown', this.boundPointerDown);
      canvas.removeEventListener('pointermove', this.boundPointerMove);
      canvas.removeEventListener('pointerup', this.boundPointerUp);
      canvas.removeEventListener('pointercancel', this.boundPointerUp);
      canvas.removeEventListener('dblclick', this.boundDblClick);
      canvas.removeEventListener('wheel', this.boundWheel);
      canvas.removeEventListener('webglcontextlost', this.boundContextLost);
      canvas.removeEventListener('webglcontextrestored', this.boundContextRestored);
      this.composer?.dispose();
      this.composer = null;
      this.tiltShiftHPass = null;
      this.tiltShiftVPass = null;
      this.tiltShiftH2Pass = null;
      this.tiltShiftV2Pass = null;
      this.renderer.dispose();
      if (canvas.parentElement === this.container) {
        this.container.removeChild(canvas);
      }
    }

    this.clearActiveCombat();
    this.clearCollectibles();
    this.clearFreeProps();
    this.clearBucketAnims();
    this.clearWaterRipples();
    this.clearPuddles();
    for (const mat of this.rippleMatPool) mat.dispose();
    this.rippleMatPool = [];
    for (const mat of this.puddleMatPool) mat.dispose();
    this.puddleMatPool = [];
    this.clearPlacedVisuals();
    if (this.shovelMesh) {
      this.scene.remove(this.shovelMesh);
      this.disposeSubtree(this.shovelMesh);
    }
    if (this.worldRoot) this.disposeSubtree(this.worldRoot);
    if (this.tileOutlinesGroup) this.disposeSubtree(this.tileOutlinesGroup);
    if (this.previewRing) {
      this.previewRing.geometry.dispose();
      (this.previewRing.material as THREE.Material).dispose();
    }
    if (this.selectionRing) {
      this.dioramaRoot.remove(this.selectionRing);
      this.selectionRing.geometry.dispose();
      (this.selectionRing.material as THREE.Material).dispose();
      this.selectionRing = null;
    }
    if (this.buildingGizmo) {
      this.dioramaRoot.remove(this.buildingGizmo.root);
      this.buildingGizmo.dispose();
      this.buildingGizmo = null;
    }
    if (this.draftWallGhost) {
      this.dioramaRoot.remove(this.draftWallGhost.root);
      this.draftWallGhost.dispose();
      this.draftWallGhost = null;
    }
    this.clearBeachTrash();
    this.controls?.dispose();
    this.textures?.dispose();
    this.wetTexture?.dispose();
    this.grassTuftGeo?.dispose();
    this.seagrassTuftGeo?.dispose();
    this.seabedCoralGeo?.dispose();
    this.subRockGeo?.dispose();
    this.seabedCoralMat?.dispose();
    this.subRockMat?.dispose();
    this.skyMat?.dispose();
    this.starsMat?.dispose();
    this.seasonalMat?.dispose();
    if (this.ambientMotes) {
      this.dioramaRoot.remove(this.ambientMotes);
      this.ambientMotes.geometry.dispose();
      this.ambientMotes = null;
    }
    this.ambientMoteMat?.dispose();
    this.ambientMoteMat = null;
    for (const fp of this.footprints) {
      this.dioramaRoot.remove(fp.mesh);
      fp.mat.dispose();
    }
    this.footprints = [];
    this.footprintGeo.dispose();
    this.rainGeo?.dispose();
    this.rainMat?.dispose();
    this.rainLines = null;
    this.windGeo?.dispose();
    this.windMat?.dispose();
    this.windLines = null;
    for (const p of this.particles) p.mat.dispose();
    this.particles = [];
    for (const pooled of this.particlePool) pooled.mat.dispose();
    this.particlePool = [];
    this.mats?.dispose();
    this.beachMat?.dispose();
    this.strataMat?.dispose();
    this.waterTopMat?.dispose();
    this.waterGlassMat?.dispose();
    this.foamMat?.dispose();
    this.foamBackMat?.dispose();
    if (this.pendingWaterHudTimer !== null) {
      window.clearTimeout(this.pendingWaterHudTimer);
      this.pendingWaterHudTimer = null;
    }
    this.rimLineMat?.dispose();
    this.rimLineMat = null;
    this.pebMat?.dispose();
    this.pebMat = null;
    this.causticsMat?.dispose();
    this.sunDiscMat?.dispose();
    this.sunGlowMat?.dispose();
    this.clumpGeo.dispose();
    this.debrisGeo.dispose();
    this.plankGeo.dispose();
    this.brickGeo.dispose();
    this.fabricGeo.dispose();
    this.plasticGeo.dispose();
    this.brickTrashMat.dispose();
    this.stoneTrashMat.dispose();
    this.woodTrashMat.dispose();
    this.plasticTrashMat.dispose();
    this.fabricTrashMat.dispose();
    this.rippleGeo.dispose();
    this.puddleGeo.dispose();
    this.foamCollarGeo.dispose();
    this.shadowBlobGeo.dispose();
    this.projGeo.dispose();
    this.projMat.dispose();
    this.audio.dispose();
  }
}

export { isWallConnectable, isBreakwaterConnectable, isPierConnectable };
