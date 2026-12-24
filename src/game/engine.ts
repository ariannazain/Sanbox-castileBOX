import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CoastalAudio } from './audio';
import {
  createBuildableMesh,
  createCloudMesh,
  createCoastalShrubMesh,
  createCollapsedMoundMesh,
  createCollectibleMesh,
  createCrabMesh,
  createCurvedGrassTuftGeo,
  createLighthouse,
  createLooseShorePropMesh,
  createMainKeepMesh,
  createPalmTree,
  createSailboat,
  createSeagullMesh,
  createSharedMaterials,
  createSmoothRockGeo,
  type BuildableVisual,
  type CrabVisual,
  type MeltAttachment,
  type PalmVisual,
  type SeagullVisual,
  type SharedMaterials,
  type WetPropMaterial,
} from './models';
import {
  buildSnapshot,
  clearAutoSnapshot,
  loadAutoSnapshot,
  loadSlotSnapshot,
  saveAutoSnapshot,
  saveSlotSnapshot,
} from './storage';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import {
  BUILD_CATALOG,
  COLLECTIBLE_REWARDS,
  SAND_PALETTES,
  SEA_STATE_LABELS,
  SEA_STATE_PRESETS,
  SEASON_PALETTES,
  TIME_PALETTES,
  TOOL_UPGRADES,
  WAVE_POWER_LABELS,
  WAVE_POWER_ORDER,
  WAVE_POWER_PRESETS,
  computeGridMasks,
  createInitialGrid,
  clampCustomDims,
  getDioramaMetrics,
  pickRandomCollapseStyle,
  getEffectiveCost,
  getMaxHpForKind,
  getToolUpgradeCost,
  groundHeightAt,
  isBreakwaterConnectable,
  isWallConnectable,
  type ActiveSeaState,
  type ActiveWavePower,
  type BuildableKind,
  type CollectibleKind,
  type CrabKind,
  type DioramaMetrics,
  type DioramaSize,
  type FloatingCallout,
  type GameMode,
  type GamePhase,
  type GridCellState,
  type HudSnapshot,
  type InteractionTool,
  type Lushness,
  type SandPaletteId,
  type SaveSnapshot,
  type SeaStateMode,
  type Season,
  type TimeOfDay,
  type ToolLevels,
  type WavePowerMode,
} from './types';

// Pre-allocated reusable math helpers outside render loop
const _v3 = new THREE.Vector3();
const _v3b = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _color2 = new THREE.Color();
const _mouse = new THREE.Vector2();

interface PlacedRecord {
  cellId: string;
  visual: BuildableVisual;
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

const WAVE_BODY_ROWS = 10;
const EROSION_GRID_SIZE = 32;

interface StrataWallRef {
  geo: THREE.BufferGeometry;
  pts: Array<[number, number]>;
}

interface WaveSurgeEntity {
  id: number;
  cols: number;
  width: number;
  isBig: boolean;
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
  mesh: THREE.Mesh;
  foamMesh: THREE.Mesh;
  leftCapMesh: THREE.Mesh;
  rightCapMesh: THREE.Mesh;
  group: THREE.Group;
  bodyGeo: THREE.PlaneGeometry;
  foamGeo: THREE.PlaneGeometry;
  leftCapGeo: THREE.BufferGeometry;
  rightCapGeo: THREE.BufferGeometry;
  bodyMat: THREE.MeshPhysicalMaterial;
  foamMat: THREE.MeshBasicMaterial;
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
  wetUniforms?: {
    uWet: { value: number };
    uWetHeight: { value: number };
    uStain: { value: number };
    uErosion: { value: number };
    uMeltMode: { value: number };
    uSeed: { value: number };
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
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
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

  // Dynamic sky & atmosphere
  private skyMat!: THREE.ShaderMaterial;
  private sunLight!: THREE.DirectionalLight;
  private sunDiscMesh!: THREE.Mesh;
  private sunDiscMat!: THREE.MeshBasicMaterial;
  private sunGlowMesh!: THREE.Mesh;
  private sunGlowMat!: THREE.MeshBasicMaterial;
  private hemiLight!: THREE.HemisphereLight;
  private rimLight!: THREE.DirectionalLight;
  private fog!: THREE.FogExp2;
  private starsPoints!: THREE.Points;
  private starsMat!: THREE.PointsMaterial;
  private seasonalPoints!: THREE.Points;
  private seasonalMat!: THREE.PointsMaterial;
  private seasonalVelocities: Float32Array = new Float32Array(0);
  private clouds: Array<{ mesh: THREE.Group; shadow: THREE.Mesh; speed: number; baseX: number }> = [];
  private seagulls: SeagullVisual[] = [];

  // Rebuildable volumetric diorama root (static world isolated in worldRoot for safe disposal)
  private dioramaRoot!: THREE.Group;
  private worldRoot!: THREE.Group;
  private sharedMatSet = new Set<THREE.Material>();
  private sharedGeoSet = new Set<THREE.BufferGeometry>();
  private metrics: DioramaMetrics = getDioramaMetrics('medium');
  private beachGeo!: THREE.PlaneGeometry;
  private beachMat!: THREE.MeshStandardMaterial;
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
  private sailboat!: THREE.Group;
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
  private lighthouseBeam!: THREE.Group;
  private lighthouseLight!: THREE.PointLight;
  private lighthouseSpot!: THREE.SpotLight;
  private keepFlags: THREE.Mesh[] = [];
  private keepLanternLight!: THREE.PointLight;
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
  private seaCycleTime = 0;
  private oceanChop = 0;
  private ambientSwashTimer = 5.5;
  private puddleSpawnTimer = 3.8;
  private puddles: PuddleEntity[] = [];

  // Dynamic beach sand erosion heightfield (positive values = meters carved down from baseline)
  private sandErosion = new Float32Array(EROSION_GRID_SIZE * EROSION_GRID_SIZE);
  private sandErosionDirty = false;
  private sandErosionAccum = 0;

  // Dynamic real-time sand wetness canvas map (128x128)
  private readonly wetSize = 128;
  private wetBuffer = new Float32Array(128 * 128);
  private wetCanvas!: HTMLCanvasElement;
  private wetCtx!: CanvasRenderingContext2D;
  private wetImgData!: ImageData;
  private wetTexture!: THREE.CanvasTexture;
  private wetAccum = 0;
  // 1D encoded shoreline profile texture (RGBA8 universally supported on WebGL2!)
  private readonly shoreSamples = 32;
  private shoreData = new Uint8Array(32 * 4);
  private shoreTex!: THREE.DataTexture;
  private ambientLapTimer = 0.6;
  private beachUniforms = {
    uWetMap: { value: null as THREE.Texture | null },
    uBoxMin: { value: new THREE.Vector2(-12, -12) },
    uBoxSize: { value: new THREE.Vector2(24, 24) },
  };
  private waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.4) },
    uSunColor: { value: new THREE.Color(0xfff6e3) },
    uShallowColor: { value: new THREE.Color(0x4ed1e6) },
    uMidColor: { value: new THREE.Color(0x1388a8) },
    uDeepColor: { value: new THREE.Color(0x072c4d) },
    uChop: { value: 0.0 },
    uFoamScale: { value: 0.72 },
    uSeaLevel: { value: 0.06 },
    uWaterBaseY: { value: 0.14 },
    uMaxZ: { value: 12.0 },
    uShoreZ: { value: 3.0 },
    uShoreTex: { value: null as THREE.Texture | null },
    uBoxMin: { value: new THREE.Vector2(-12, -12) },
    uBoxSize: { value: new THREE.Vector2(24, 24) },
    uBeamPos: { value: new THREE.Vector3(0, 5, 0) },
    uBeamDir: { value: new THREE.Vector3(0, -0.3, 1) },
    uBeamIntensity: { value: 0.0 },
  };

  // Instanced living flora/props
  private grassTuftGeo: THREE.BufferGeometry | null = null;
  private grassInstanced: THREE.InstancedMesh | null = null;
  private grassData: GrassBladeData[] = [];
  private pebInstanced: THREE.InstancedMesh | null = null;
  private pebData: PebbleInstanceData[] = [];
  private seaweedInstanced: THREE.InstancedMesh | null = null;
  private seaweedData: SeaweedData[] = [];

  // Build grid & preview
  private previewGroup!: THREE.Group;
  private previewRing!: THREE.Mesh;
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
  private waterRipples: WaterRippleEntity[] = [];
  private worldLabels: FloatingWorldLabel[] = [];
  private nextEntityId = 1;

  private clumpGeo = createSmoothRockGeo(0.17, 7);
  private debrisGeo = new THREE.BoxGeometry(0.16, 0.09, 0.14);
  private rippleGeo = new THREE.RingGeometry(0.28, 0.42, 24);
  private puddleGeo = new THREE.PlaneGeometry(1, 1);
  private foamCollarGeo = new THREE.PlaneGeometry(1, 1);
  private projGeo = new THREE.SphereGeometry(0.17, 10, 10);
  private projMat = new THREE.MeshStandardMaterial({
    color: 0xe8f9ff,
    emissive: 0x3ba8c7,
    emissiveIntensity: 0.45,
    roughness: 0.15,
  });

  // Game state
  private mode: GameMode = 'sandbox';
  private dioramaSize: DioramaSize = 'medium';
  private customCols = 12;
  private customRows = 8;
  private lushness: Lushness = 'lush';
  private sandPalette: SandPaletteId = 'tropical';
  private phase: GamePhase = 'idle';
  private coins = 180;
  private wave = 1;
  private bestWave = 1;
  private keepHp = 260;
  private maxKeepHp = 260;
  private season: Season = 'summer';
  private timeOfDay: TimeOfDay = 'noon';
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
  private boundPointerMove!: (e: PointerEvent) => void;
  private boundPointerUp!: (e: PointerEvent) => void;
  private boundContextLost!: (e: Event) => void;
  private boundContextRestored!: () => void;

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
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2(TIME_PALETTES.noon.fogColor, TIME_PALETTES.noon.fogDensity);
    this.scene.fog = this.fog;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.25, 190);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = true;
    this.controls.panSpeed = 0.65;
    this.controls.addEventListener('start', () => {
      this.idleOrbitActive = false;
    });

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createSharedMaterials(this.textures, this.isSoftwareGl);

    // Setup 128x128 dynamic sand wetness map updated from rolling waves
    this.wetCanvas = document.createElement('canvas');
    this.wetCanvas.width = this.wetSize;
    this.wetCanvas.height = this.wetSize;
    this.wetCtx = this.wetCanvas.getContext('2d')!;
    this.wetImgData = this.wetCtx.createImageData(this.wetSize, this.wetSize);
    this.wetTexture = new THREE.CanvasTexture(this.wetCanvas);
    this.wetTexture.wrapS = THREE.ClampToEdgeWrapping;
    this.wetTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.wetTexture.minFilter = THREE.LinearFilter;
    this.wetTexture.magFilter = THREE.LinearFilter;
    this.beachUniforms.uWetMap.value = this.wetTexture;

    this.shoreTex = new THREE.DataTexture(this.shoreData, this.shoreSamples, 1, THREE.RGBAFormat);
    this.shoreTex.minFilter = THREE.LinearFilter;
    this.shoreTex.magFilter = THREE.LinearFilter;
    this.shoreTex.wrapS = THREE.ClampToEdgeWrapping;
    this.shoreTex.wrapT = THREE.ClampToEdgeWrapping;
    this.shoreTex.needsUpdate = true;
    this.waterUniforms.uShoreTex.value = this.shoreTex;

    this.rippleGeo.rotateX(-Math.PI / 2);
    this.puddleGeo.rotateX(-Math.PI / 2);
    this.foamCollarGeo.rotateX(-Math.PI / 2);

    this.beachMat = new THREE.MeshStandardMaterial({
      map: this.textures.sandColor,
      normalMap: this.textures.sandNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughnessMap: this.textures.sandRoughness,
      color: SEASON_PALETTES.summer.sandTint,
      vertexColors: true,
      roughness: 0.96,
      metalness: 0.0,
    });
    this.beachMat.onBeforeCompile = (shader) => {
      shader.uniforms.uWetMap = this.beachUniforms.uWetMap;
      shader.uniforms.uBoxMin = this.beachUniforms.uBoxMin;
      shader.uniforms.uBoxSize = this.beachUniforms.uBoxSize;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vSandWorldPos;')
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvSandWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D uWetMap;\nuniform vec2 uBoxMin;\nuniform vec2 uBoxSize;\nvarying vec3 vSandWorldPos;',
        )
        .replace('void main() {', 'void main() {\n  float dynWet = 0.0;')
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           vec2 wetUv = clamp((vSandWorldPos.xz - uBoxMin) / uBoxSize, 0.0, 1.0);
           dynWet = texture2D(uWetMap, wetUv).r;
           // Matte coastal wet sand: cooler dark taupe-brown + subtle thin darker capillary tide rim
           float wetNoise = 0.85 + 0.15 * sin(vSandWorldPos.x * 2.4 + vSandWorldPos.z * 1.9);
           float dampAmt = clamp(dynWet * wetNoise, 0.0, 1.0);
           float rimLine = smoothstep(0.16, 0.42, dynWet) * (1.0 - smoothstep(0.46, 0.78, dynWet));
           vec3 dampTarget = diffuseColor.rgb * vec3(0.58, 0.55, 0.51);
           float bLuma = dot(dampTarget, vec3(0.299, 0.587, 0.114));
           vec3 smoothed = mix(dampTarget, vec3(bLuma) * vec3(1.02, 0.99, 0.95), dampAmt * 0.22);
           smoothed *= (1.0 - rimLine * 0.14);
           diffuseColor.rgb = mix(diffuseColor.rgb, smoothed, clamp(dampAmt + rimLine * 0.2, 0.0, 1.0));`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
           // Strictly matte-damp coastal sand (0.88) — zero plastic glare
           roughnessFactor = mix(roughnessFactor, 0.88, dynWet);`,
        );
    };
    this.beachMat.customProgramCacheKey = () => 'beach-wet-map-v7';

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
      roughness: 0.2,
      metalness: 0.08,
      clearcoat: 0.34,
      clearcoatRoughness: 0.32,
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
      shader.uniforms.uChop = this.waterUniforms.uChop;
      shader.uniforms.uFoamScale = this.waterUniforms.uFoamScale;
      shader.uniforms.uSeaLevel = this.waterUniforms.uSeaLevel;
      shader.uniforms.uWaterBaseY = this.waterUniforms.uWaterBaseY;
      shader.uniforms.uShoreZ = this.waterUniforms.uShoreZ;
      shader.uniforms.uShoreTex = this.waterUniforms.uShoreTex;
      shader.uniforms.uBoxMin = this.waterUniforms.uBoxMin;
      shader.uniforms.uBoxSize = this.waterUniforms.uBoxSize;
      shader.uniforms.uBeamPos = this.waterUniforms.uBeamPos;
      shader.uniforms.uBeamDir = this.waterUniforms.uBeamDir;
      shader.uniforms.uBeamIntensity = this.waterUniforms.uBeamIntensity;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aDepth;\nuniform float uWaterBaseY;\nvarying vec3 vWaterWorldPos;\nvarying float vWaterDepth;\nvarying float vWaveCrest;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvec4 _wPos = modelMatrix * vec4(transformed, 1.0);\nvWaterWorldPos = _wPos.xyz;\nvWaterDepth = aDepth;\nvWaveCrest = max(0.0, _wPos.y - (uWaterBaseY + 0.06));',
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
           uniform float uChop;
           uniform float uFoamScale;
           uniform float uSeaLevel;
           uniform float uShoreZ;
           uniform sampler2D uShoreTex;
           uniform vec2 uBoxMin;
           uniform vec2 uBoxSize;
           uniform vec3 uBeamPos;
           uniform vec3 uBeamDir;
           uniform float uBeamIntensity;
           varying vec3 vWaterWorldPos;
           varying float vWaterDepth;
           varying float vWaveCrest;`,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _d = max(vWaterDepth, 0.0);
           // Beer-Lambert exponential absorption: crystal aqua shallows -> rich teal -> dark deep sea
           float _absorb = 1.0 - exp(-_d * 1.48);
           vec3 _colShallow = mix(uShallowColor, uMidColor, smoothstep(0.08, 0.85, _d));
           vec3 _colBeer = mix(_colShallow, uDeepColor, pow(clamp(_absorb, 0.0, 1.0), 1.12));
           // Sample live shoreline contour texture for natural lacy breaking surf foam adaptive to sea state!
           float _shoreU = clamp((vWaterWorldPos.x - uBoxMin.x) / max(uBoxSize.x, 0.001), 0.0, 1.0);
           float _shoreNorm = texture2D(uShoreTex, vec2(_shoreU, 0.5)).r;
           float _shoreZLive = uBoxMin.y + _shoreNorm * uBoxSize.y;
           float _distShore = vWaterWorldPos.z - _shoreZLive;
           float _laceA = sin(vWaterWorldPos.x * 2.9 + uTime * 1.3) * cos(vWaterWorldPos.z * 3.4 - uTime * 1.7);
           float _laceB = sin(vWaterWorldPos.x * 6.3 - uTime * 2.1 + vWaterWorldPos.z * 4.7);
           float _laceNoise = clamp(0.62 + 0.28 * _laceA + 0.22 * _laceB, 0.0, 1.15);
           float _fAmp = clamp(uFoamScale + uChop * 0.42, 0.14, 1.65);
           float _shoreFoam = _distShore > -0.18
             ? exp(-pow((_distShore - 0.13) / (0.24 + uFoamScale * 0.16), 2.0)) * (0.24 + _fAmp * 0.36) * _laceNoise
             : 0.0;
           float _surfLine = _distShore > 0.28
             ? exp(-pow((_distShore - (1.05 + max(0.0, uSeaLevel) * 0.8) - sin(vWaterWorldPos.x * 0.55 + uTime * 1.25) * 0.24) / 0.32, 2.0)) * (0.04 + _fAmp * 0.24) * _laceNoise
             : 0.0;
           float _surfLine2 = (_distShore > 1.35 && _fAmp > 0.78)
             ? exp(-pow((_distShore - 2.25 - cos(vWaterWorldPos.x * 0.42 - uTime * 1.05) * 0.28) / 0.38, 2.0)) * ((_fAmp - 0.78) * 0.32) * _laceNoise
             : 0.0;
           float _whitecap = smoothstep(0.11, 0.42, vWaveCrest) * (0.14 + uChop * 0.42) * _laceNoise + _shoreFoam + _surfLine + _surfLine2;
           diffuseColor.rgb = mix(_colBeer, vec3(0.95, 0.99, 1.0), clamp(_whitecap, 0.0, 0.78));
           // Crystal-clear transparent edge right on wet sand -> deep opaque ocean offshore
           diffuseColor.a = mix(0.18, 0.96, smoothstep(0.01, 1.65, _d));`,
        )
        .replace(
          '#include <opaque_fragment>',
          `float _rippleAmp = 0.85 + uChop * 1.65;
           float _capA = cos(vWaterWorldPos.x * 1.35 + uTime * 2.4) * sin(vWaterWorldPos.z * 1.62 - uTime * 2.8);
           float _capB = sin(vWaterWorldPos.x * 2.8 - uTime * 3.1 + vWaterWorldPos.z * 2.15);
           vec3 wN = normalize(vec3(
             (cos(vWaterWorldPos.x * 0.42 + uTime * 1.8) * 0.09 + sin(vWaterWorldPos.z * 1.05 - uTime * 2.2) * 0.068 + _capA * 0.042 + _capB * 0.025) * _rippleAmp,
             1.0,
             (-sin(vWaterWorldPos.z * 0.62 - uTime * 2.15) * 0.1 + cos(vWaterWorldPos.x * 0.78 + uTime * 1.75) * 0.058 + _capB * 0.036 - _capA * 0.028) * _rippleAmp
           ));
           float _dF = max(vWaterDepth, 0.0);
           float shoreMask = smoothstep(0.04, 0.95, _dF);
           float absorbF = 1.0 - exp(-_dF * 1.48);
           vec3 wV = normalize(cameraPosition - vWaterWorldPos);
           vec3 wL = normalize(uSunDir);
           vec3 wH = normalize(wV + wL);
           float glintSharp = pow(max(dot(wN, wH), 0.0), 280.0) * shoreMask;
           float glintTight = pow(max(dot(wN, wH), 0.0), 110.0) * shoreMask;
           float glintSoft = pow(max(dot(wN, wH), 0.0), 22.0) * shoreMask;
           float fresnel = pow(1.0 - max(dot(wN, wV), 0.0), 3.4) * (0.2 + shoreMask * 0.8);
           // Subsurface sunlit turquoise glow in thin shallow water and wave crests
           float backLit = pow(clamp(dot(wV, -wL + wN * 0.45), 0.0, 1.0), 3.2);
           float sssAmt = backLit * (smoothstep(0.02, 0.35, vWaveCrest) * 0.75 + (1.0 - smoothstep(0.1, 1.25, _dF)) * 0.42);
           vec3 sssCol = mix(uShallowColor, vec3(0.45, 0.98, 0.92), 0.48) * sssAmt * 0.55;
           // Deep ocean naturally absorbs more ambient light (darkens visibly with depth!)
           float depthDarken = mix(1.14, 0.52, smoothstep(0.22, 2.25, _dF));
           vec3 targetDeep = mix(uMidColor, uDeepColor, clamp(absorbF, 0.0, 1.0));
           vec3 skyBounce = mix(uShallowColor * 1.15, vec3(0.76, 0.91, 1.0), 0.52);
           vec3 toWater = vWaterWorldPos - uBeamPos;
           float beamDist = length(toWater);
           float beamAlign = pow(max(dot(normalize(toWater), normalize(uBeamDir)), 0.0), 14.0);
           float beamAtten = smoothstep(28.0, 2.0, beamDist);
           vec3 beamCol = vec3(1.0, 0.87, 0.56) * beamAlign * beamAtten * uBeamIntensity * (0.55 + 0.45 * max(dot(wN, wV), 0.0));
           float crestFoam = smoothstep(0.11, 0.42, vWaveCrest) * (0.16 + uChop * 0.36);
           outgoingLight = mix(outgoingLight * depthDarken, mix(targetDeep, skyBounce, fresnel * 0.36), 0.45 * absorbF + fresnel * 0.32)
             + sssCol
             + vec3(0.95, 0.99, 1.0) * crestFoam * 0.34
             + uSunColor * (glintSharp * (0.95 + uChop * 0.35) + glintTight * (0.36 + uChop * 0.18) + glintSoft * 0.08)
             + beamCol;
           #include <opaque_fragment>`,
        );
    };
    this.waterTopMat.customProgramCacheKey = () => 'water-beer-lambert-v10';

    this.waterGlassMat = new THREE.MeshPhysicalMaterial({
      color: TIME_PALETTES.noon.waterColor,
      roughness: 0.08,
      metalness: 0.04,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.waterGlassMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.waterUniforms.uTime;
      shader.uniforms.uChop = this.waterUniforms.uChop;
      shader.uniforms.uShallowColor = this.waterUniforms.uShallowColor;
      shader.uniforms.uMidColor = this.waterUniforms.uMidColor;
      shader.uniforms.uDeepColor = this.waterUniforms.uDeepColor;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute float aWallDepth;\nvarying float vWallDepth;\nvarying vec3 vWallWorldPos;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvWallDepth = aWallDepth;\nvWallWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float uTime;\nuniform float uChop;\nuniform vec3 uShallowColor;\nuniform vec3 uMidColor;\nuniform vec3 uDeepColor;\nvarying float vWallDepth;\nvarying vec3 vWallWorldPos;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _wd = clamp(vWallDepth, 0.0, 1.0);
           vec3 _topCol = mix(uShallowColor, uMidColor, smoothstep(0.0, 0.42, _wd));
           vec3 _colBase = mix(_topCol, uDeepColor * 0.78, pow(_wd, 0.90));
           // Soft volumetric underwater light shafts (god-rays) slanting downward from the sea surface
           float _rayCoord = vWallWorldPos.x * 0.72 + vWallWorldPos.z * 0.48 - _wd * 2.25;
           float _shaftA = pow(max(0.0, sin(_rayCoord * 2.6 + uTime * 0.85)), 5.0);
           float _shaftB = pow(max(0.0, sin(_rayCoord * 4.3 - uTime * 1.15 + 1.4)), 6.0);
           float _shaftFade = (1.0 - smoothstep(0.0, 0.92, _wd)) * (0.28 + 0.72 * smoothstep(0.0, 0.14, _wd));
           vec3 _rayCol = mix(uShallowColor, vec3(0.75, 1.0, 0.98), 0.55);
           _colBase += _rayCol * (_shaftA * 0.24 + _shaftB * 0.16) * _shaftFade;
           // Subtle shimmering underwater caustic bounce near seabed
           float _caustic = pow(max(0.0, sin(vWallWorldPos.x * 4.1 + uTime * 1.8) * cos(vWallWorldPos.z * 3.7 - uTime * 1.4)), 3.0);
           _colBase += uShallowColor * _caustic * smoothstep(0.45, 0.98, _wd) * 0.18;
           // Crisp thin bright meniscus rim right along the top aquarium waterline
           float _meniscus = 1.0 - smoothstep(0.0, 0.075, _wd);
           _colBase = mix(_colBase, vec3(0.90, 0.99, 1.0), _meniscus * (0.48 + min(0.32, uChop * 0.22)));
           diffuseColor.rgb = _colBase;
           diffuseColor.a = mix(0.44, 0.92, pow(_wd, 0.84)) + _meniscus * 0.18;`,
        );
    };
    this.waterGlassMat.customProgramCacheKey = () => 'water-glass-depth-v3';
    this.foamMat = new THREE.MeshBasicMaterial({
      color: 0xfcfefe,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    this.foamBackMat = new THREE.MeshBasicMaterial({
      color: 0xf0fafe,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0.45,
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

    this.dioramaRoot = new THREE.Group();
    this.scene.add(this.dioramaRoot);
    this.worldRoot = new THREE.Group();
    this.dioramaRoot.add(this.worldRoot);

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
    this.previewGroup.visible = false;
    this.scene.add(this.previewGroup);

    this.buildSkyCloudsAndBirds();
    this.buildLighting();
    this.buildSeasonalParticles();
    this.buildDioramaWorld();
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
          float t = smoothstep(-0.08, 0.58, h);
          vec3 col = mix(horizonColor, topColor, t);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Soft studio table backdrop below diorama so orbiting never hits a harsh void
    const studioPlane = new THREE.Mesh(
      new THREE.CircleGeometry(95, 36),
      new THREE.MeshStandardMaterial({
        color: 0xd4e6f0,
        roughness: 0.96,
        metalness: 0.0,
        transparent: true,
        opacity: 0.25,
      }),
    );
    studioPlane.rotation.x = -Math.PI / 2;
    studioPlane.position.y = -3.1;
    this.scene.add(studioPlane);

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

    // Drifting puffy clouds + subtle soft cloud shadow gliding across the beach
    const cloudShadowGeo = new THREE.PlaneGeometry(7.2, 4.6);
    cloudShadowGeo.rotateX(-Math.PI / 2);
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

      const shMat = new THREE.MeshBasicMaterial({
        color: 0x243448,
        alphaMap: this.textures.wetRingAlpha,
        transparent: true,
        opacity: 0.09,
        depthWrite: false,
      });
      const shadow = new THREE.Mesh(cloudShadowGeo, shMat);
      shadow.position.set(x * 0.45, 0.94, z * 0.25 + 2.0);
      shadow.scale.setScalar(s * 0.95);
      this.scene.add(shadow);

      this.clouds.push({ mesh: c, shadow, speed: spd, baseX: x });
    });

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
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 85;
    const d = 19;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.00028;
    this.sunLight.shadow.normalBias = 0.032;
    this.sunLight.shadow.radius = 3.5;
    this.sunLight.target.position.set(0, 0, 0);
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.hemiLight = new THREE.HemisphereLight(p.hemiSky, p.hemiGround, p.hemiIntensity);
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(p.rimColor, p.rimIntensity);
    this.rimLight.position.set(-16, 12, -20);
    this.scene.add(this.rimLight);

    // Visible glowing Sun / Moon disc aligned directly with sunLight direction
    this.sunDiscMat = new THREE.MeshBasicMaterial({
      color: 0xfff4d4,
      fog: false,
    });
    this.sunDiscMesh = new THREE.Mesh(new THREE.SphereGeometry(3.6, 20, 16), this.sunDiscMat);
    this.scene.add(this.sunDiscMesh);

    this.sunGlowMat = new THREE.MeshBasicMaterial({
      color: 0xffd28a,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    });
    this.sunGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(7.2, 20, 16), this.sunGlowMat);
    this.scene.add(this.sunGlowMesh);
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

  private effectiveGroundY(wx: number, wz: number): number {
    const m = this.metrics;
    const base = groundHeightAt(wx, wz, m);
    const e = this.sandErosionAt(wx, wz);
    return Math.max(m.floorY + 0.3, base - e);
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
    const m = this.metrics;
    // Keep back bluff behind keep intact; concentrate carving on beach & shore!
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
    let changed = false;

    for (let iz = iz0; iz <= iz1; iz++) {
      const pz = minZ + (iz / (EROSION_GRID_SIZE - 1)) * m.depth;
      if (pz < m.keepZ + 0.25) continue;
      const dz = pz - wz;
      const row = iz * EROSION_GRID_SIZE;
      // Deeper active swash/shore erodes further than dry upper terrace
      const zoneMaxCarve = pz > m.shoreZ - 1.6 ? 0.68 : pz > m.shoreZ - 4.0 ? 0.46 : 0.34;
      for (let ix = ix0; ix <= ix1; ix++) {
        const px = minX + (ix / (EROSION_GRID_SIZE - 1)) * m.width;
        const dx = px - wx;
        const d2 = dx * dx + dz * dz;
        if (d2 >= r2) continue;
        const f = 1 - d2 / r2;
        const shield = this.getSandShieldFactor(px, pz);
        const idx = row + ix;
        const next = Math.min(zoneMaxCarve, this.sandErosion[idx] + depth * f * f * shield);
        if (next > this.sandErosion[idx] + 0.0005) {
          this.sandErosion[idx] = next;
          changed = true;
        }
      }
    }
    if (changed) this.sandErosionDirty = true;
  }

  private getSandErosionPercent(): number {
    let sum = 0;
    let count = 0;
    for (let i = 0; i < this.sandErosion.length; i++) {
      if (this.sandErosion[i] > 0.01) {
        sum += this.sandErosion[i];
        count++;
      }
    }
    if (count === 0) return 0;
    return Math.min(100, Math.round((sum / (Math.max(18, count * 0.48))) * 100));
  }

  private updateBeachGeometryFromErosion(): void {
    if (!this.beachGeo) return;
    const m = this.metrics;
    const pos = this.beachGeo.attributes.position as THREE.BufferAttribute;
    const col = this.beachGeo.attributes.color as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const baseY = groundHeightAt(x, z, m);
      const er = this.sandErosionAt(x, z);
      const y = Math.max(m.floorY + 0.3, baseY - er);
      pos.setY(i, y);

      // Richer underwater depth darkening + darker damp subsoil inside wave-carved troughs
      const deep = 1 - THREE.MathUtils.smoothstep(y, -2.05, m.waterLevel - 0.05);
      const erodeDark = Math.min(1, er / 0.45) * 0.28;
      const r = THREE.MathUtils.lerp(1.0, 0.34, deep) * (1 - erodeDark * 0.92);
      const g = THREE.MathUtils.lerp(1.0, 0.56, deep) * (1 - erodeDark * 0.96);
      const b = THREE.MathUtils.lerp(1.0, 0.72, deep) * (1 - erodeDark * 1.0);
      col.setXYZ(i, r, g, b);
    }
    pos.needsUpdate = true;
    col.needsUpdate = true;
    this.beachGeo.computeVertexNormals();

    // Keep all 4 earth cutaway strata walls sealed seamlessly to eroded beach edges
    for (const sw of this.strataWalls) {
      const wPos = sw.geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sw.pts.length; i++) {
        const [wx, wz] = sw.pts[i];
        wPos.setY(i * 2, this.effectiveGroundY(wx, wz));
      }
      wPos.needsUpdate = true;
      sw.geo.computeVertexNormals();
    }

    // Keep underwater caustics overlay hugging the eroded seabed
    if (this.causticsGeo) {
      const cauPos = this.causticsGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < cauPos.count; i++) {
        const cx = cauPos.getX(i);
        const cz = cauPos.getZ(i) + this.causticsCenterZ;
        cauPos.setY(i, Math.min(m.waterLevel - 0.08, this.effectiveGroundY(cx, cz) + 0.045));
      }
      cauPos.needsUpdate = true;
      this.causticsGeo.computeVertexNormals();
    }

    // Keep grid tile outlines, wild grass, underwater kelp & shoreline pebbles hugging eroded sand!
    this.tileMeshes.forEach((mesh, id) => {
      const cell = this.grid.find((c) => c.id === id);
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
      for (let i = 0; i < this.pebData.length; i++) {
        const pd = this.pebData[i];
        const py = this.effectiveGroundY(pd.x, pd.z);
        _dummy.position.set(pd.x, py + 0.02, pd.z);
        _dummy.rotation.set(pd.rotX, pd.rotY, pd.rotZ);
        _dummy.scale.set(pd.scale * 1.28, pd.scale * 0.48, pd.scale);
        _dummy.updateMatrix();
        this.pebInstanced.setMatrixAt(i, _dummy.matrix);
      }
      this.pebInstanced.instanceMatrix.needsUpdate = true;
    }

    this.sandErosionDirty = false;
  }

  private applyMeltAttachments(
    attachments: MeltAttachment[] | undefined,
    erosion: number,
    meltMode: boolean,
  ): void {
    if (!attachments) return;
    const meltAmt = meltMode ? Math.min(1.45, Math.max(0, erosion)) : 0;
    for (const att of attachments) {
      if (meltAmt <= 0.001) {
        att.obj.position.y = att.baseY;
        continue;
      }
      const hNorm = THREE.MathUtils.clamp(att.baseY / Math.max(att.maxLocalY, 0.5), 0, 1);
      const seaBias = THREE.MathUtils.smoothstep(att.localZ, -0.85, 0.85);
      const meltDrop = meltAmt * (0.45 + seaBias * 0.45) * (0.32 + hNorm * 0.62) * att.weight;
      att.obj.position.y = Math.max(0.08, att.baseY * Math.max(0.24, 1 - meltDrop * 0.72));
    }
  }

  private applySnowWash(meshes: THREE.Mesh[] | undefined, snowWash: number): void {
    if (!meshes) return;
    const stay = Math.max(0, 1 - snowWash);
    for (const sm of meshes) {
      sm.visible = stay > 0.04;
      sm.scale.y = sm.userData.baseScaleY !== undefined ? (sm.userData.baseScaleY as number) * stay : stay;
    }
  }

  // Computes dynamic swell & drawback trough injected into the ocean surface by active incoming waves!
  private getWaveSurfaceLift(wx: number, wz: number): number {
    let lift = 0;
    for (let i = 0; i < this.waves.length; i++) {
      const w = this.waves[i];
      const birth = Math.min(1, w.birthAge / 0.65);
      if (birth <= 0.01) continue;
      // Map wx to fractional wave column index for smooth continuous surface swell
      const t = (wx + w.width * 0.5) / Math.max(w.width, 0.01);
      if (t < -0.05 || t > 1.05) continue;
      const maxC = w.cols - 1;
      const fc = THREE.MathUtils.clamp(t * maxC, 0, maxC - 0.001);
      const c0 = Math.floor(fc);
      const frac = fc - c0;
      const c1 = Math.min(maxC, c0 + 1);
      if (w.colDone[c0] && w.colDone[c1]) continue;
      const colZ = THREE.MathUtils.lerp(w.colZ[c0], w.colZ[c1], frac);
      const energy = THREE.MathUtils.lerp(w.colEnergy[c0], w.colEnergy[c1], frac);
      const bw = THREE.MathUtils.lerp(w.colBackwash[c0], w.colBackwash[c1], frac);
      const fade = (bw > 0 ? Math.max(0, 1 - bw) : 1) * birth * Math.min(1.4, energy);
      if (fade <= 0.01) continue;

      const dz = wz - colZ;
      // Physical wave trough ahead of crest (-Z), rolling ocean swell rising smoothly behind (+Z)!
      if (dz > -2.8 && dz < 0.15) {
        const u = (dz + 2.8) / 2.95;
        lift -= Math.sin(u * Math.PI) * 0.22 * w.scaleH * fade;
      }
      if (dz >= -0.45 && dz < 5.6) {
        const u = (dz + 0.45) / 6.05;
        const swellShape = Math.sin(Math.pow(1 - u, 0.72) * Math.PI);
        lift += swellShape * 0.44 * w.scaleH * fade;
      }
    }
    return lift;
  }

  // Calm ocean base height WITHOUT incoming wave lift (unified across ocean, walls, foam, boat & beach!)
  private calmWaterHeightAt(wx: number, wz: number, t: number): number {
    const chopBoost = 1 + this.oceanChop * 1.45;
    const speedBoost = this.seaSpeedScale + this.oceanChop * 0.34;
    const tt = t * speedBoost;
    const tide =
      Math.sin(tt * 1.15) * (this.seaTideAmp + this.oceanChop * 0.045) +
      Math.sin(t * 0.53) * (0.025 + this.seaTideAmp * 0.16);
    const swell =
      (Math.sin(wx * 0.34 + tt * 1.45) * 0.068 +
        Math.cos(wz * 0.48 - tt * 1.75) * 0.064 +
        Math.sin(wx * 0.25 + wz * 0.38 + tt * 2.15) * 0.034) *
      chopBoost;
    return this.metrics.waterLevel + this.seaLevelOffset + tide + swell;
  }

  // Unified ocean surface height shared by water top, all 3 glass walls, foam, sailboat & beach wetness!
  private waterHeightAt(wx: number, wz: number, t: number): number {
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

    const ix0 = Math.max(0, Math.floor(u0 * this.wetSize));
    const ix1 = Math.min(this.wetSize - 1, Math.ceil(u1 * this.wetSize));
    const iz0 = Math.max(0, Math.floor(v0 * this.wetSize));
    const iz1 = Math.min(this.wetSize - 1, Math.ceil(v1 * this.wetSize));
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
  }

  private paintWetnessSwash(zLine: number, halfBand: number, amount: number): void {
    const m = this.metrics;
    const iz0 = Math.max(0, Math.floor(((zLine - halfBand - m.minZ) / m.depth) * this.wetSize));
    const iz1 = Math.min(this.wetSize - 1, Math.ceil(((zLine + halfBand - m.minZ) / m.depth) * this.wetSize));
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
  }

  private updateWetnessTexture(dt: number): void {
    const m = this.metrics;
    // Slow natural beach sand drying (~40-50 seconds) + exact synced shoreline submersion!
    const decay = Math.exp(-dt * 0.042);
    const data = this.wetImgData.data;
    const minX = -m.halfW;
    const minZ = m.minZ;

    // Precompute exact water-meets-sand line per X column for crisp fast live wetness sync
    const shoreZByCol = new Float32Array(this.wetSize);
    for (let ix = 0; ix < this.wetSize; ix++) {
      const px = minX + (ix / (this.wetSize - 1)) * m.width;
      shoreZByCol[ix] = this.shorelineZAt(px, this.elapsed);
    }

    for (let iz = 0; iz < this.wetSize; iz++) {
      const pz = minZ + (iz / (this.wetSize - 1)) * m.depth;
      const row = iz * this.wetSize;
      for (let ix = 0; ix < this.wetSize; ix++) {
        const idx = row + ix;
        let w = this.wetBuffer[idx] * decay;
        const sl = shoreZByCol[ix];
        // Anywhere ocean actually covers sand is instantly wet; soft capillary edge just inland
        if (pz >= sl - 0.04) {
          w = Math.max(w, 0.96);
        } else if (pz > sl - 0.68) {
          const edge = 1 - (sl - pz) / 0.68;
          w = Math.max(w, edge * edge * 0.84);
        }
        this.wetBuffer[idx] = w;
        const byte = Math.round(w * 255);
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
    if (this.grassTuftGeo) this.sharedGeoSet.add(this.grassTuftGeo);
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
    while (this.worldRoot.children.length > 0) {
      this.worldRoot.remove(this.worldRoot.children[0]);
    }
    this.palms = [];
    this.coastalShrubs = [];
    this.worldObstacles = [];
    this.looseProps = [];
    this.strataWalls = [];
    this.waterWalls = [];
    this.causticsGeo = null;
    this.grassInstanced = null;
    this.grassData = [];
    this.pebInstanced = null;
    this.pebData = [];
    this.seaweedInstanced = null;
    this.seaweedData = [];
    this.sailboatWetMaterials = [];
    this.sailboatSailMesh = null;
    this.sailboatPennantMesh = null;
    this.sandErosion.fill(0);
    this.sandErosionDirty = false;
    this.clearPuddles();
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
      const sd = Math.max(m.width, m.depth) * 0.72;
      this.sunLight.shadow.camera.left = -sd;
      this.sunLight.shadow.camera.right = sd;
      this.sunLight.shadow.camera.top = sd;
      this.sunLight.shadow.camera.bottom = -sd;
      this.sunLight.shadow.camera.far = Math.max(85, sd * 4);
      this.sunLight.shadow.camera.updateProjectionMatrix();
    }

    // 1. Dark walnut wooden display plinth beneath the diorama slab
    const plinth = new THREE.Mesh(
      new THREE.BoxGeometry(m.width + 0.65, 0.56, m.depth + 0.65),
      this.mats.wood,
    );
    plinth.position.y = floorY - 0.28;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.worldRoot.add(plinth);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(m.width + 0.32, 0.14, m.depth + 0.32),
      this.mats.brass,
    );
    trim.position.y = floorY + 0.02;
    this.worldRoot.add(trim);

    // 2. Sculpted 3D Beach + Deep Underwater Seabed Terrain Surface (dynamically erodible!)
    const segX = 48;
    const segZ = 48;
    const sandGeo = new THREE.PlaneGeometry(m.width, m.depth, segX, segZ);
    sandGeo.rotateX(-Math.PI / 2);
    const pos = sandGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    sandGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.beachGeo = sandGeo;
    this.updateBeachGeometryFromErosion();
    const sandMesh = new THREE.Mesh(sandGeo, this.beachMat);
    sandMesh.receiveShadow = true;
    sandMesh.castShadow = true;
    this.worldRoot.add(sandMesh);

    // 3. Four Solid Cutaway Earth Strata Walls following exact terrain contour!
    const samples = 28;
    const ptsFront: Array<[number, number]> = [];
    const ptsBack: Array<[number, number]> = [];
    const ptsLeft: Array<[number, number]> = [];
    const ptsRight: Array<[number, number]> = [];
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      ptsFront.push([THREE.MathUtils.lerp(-hw, hw, t), maxZ]);
      ptsBack.push([THREE.MathUtils.lerp(hw, -hw, t), minZ]);
      ptsLeft.push([-hw, THREE.MathUtils.lerp(minZ, maxZ, t)]);
      ptsRight.push([hw, THREE.MathUtils.lerp(maxZ, minZ, t)]);
    }
    const groundFn = (x: number, z: number) => groundHeightAt(x, z, m);
    const botFn = () => floorY;

    [ptsFront, ptsBack, ptsLeft, ptsRight].forEach((pts) => {
      const geo = buildContourWallGeo(pts, groundFn, botFn, 2.5);
      const wall = new THREE.Mesh(geo, this.strataMat);
      wall.receiveShadow = true;
      wall.castShadow = true;
      this.worldRoot.add(wall);
      this.strataWalls.push({ geo, pts });
    });

    // Bottom cap
    const bottomCap = new THREE.Mesh(
      new THREE.PlaneGeometry(m.width, m.depth),
      this.strataMat,
    );
    bottomCap.rotation.x = Math.PI / 2;
    bottomCap.position.y = floorY;
    this.worldRoot.add(bottomCap);

    // 4. Synchronized Volumetric Aquarium Glass Ocean (top surface + 3 glass walls share exact waterHeightAt + depth!)
    const waterBackZ = m.shoreZ - 4.2;
    const waterDepth = maxZ - waterBackZ;
    this.waterTopCenterZ = waterBackZ + waterDepth / 2;
    const waterSegX = Math.max(40, Math.min(72, Math.round(m.width * 2.2)));
    const waterSegZ = Math.max(26, Math.min(44, Math.round(waterDepth * 2.8)));
    this.waterTopGeo = new THREE.PlaneGeometry(m.width - 0.02, waterDepth, waterSegX, waterSegZ);
    this.waterTopGeo.rotateX(-Math.PI / 2);
    this.waterTopBasePos = new Float32Array(this.waterTopGeo.attributes.position.array);
    const depthArr = new Float32Array(this.waterTopGeo.attributes.position.count);
    for (let i = 0; i < depthArr.length; i++) {
      const bx = this.waterTopBasePos[i * 3];
      const bz = this.waterTopBasePos[i * 3 + 2] + this.waterTopCenterZ;
      depthArr[i] = Math.max(0, this.waterHeightAt(bx, bz, this.elapsed) - this.effectiveGroundY(bx, bz));
    }
    this.waterTopGeo.setAttribute('aDepth', new THREE.BufferAttribute(depthArr, 1));
    const waterTopMesh = new THREE.Mesh(this.waterTopGeo, this.waterTopMat);
    waterTopMesh.position.set(0, 0, this.waterTopCenterZ);
    waterTopMesh.receiveShadow = !this.isSoftwareGl;
    waterTopMesh.renderOrder = 3;
    this.worldRoot.add(waterTopMesh);

    const wSamples = Math.max(28, Math.min(56, Math.round(m.width * 1.6)));
    const wFront: Array<[number, number]> = [];
    const wLeft: Array<[number, number]> = [];
    const wRight: Array<[number, number]> = [];
    for (let i = 0; i <= wSamples; i++) {
      const t = i / wSamples;
      wFront.push([THREE.MathUtils.lerp(-hw + 0.01, hw - 0.01, t), maxZ - 0.01]);
      wLeft.push([-hw + 0.01, THREE.MathUtils.lerp(waterBackZ, maxZ - 0.01, t)]);
      wRight.push([hw - 0.01, THREE.MathUtils.lerp(maxZ - 0.01, waterBackZ, t)]);
    }
    const rimLineMat = new THREE.LineBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.68,
    });
    const waterTopFn = (x: number, z: number) => this.waterHeightAt(x, z, this.elapsed);
    const waterBotFn = (x: number, z: number) =>
      Math.min(this.effectiveGroundY(x, z), this.waterHeightAt(x, z, this.elapsed));
    [wFront, wLeft, wRight].forEach((pts) => {
      const gGeo = buildContourWallGeo(pts, waterTopFn, waterBotFn, 1.0);
      const wdArr = new Float32Array(pts.length * 2);
      for (let i = 0; i < pts.length; i++) {
        wdArr[i * 2] = 0;
        wdArr[i * 2 + 1] = Math.min(1, Math.max(0, (waterTopFn(pts[i][0], pts[i][1]) - waterBotFn(pts[i][0], pts[i][1])) / 2.2));
      }
      gGeo.setAttribute('aWallDepth', new THREE.BufferAttribute(wdArr, 1));
      const gm = new THREE.Mesh(gGeo, this.waterGlassMat);
      gm.renderOrder = 5;
      this.worldRoot.add(gm);

      const linePos = new Float32Array(pts.length * 3);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
      const rimLine = new THREE.Line(lineGeo, rimLineMat);
      rimLine.renderOrder = 5;
      this.worldRoot.add(rimLine);

      this.waterWalls.push({ geo: gGeo, pts, rimLine });
    });

    // Thin lacy animated shoreline foam strip locked strictly to shorelineZAt(x, t)
    const foamSegX = Math.max(36, Math.min(64, Math.round(m.width * 2.0)));
    this.foamGeo = new THREE.PlaneGeometry(m.width - 0.14, 0.96, foamSegX, 4);
    this.foamGeo.rotateX(-Math.PI / 2);
    this.foamBasePos = new Float32Array(this.foamGeo.attributes.position.array);
    this.foamStrip = new THREE.Mesh(this.foamGeo, this.foamMat);
    this.foamStrip.position.set(0, 0, 0);
    this.foamStrip.renderOrder = 4;
    this.worldRoot.add(this.foamStrip);

    // Secondary airy backwash foam lace trailing gently behind the main surf edge
    this.foamBackGeo = new THREE.PlaneGeometry(m.width - 0.2, 1.32, foamSegX, 3);
    this.foamBackGeo.rotateX(-Math.PI / 2);
    this.foamBackBasePos = new Float32Array(this.foamBackGeo.attributes.position.array);
    this.foamBackStrip = new THREE.Mesh(this.foamBackGeo, this.foamBackMat);
    this.foamBackStrip.position.set(0, 0, 0);
    this.foamBackStrip.renderOrder = 3;
    this.worldRoot.add(this.foamBackStrip);

    // Contoured underwater caustics overlay hugging the actual (erodible!) sloped seabed
    const cauGeo = new THREE.PlaneGeometry(m.width - 0.35, waterDepth * 0.78, 28, 16);
    cauGeo.rotateX(-Math.PI / 2);
    const cauPos = cauGeo.attributes.position as THREE.BufferAttribute;
    this.causticsCenterZ = maxZ - waterDepth * 0.39;
    this.causticsGeo = cauGeo;
    for (let i = 0; i < cauPos.count; i++) {
      const cx = cauPos.getX(i);
      const cz = cauPos.getZ(i) + this.causticsCenterZ;
      const gy = this.effectiveGroundY(cx, cz);
      cauPos.setY(i, Math.min(m.waterLevel - 0.08, gy + 0.045));
    }
    cauPos.needsUpdate = true;
    cauGeo.computeVertexNormals();
    this.causticsPlane = new THREE.Mesh(cauGeo, this.causticsMat);
    this.causticsPlane.position.set(0, 0, this.causticsCenterZ);
    this.causticsPlane.renderOrder = 2;
    this.worldRoot.add(this.causticsPlane);

    // 5. Main Sandcastle Keep (registered as wettable, erodible solid wave obstacle!)
    const keepData = createMainKeepMesh(this.mats);
    const keepY = groundHeightAt(m.keepX, m.keepZ, m);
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
      const rockMat = this.mats.rock.clone();
      const rockDamageUniform = { value: 0 };
      this.applyRockCrackShader(rockMat, rockDamageUniform, i * 1.37 + 2.1);
      const baseHex = rockMat.color.getHex();
      const wetHex = rockMat.color.clone().multiplyScalar(0.46).getHex();
      const rockGroup = new THREE.Group();
      const gy = groundHeightAt(rx, rz, m);
      const baseRockY = gy + r * hs * 0.36 - 0.15;
      rockGroup.position.set(rx, baseRockY, rz);

      const rock = new THREE.Mesh(createSmoothRockGeo(r, i + 11), rockMat);
      rock.scale.set(1.22, hs, 1.0);
      rock.rotation.set(i * 0.5, i * 1.2, 0.1);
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
      const p = createPalmTree(this.mats, s, blossom);
      const py = groundHeightAt(x, z, m) - 0.08;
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
      const shrubObj = createCoastalShrubMesh(this.mats, sc);
      const sy = groundHeightAt(sx, sz, m) - 0.06;
      const sRotY = Math.random() * Math.PI * 2;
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
    const lh = createLighthouse(this.mats, this.isSoftwareGl);
    const lhx = hw - 1.95;
    const lhz = m.shoreZ - 1.4;
    const lhy = groundHeightAt(lhx, lhz, m) - 0.12;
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
    for (const obs of this.worldObstacles) {
      this.attachFoamCollar(obs);
    }

    // Mini wooden sailboat with live wave push, roll/pitch, hull/deck/mast/sail wetness & wake!
    const sb = createSailboat(this.mats);
    this.sailboat = sb.group;
    this.sailboatHullMat = sb.hullMat;
    this.sailboatWetMaterials = sb.wetMaterials;
    this.sailboatSailMesh = sb.sailMesh;
    this.sailboatPennantMesh = sb.pennantMesh;
    this.boatWakeTimer = 0;
    this.boatHomeX = -hw * 0.42;
    this.boatHomeZ = maxZ - Math.min(2.6, waterDepth * 0.36);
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

    // 7. Instanced Living Flora: Curved Alpha-Cutout Grass Tufts, Underwater Kelp & Loose Physics Props!
    this.buildLivingInstancedFlora(m);
    this.buildLooseShoreProps(m);

    // 8. Build Tile Grid Outlines matching `this.grid`
    this.rebuildGridOutlines();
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
      built.group.position.set(px, this.effectiveGroundY(px, pz), pz);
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
    const grassCount = this.lushness === 'lush' ? 68 : 34;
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

      const gy = groundHeightAt(gx, gz, m);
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

    // Scattered smooth shoreline pebbles & coral stones (InstancedMesh)
    const pebbleCount = this.lushness === 'lush' ? 62 : 34;
    const pebGeo = createSmoothRockGeo(0.15, 5);
    const pebMesh = new THREE.InstancedMesh(pebGeo, this.mats.rock, pebbleCount);
    pebMesh.castShadow = !this.isSoftwareGl;
    pebMesh.receiveShadow = true;
    this.pebInstanced = pebMesh;
    this.pebData = [];
    const pebColor = new THREE.Color();
    for (let i = 0; i < pebbleCount; i++) {
      const px = (Math.random() - 0.5) * (m.width - 1.0);
      const pz = THREE.MathUtils.lerp(m.shoreZ - 2.2, m.maxZ - 0.6, Math.random());
      const py = groundHeightAt(px, pz, m);
      const rotX = Math.random() * 0.3;
      const rotY = Math.random() * Math.PI;
      const rotZ = Math.random() * 0.3;
      const s = 0.6 + Math.random() * 1.1;
      this.pebData.push({ x: px, z: pz, rotX, rotY, rotZ, scale: s });
      _dummy.position.set(px, py + 0.02, pz);
      _dummy.rotation.set(rotX, rotY, rotZ);
      _dummy.scale.set(s * 1.28, s * 0.48, s);
      _dummy.updateMatrix();
      pebMesh.setMatrixAt(i, _dummy.matrix);
      pebColor.setHex(i % 3 === 0 ? 0xe4dbca : i % 3 === 1 ? 0x8e9294 : 0x6e6a64);
      pebMesh.setColorAt(i, pebColor);
    }
    pebMesh.instanceMatrix.needsUpdate = true;
    if (pebMesh.instanceColor) pebMesh.instanceColor.needsUpdate = true;
    pebMesh.computeBoundingSphere();
    this.worldRoot.add(pebMesh);

    // Underwater Swaying Seaweed/Kelp inside the glass ocean tank (curved ribbons!)
    const kelpCount = this.lushness === 'lush' ? 38 : 20;
    const kelpGeo = new THREE.PlaneGeometry(0.18, 0.95, 1, 5);
    kelpGeo.translate(0, 0.475, 0);
    const kPos = kelpGeo.attributes.position;
    for (let i = 0; i < kPos.count; i++) {
      const ky = kPos.getY(i);
      const t = ky / 0.95;
      kPos.setX(i, kPos.getX(i) * (1 - t * 0.55));
      kPos.setZ(i, Math.sin(t * Math.PI) * 0.08);
    }
    kelpGeo.computeVertexNormals();
    this.seaweedInstanced = new THREE.InstancedMesh(kelpGeo, this.mats.seaweed, kelpCount);
    this.seaweedInstanced.frustumCulled = false;
    for (let i = 0; i < kelpCount; i++) {
      const kx = (Math.random() - 0.5) * (m.width - 1.4);
      const kz = THREE.MathUtils.lerp(m.shoreZ + 0.4, m.maxZ - 0.55, Math.random());
      const ky = groundHeightAt(kx, kz, m);
      if (ky > m.waterLevel - 0.28) continue;
      this.seaweedData.push({
        x: kx,
        y: ky - 0.05,
        z: kz,
        rotY: Math.random() * Math.PI * 2,
        scale: 0.65 + Math.random() * 0.72,
        phase: Math.random() * Math.PI * 2,
        bend: 0,
        bendVel: 0,
      });
    }
    this.seaweedInstanced.count = this.seaweedData.length;
    this.worldRoot.add(this.seaweedInstanced);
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
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const mesh = new THREE.Mesh(tileGeo, mat);
      const y = groundHeightAt(cell.x, cell.z, this.metrics);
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
    this.controls.minDistance = radius * 0.55;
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
      const cell = this.grid.find((c) => c.id === id);
      if (!cell) continue;
      const prev = this.placedMap.get(id);
      if (prev) {
        this.dioramaRoot.remove(prev.visual.group);
        this.disposePlacedVisual(prev.visual);
        this.placedMap.delete(id);
      }
      if (cell.kind === 'empty') continue;
      const useShaderMelt =
        cell.collapseStyle === 'melt' || cell.collapseStyle === 'slump';
      const visual = cell.collapsed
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

      this.placedMap.set(cell.id, {
        cellId: cell.id,
        visual,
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
        cell.collapseStyle === 'melt' || cell.collapseStyle === 'slump';
      const visual = cell.collapsed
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
      this.placedMap.set(cell.id, {
        cellId: cell.id,
        visual,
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
    this.metrics = getDioramaMetrics(this.dioramaSize, this.customCols, this.customRows);
    this.grid = createInitialGrid(this.metrics);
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
    });
    this.placedMap.clear();
  }

  private disposeWave(w: WaveSurgeEntity): void {
    this.dioramaRoot.remove(w.group);
    w.bodyGeo.dispose();
    w.foamGeo.dispose();
    w.leftCapGeo.dispose();
    w.rightCapGeo.dispose();
    w.bodyMat.dispose();
    w.foamMat.dispose();
  }

  private clearActiveCombat(): void {
    this.crabs.forEach((c) => {
      this.dioramaRoot.remove(c.visual.group);
      this.disposeSubtree(c.visual.group);
    });
    this.crabs = [];
    this.waves.forEach((w) => this.disposeWave(w));
    this.waves = [];
    this.projectiles.forEach((p) => this.dioramaRoot.remove(p.mesh));
    this.projectiles = [];
    this.sandClumps.forEach((sc) => this.dioramaRoot.remove(sc.mesh));
    this.sandClumps = [];
    this.waterRipples.forEach((wr) => {
      this.dioramaRoot.remove(wr.mesh);
      wr.mat.dispose();
    });
    this.waterRipples = [];
    this.crabsToSpawn = [];
    this.waveSurgesToSpawn = 0;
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
    this.mode = snap.mode;
    this.dioramaSize = snap.dioramaSize;
    if (snap.customCols !== undefined || snap.customRows !== undefined) {
      const clamped = clampCustomDims(snap.customCols ?? this.customCols, snap.customRows ?? this.customRows);
      this.customCols = clamped.cols;
      this.customRows = clamped.rows;
    }
    this.lushness = snap.lushness;
    this.sandPalette = snap.sandPalette || 'tropical';
    this.metrics = getDioramaMetrics(this.dioramaSize, this.customCols, this.customRows);
    this.grid = createInitialGrid(this.metrics);
    this.buildDioramaWorld();
    this.applyCameraBounds(true);

    this.coins = snap.coins;
    this.wave = snap.wave;
    this.bestWave = Math.max(this.bestWave, snap.bestWave);
    this.keepHp = snap.keepHp;
    this.maxKeepHp = snap.maxKeepHp;
    this.season = snap.season;
    this.timeOfDay = snap.timeOfDay;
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
      target.moundRise = target.collapsed ? 1 : 1;
      target.collapseStyle = pickRandomCollapseStyle(savedCell.kind);
      target.collapseDirX = (Math.random() - 0.5) * 1.4;
      target.collapseSeed = Math.random() * 100;
    }
    this.refreshAllCellVisuals();
  }

  private getTargetSandColor(baseHex: number, seasonFactor = 0.14): THREE.Color {
    const sp = SEASON_PALETTES[this.season];
    return _color.setHex(baseHex).lerp(_color2.setHex(sp.sandTint), this.season === 'winter' ? 0.24 : seasonFactor);
  }

  private applyAtmosphereInstant(): void {
    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];
    const sand = SAND_PALETTES[this.sandPalette];
    this.currentSunColor.setHex(tp.sunColor);
    this.currentFogColor.setHex(tp.fogColor);
    this.currentWaterColor.setHex(tp.waterColor).lerp(_color.setHex(sp.waterTintShift), 0.32);
    this.currentDeepWaterColor.setHex(tp.waterDeep).multiplyScalar(0.46);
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
    this.fog.color.copy(this.currentFogColor);
    this.skyMat.uniforms.topColor.value.copy(this.currentSkyTop);
    this.skyMat.uniforms.horizonColor.value.copy(this.currentSkyHorizon);
    this.waterTopMat.color.copy(this.currentWaterColor);
    this.waterGlassMat.color.copy(this.currentWaterColor);
    this.foamMat.color.copy(this.currentFoamColor);
    if (this.foamBackMat) {
      this.foamBackMat.color.copy(this.currentFoamColor).lerp(_color.setHex(0xe5f6fc), 0.25);
    }
    this.beachMat.color.copy(this.currentSandTint);
    this.mats.sandCastle.color.copy(this.currentCastleSand);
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
    this.mats.grassTuftMat.color.copy(this.currentGrassTint).lerp(_color.setHex(0xffffff), 0.56);
    this.mats.shrubLeafMat.color.copy(this.currentFoliage).lerp(_color.setHex(0xffffff), 0.54);
    this.mats.rock.color.copy(this.currentRock);
    this.seasonalMat.color.copy(this.currentParticleColor);

    // Sync sun/moon disc & ocean specular/depth/chop/lighthouse reflection shader uniforms
    _v3.copy(this.sunLight.position).normalize();
    this.waterUniforms.uSunDir.value.copy(_v3);
    this.waterUniforms.uSunColor.value.copy(this.currentSunColor);
    this.waterUniforms.uShallowColor.value
      .copy(this.currentWaterColor)
      .lerp(_color.setHex(0xb6f4ff), 0.52);
    this.waterUniforms.uMidColor.value
      .copy(this.currentWaterColor)
      .lerp(_color.copy(this.currentDeepWaterColor), 0.42);
    this.waterUniforms.uDeepColor.value.copy(this.currentDeepWaterColor);
    this.waterUniforms.uChop.value = this.oceanChop;
    this.waterUniforms.uFoamScale.value = this.seaFoamScale;
    this.waterUniforms.uSeaLevel.value = this.seaLevelOffset;
    this.waterUniforms.uTime.value = this.elapsed;

    if (this.sunDiscMesh && this.sunGlowMesh) {
      this.sunDiscMesh.position.copy(_v3).multiplyScalar(86);
      this.sunGlowMesh.position.copy(this.sunDiscMesh.position);
      const isNight = this.timeOfDay === 'night';
      const isSunset = this.timeOfDay === 'sunset';
      this.sunDiscMat.color.setHex(
        isNight ? 0xdde9ff : isSunset ? 0xffa65e : this.timeOfDay === 'morning' ? 0xffe8c2 : 0xfff8e0,
      );
      this.sunGlowMat.color.setHex(
        isNight ? 0x8bb6f2 : isSunset ? 0xff7b42 : 0xffd58a,
      );
      this.sunGlowMat.opacity = isNight ? 0.22 : isSunset ? 0.42 : 0.26;
      const dScale = isSunset ? 1.35 : isNight ? 0.78 : 1.0;
      this.sunDiscMesh.scale.setScalar(dScale);
      this.sunGlowMesh.scale.setScalar(dScale);
    }

    if (this.lighthouseSpot && this.lighthouseBeam) {
      this.lighthouseSpot.getWorldPosition(_v3);
      this.lighthouseSpot.target.getWorldPosition(_v3b);
      this.waterUniforms.uBeamPos.value.copy(_v3);
      this.waterUniforms.uBeamDir.value.copy(_v3b).sub(_v3).normalize();
      this.waterUniforms.uBeamIntensity.value =
        this.timeOfDay === 'night' ? 0.55 : this.timeOfDay === 'sunset' ? 0.28 : 0.0;
    }

    this.mats.lanternEmissive.emissiveIntensity = 0.25 + this.currentLanternGlow * 1.18;
    if (this.keepLanternLight) this.keepLanternLight.intensity = this.currentLanternGlow * 2.3;
    if (this.lighthouseLight) this.lighthouseLight.intensity = this.currentLanternGlow * 3.8;
    if (this.lighthouseSpot) {
      const spotTarget =
        this.timeOfDay === 'night'
          ? 28
          : this.timeOfDay === 'sunset'
            ? 14
            : this.timeOfDay === 'morning'
              ? 3.2
              : 0;
      this.lighthouseSpot.intensity = THREE.MathUtils.lerp(
        this.lighthouseSpot.intensity,
        spotTarget,
        0.09,
      );
    }

    if (this.lighthouseBeam && this.lighthouseBeam.children[0]) {
      const bm = this.lighthouseBeam.children[0] as THREE.Mesh;
      (bm.material as THREE.MeshBasicMaterial).opacity =
        this.timeOfDay === 'night' ? 0.26 : this.timeOfDay === 'sunset' ? 0.16 : 0;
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
    const snap = buildSnapshot({
      label: 'Simpan Otomatis',
      mode: this.mode,
      dioramaSize: this.dioramaSize,
      customCols: this.customCols,
      customRows: this.customRows,
      lushness: this.lushness,
      sandPalette: this.sandPalette,
      coins: this.coins,
      wave: this.wave,
      bestWave: this.bestWave,
      keepHp: this.keepHp,
      maxKeepHp: this.maxKeepHp,
      season: this.season,
      timeOfDay: this.timeOfDay,
      seaStateMode: this.seaStateMode,
      wavePowerMode: this.wavePowerMode,
      tools: this.tools,
      grid: this.grid,
    });
    if (saveAutoSnapshot(snap)) {
      this.autoSavedAt = snap.savedAt;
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

  private rebuildWithSize(size: DioramaSize, customCols: number, customRows: number): void {
    const oldCells = this.grid.filter((c) => c.kind !== 'empty');
    this.dioramaSize = size;
    this.customCols = customCols;
    this.customRows = customRows;
    this.metrics = getDioramaMetrics(size, customCols, customRows);
    this.clearActiveCombat();
    this.clearCollectibles();
    this.clearPlacedVisuals();
    this.grid = createInitialGrid(this.metrics);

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
    this.showToast(`Warna pasir diubah ke ${SAND_PALETTES[palette].label}.`);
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
    this.emitHud();
  }

  public setSeason(season: Season): void {
    this.season = season;
    this.persistAutoSave();
    this.emitHud();
  }

  public setTimeOfDay(time: TimeOfDay): void {
    this.timeOfDay = time;
    this.persistAutoSave();
    this.emitHud();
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
    this.addWorldLabel(
      `${spec.name} Lv.${this.tools[key]}`,
      this.metrics.keepX,
      groundHeightAt(this.metrics.keepX, this.metrics.keepZ, this.metrics) + 6.2,
      this.metrics.keepZ,
      '#fde047',
    );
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
        this.spawnBurst(c.x, groundHeightAt(c.x, c.z, this.metrics) + 0.8, c.z, 0x4ade80, 6);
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

    if (this.mode === 'sandbox') {
      this.wetBuffer.fill(0);
      this.updateWetnessTexture(0.016);
    }
    if (restored > 0 || sandWasEroded || totalCost > 0 || this.mode === 'sandbox') {
      this.audio.playUpgrade();
      this.addWorldLabel(
        this.mode === 'sandbox' ? 'Pulih & Kering' : 'Semua Utuh',
        0,
        5.2,
        this.metrics.keepZ,
        '#4ade80',
      );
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
      lushness: this.lushness,
      sandPalette: this.sandPalette,
      coins: this.coins,
      wave: this.wave,
      bestWave: this.bestWave,
      keepHp: this.keepHp,
      maxKeepHp: this.maxKeepHp,
      season: this.season,
      timeOfDay: this.timeOfDay,
      seaStateMode: this.seaStateMode,
      wavePowerMode: this.wavePowerMode,
      tools: this.tools,
      grid: this.grid,
    });
    const ok = saveSlotSnapshot(slotIndex, snap);
    if (ok) {
      this.showToast(`Tersimpan di Slot ${slotIndex + 1}.`);
      this.audio.playPlace();
      this.emitHud();
    }
    return ok;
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

  private showToast(msg: string): void {
    this.waveClearToast = msg;
    this.toastTimer = 3.2;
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

  private spawnWaveSurge(big = false, forcedPower?: ActiveWavePower): void {
    const m = this.metrics;
    const powerKey: ActiveWavePower = forcedPower ?? this.resolveActiveWavePower(big);
    const preset = WAVE_POWER_PRESETS[powerKey];
    const group = new THREE.Group();
    // Flush right up against aquarium glass side walls (waterWalls at ±(halfW - 0.01))
    const width = m.width - 0.025;
    // Dynamically scale wave column resolution for wide custom dioramas
    const waveCols = Math.max(28, Math.min(60, Math.round(m.width * 1.9)));
    const scaleH = preset.heightScale;
    const isStrongOrBig = big || powerKey === 'strong' || powerKey === 'storm';
    // Start just inside the ocean glass wall; wave rises seamlessly out of the sea surface
    const zStart = m.maxZ - 0.25;
    const baseSpeed = (4.25 * preset.speedScale) + Math.min(this.wave * 0.22, 1.8);
    const baseEnergy = preset.energyScale;

    this.oceanChop = Math.max(this.oceanChop, Math.min(1.85, 0.35 + preset.power * 0.85));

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
      colZ[c] = zStart + Math.sin(t * Math.PI * 2.1 + this.elapsed * 0.7) * 0.22;
      colSpeed[c] = baseSpeed * (0.94 + Math.sin(t * Math.PI) * 0.14);
      colEnergy[c] = baseEnergy;
      colBlocked[c] = 0;
      colBackwash[c] = 0;
      colDone[c] = 0;
      colHitIds.push(new Set());
    }

    const bodyGeo = new THREE.PlaneGeometry(width, 3.2, waveCols - 1, WAVE_BODY_ROWS - 1);
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyColors = new Float32Array(bodyGeo.attributes.position.count * 3);
    bodyColors.fill(1);
    bodyGeo.setAttribute('color', new THREE.BufferAttribute(bodyColors, 3));
    const bodyWaveData = new Float32Array(bodyGeo.attributes.position.count * 2);
    bodyGeo.setAttribute('aWaveData', new THREE.BufferAttribute(bodyWaveData, 2));

    // Seamless volumetric curling wave shader: edge alpha feathering (no cut line!), SSS backlit glow, foam lace, ripples, Fresnel & lighthouse beam
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      vertexColors: true,
      roughness: 0.16,
      metalness: 0.05,
      transparent: true,
      opacity: 0.94,
      clearcoat: 0.42,
      clearcoatRoughness: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    bodyMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = this.waterUniforms.uTime;
      shader.uniforms.uSunDir = this.waterUniforms.uSunDir;
      shader.uniforms.uSunColor = this.waterUniforms.uSunColor;
      shader.uniforms.uShallowColor = this.waterUniforms.uShallowColor;
      shader.uniforms.uDeepColor = this.waterUniforms.uDeepColor;
      shader.uniforms.uMidColor = this.waterUniforms.uMidColor;
      shader.uniforms.uChop = this.waterUniforms.uChop;
      shader.uniforms.uMaxZ = this.waterUniforms.uMaxZ;
      shader.uniforms.uBeamPos = this.waterUniforms.uBeamPos;
      shader.uniforms.uBeamDir = this.waterUniforms.uBeamDir;
      shader.uniforms.uBeamIntensity = this.waterUniforms.uBeamIntensity;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec2 aWaveData;\nvarying vec3 vWaveWorldPos;\nvarying vec2 vWaveData;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvWaveWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWaveData = aWaveData;',
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uTime;
           uniform vec3 uSunDir;
           uniform vec3 uSunColor;
           uniform vec3 uShallowColor;
           uniform vec3 uDeepColor;
           uniform vec3 uMidColor;
           uniform float uChop;
           uniform float uMaxZ;
           uniform vec3 uBeamPos;
           uniform vec3 uBeamDir;
           uniform float uBeamIntensity;
           varying vec3 vWaveWorldPos;
           varying vec2 vWaveData;`,
        )
        .replace(
          'void main() {',
          'void main() {\n  if (vWaveWorldPos.z > uMaxZ) discard;',
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
           float _rt = vWaveData.x;
           float _act = vWaveData.y;
           // Smooth seamless alpha feathering at leading toe, trailing backwash tail & inactive height (zero cut lines!)
           float _leadFade = smoothstep(0.0, 0.14, _rt);
           float _tailFade = smoothstep(1.0, 0.54, _rt);
           float _actFade = smoothstep(0.015, 0.22, _act);
           diffuseColor.a *= _leadFade * _tailFade * _actFade;
           // Lacy rolling foam webbing woven right into the curling crest surface
           float _lace = 0.55 + 0.30 * sin(vWaveWorldPos.x * 3.8 + uTime * 2.5) * cos(vWaveWorldPos.z * 4.4 - uTime * 3.1)
             + 0.22 * sin(vWaveWorldPos.x * 7.9 - uTime * 3.9 + vWaveWorldPos.z * 6.2);
           float _crestBand = exp(-pow((_rt - 0.23) / 0.16, 2.0)) * _actFade;
           float _foamMix = clamp(_crestBand * _lace * (0.48 + uChop * 0.25), 0.0, 0.85);
           diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.99, 1.0), _foamMix);`,
        )
        .replace(
          '#include <opaque_fragment>',
          `float _wAmp = 1.0 + uChop * 1.45;
           vec3 wN = normalize(vec3(
             (cos(vWaveWorldPos.x * 0.42 + uTime * 1.8) * 0.09 + sin(vWaveWorldPos.z * 1.05 - uTime * 2.2) * 0.068) * _wAmp,
             1.0,
             (-sin(vWaveWorldPos.z * 0.62 - uTime * 2.15) * 0.1 + cos(vWaveWorldPos.x * 0.78 + uTime * 1.75) * 0.058) * _wAmp
           ));
           vec3 wV = normalize(cameraPosition - vWaveWorldPos);
           vec3 wL = normalize(uSunDir);
           vec3 wH = normalize(wV + wL);
           float glintSharp = pow(max(dot(wN, wH), 0.0), 220.0);
           float glintSoft = pow(max(dot(wN, wH), 0.0), 24.0);
           float fresnel = pow(1.0 - max(dot(wN, wV), 0.0), 3.1);
           // Luminous translucent aquamarine subsurface scattering glow inside the curling crest!
           float sssBack = pow(clamp(dot(wV, -wL + wN * 0.45), 0.0, 1.0), 2.8);
           float sssCrest = exp(-pow((vWaveData.x - 0.26) / 0.22, 2.0)) * smoothstep(0.05, 0.35, vWaveData.y);
           vec3 sssGlow = mix(uShallowColor, vec3(0.42, 0.99, 0.92), 0.55) * sssBack * sssCrest * 0.85;
           vec3 toW = vWaveWorldPos - uBeamPos;
           float bDist = length(toW);
           float bAlign = pow(max(dot(normalize(toW), normalize(uBeamDir)), 0.0), 14.0);
           float bAtten = smoothstep(28.0, 2.0, bDist);
           vec3 bCol = vec3(1.0, 0.87, 0.56) * bAlign * bAtten * uBeamIntensity;
           vec3 edgeDeep = mix(uMidColor, uDeepColor, 0.52);
           outgoingLight = mix(outgoingLight, edgeDeep, fresnel * 0.24)
             + sssGlow
             + uSunColor * (glintSharp * 0.72 + glintSoft * 0.14)
             + bCol;
           #include <opaque_fragment>`,
        );
    };
    bodyMat.customProgramCacheKey = () => 'wave-body-unified-v2';

    const mesh = new THREE.Mesh(bodyGeo, bodyMat);
    mesh.renderOrder = 6;
    group.add(mesh);

    const makeCapGeo = () => {
      const capGeo = new THREE.BufferGeometry();
      const capVerts = new Float32Array(WAVE_BODY_ROWS * 2 * 3);
      const capCols = new Float32Array(WAVE_BODY_ROWS * 2 * 3);
      capCols.fill(1);
      const capData = new Float32Array(WAVE_BODY_ROWS * 2 * 2);
      const indices: number[] = [];
      for (let r = 0; r < WAVE_BODY_ROWS - 1; r++) {
        const a = r * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
      capGeo.setAttribute('position', new THREE.BufferAttribute(capVerts, 3));
      capGeo.setAttribute('color', new THREE.BufferAttribute(capCols, 3));
      capGeo.setAttribute('aWaveData', new THREE.BufferAttribute(capData, 2));
      capGeo.setIndex(indices);
      return capGeo;
    };
    const leftCapGeo = makeCapGeo();
    const rightCapGeo = makeCapGeo();
    const leftCapMesh = new THREE.Mesh(leftCapGeo, bodyMat);
    const rightCapMesh = new THREE.Mesh(rightCapGeo, bodyMat);
    leftCapMesh.renderOrder = 6;
    rightCapMesh.renderOrder = 6;
    group.add(leftCapMesh, rightCapMesh);

    const foamGeo = new THREE.PlaneGeometry(width, 1.35, waveCols - 1, 3);
    foamGeo.rotateX(-Math.PI / 2);
    const foamAlphaAttr = new Float32Array(foamGeo.attributes.position.count);
    foamAlphaAttr.fill(1);
    foamGeo.setAttribute('aFoamAlpha', new THREE.BufferAttribute(foamAlphaAttr, 1));
    const foamMat = new THREE.MeshBasicMaterial({
      color: 0xf4fcff,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    });
    foamMat.onBeforeCompile = (shader) => {
      shader.uniforms.uMaxZ = this.waterUniforms.uMaxZ;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aFoamAlpha;\nvarying vec3 vFoamWorldPos;\nvarying float vFoamAlpha;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFoamWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvFoamAlpha = aFoamAlpha;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uMaxZ;\nvarying vec3 vFoamWorldPos;\nvarying float vFoamAlpha;')
        .replace('void main() {', 'void main() {\n  if (vFoamWorldPos.z > uMaxZ) discard;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.a *= clamp(vFoamAlpha, 0.0, 1.0);');
    };
    foamMat.customProgramCacheKey = () => 'wave-foam-clip-v2';

    const foamMesh = new THREE.Mesh(foamGeo, foamMat);
    foamMesh.renderOrder = 7;
    group.add(foamMesh);

    this.dioramaRoot.add(group);

    const waveEntity: WaveSurgeEntity = {
      id: this.nextEntityId++,
      cols: waveCols,
      width,
      isBig: isStrongOrBig,
      powerKey,
      power: preset.power,
      erosionScale: preset.erosionScale,
      damageScale: preset.damageScale,
      sprayScale: preset.sprayScale,
      puddleScale: preset.puddleScale,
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
      mesh,
      foamMesh,
      leftCapMesh,
      rightCapMesh,
      group,
      bodyGeo,
      foamGeo,
      leftCapGeo,
      rightCapGeo,
      bodyMat,
      foamMat,
    };
    this.syncWaveMesh(waveEntity);
    this.waves.push(waveEntity);
    this.audio.playWaveCrash(preset.audioScale);
  }

  private syncWaveMesh(w: WaveSurgeEntity): void {
    const bPos = w.bodyGeo.attributes.position as THREE.BufferAttribute;
    const bCol = w.bodyGeo.attributes.color as THREE.BufferAttribute;
    const bData = w.bodyGeo.attributes.aWaveData as THREE.BufferAttribute;
    const fPos = w.foamGeo.attributes.position as THREE.BufferAttribute;
    const fAlpha = w.foamGeo.attributes.aFoamAlpha as THREE.BufferAttribute;
    const lPos = w.leftCapGeo.attributes.position as THREE.BufferAttribute;
    const lCol = w.leftCapGeo.attributes.color as THREE.BufferAttribute;
    const lData = w.leftCapGeo.attributes.aWaveData as THREE.BufferAttribute;
    const rPos = w.rightCapGeo.attributes.position as THREE.BufferAttribute;
    const rCol = w.rightCapGeo.attributes.color as THREE.BufferAttribute;
    const rData = w.rightCapGeo.attributes.aWaveData as THREE.BufferAttribute;
    const cols = w.cols;
    const fRows = 4;
    // Smooth ease-out swell emergence out of the ocean surface (no sudden pop or cut line!)
    const birthRaw = Math.min(1, w.birthAge / 0.92);
    const birth = 1 - Math.pow(1 - birthRaw, 2.6);

    const deepC = this.waterUniforms.uDeepColor.value;
    const midC = this.waterUniforms.uMidColor.value;
    const shallowC = this.waterUniforms.uShallowColor.value;

    // Volumetric 3D curling wave wedge seamlessly emerging from calm sea level
    for (let r = 0; r < WAVE_BODY_ROWS; r++) {
      const rt = r / (WAVE_BODY_ROWS - 1);
      // Forward curling barrel lip overhang around rt = 0.22..0.34 scaled by wave power
      const curlOverhang = -Math.exp(-Math.pow((rt - 0.24) / 0.14, 2)) * 0.32 * w.scaleH;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = w.colX[c];
        const energy = THREE.MathUtils.clamp(w.colEnergy[c], 0, 1.95);
        const bw = w.colBackwash[c];
        const bwFade = bw > 0 ? Math.max(0, 1 - bw * 0.92) : 1.0;
        const active = w.colDone[c] ? 0 : Math.min(1, energy * 1.1) * bwFade * birth;
        const span = 2.0 + energy * 2.1 + (bw > 0 ? bw * 1.05 : 0);
        const tuckZ = r === 0 ? 0.16 : 0;
        const z = w.colZ[c] + rt * span + tuckZ + curlOverhang * active;
        const gy = this.effectiveGroundY(x, z);
        const calmWy = this.calmWaterHeightAt(x, z, this.elapsed);
        const baseH = Math.max(gy, calmWy);

        let y: number;
        let heightRatio = 0;
        if (r === 0 || r === WAVE_BODY_ROWS - 1) {
          y = Math.min(calmWy, gy) - 0.28;
          if (active <= 0.02) y = gy - 0.36;
        } else {
          const env = Math.sin(Math.pow(1 - rt, 0.56) * Math.PI);
          const curlBoost = Math.exp(-Math.pow((rt - 0.24) / 0.15, 2)) * 0.34 * w.scaleH;
          const splashBoost = w.colBlocked[c] * Math.max(0, 1 - rt * 1.45) * 0.72 * w.scaleH;
          const h = (env * 0.88 * w.scaleH + curlBoost + splashBoost) * active;
          y = active > 0.02 ? baseH + h + 0.02 : gy - 0.36;
          heightRatio = THREE.MathUtils.clamp(h / Math.max(0.45, 1.05 * w.scaleH), 0, 1);
        }
        bPos.setXYZ(idx, x, y, z);
        bData.setXY(idx, rt, active);

        // Depth-matched vertex color blending seamlessly from ocean deep base to luminous turquoise crest
        const localDepth = Math.max(0, calmWy - gy);
        const depthT = THREE.MathUtils.clamp(localDepth / 2.2, 0, 1);
        if (r === 0 || r === WAVE_BODY_ROWS - 1 || heightRatio < 0.2) {
          _color.copy(midC).lerp(deepC, 0.35 + depthT * 0.52);
        } else {
          _color.copy(midC).lerp(shallowC, heightRatio * 0.82);
          if (heightRatio > 0.58) {
            _color.lerp(_color2.setHex(0xeafbff), (heightRatio - 0.58) * 0.85);
          }
        }
        bCol.setXYZ(idx, _color.r, _color.g, _color.b);

        if (c === 0) {
          const capBotY = Math.min(calmWy, gy) - 0.32;
          lPos.setXYZ(r * 2, x, y, z);
          lPos.setXYZ(r * 2 + 1, x, capBotY, z);
          lCol.setXYZ(r * 2, _color.r, _color.g, _color.b);
          _color2.copy(deepC).multiplyScalar(0.86);
          lCol.setXYZ(r * 2 + 1, _color2.r, _color2.g, _color2.b);
          lData.setXY(r * 2, rt, active);
          lData.setXY(r * 2 + 1, rt, active);
        } else if (c === cols - 1) {
          const capBotY = Math.min(calmWy, gy) - 0.32;
          rPos.setXYZ(r * 2, x, y, z);
          rPos.setXYZ(r * 2 + 1, x, capBotY, z);
          rCol.setXYZ(r * 2, _color.r, _color.g, _color.b);
          _color2.copy(deepC).multiplyScalar(0.86);
          rCol.setXYZ(r * 2 + 1, _color2.r, _color2.g, _color2.b);
          rData.setXY(r * 2, rt, active);
          rData.setXY(r * 2 + 1, rt, active);
        }
      }
    }
    bPos.needsUpdate = true;
    bCol.needsUpdate = true;
    bData.needsUpdate = true;
    lPos.needsUpdate = true;
    lCol.needsUpdate = true;
    lData.needsUpdate = true;
    rPos.needsUpdate = true;
    rCol.needsUpdate = true;
    rData.needsUpdate = true;
    w.bodyGeo.computeVertexNormals();
    w.leftCapGeo.computeVertexNormals();
    w.rightCapGeo.computeVertexNormals();

    // Lock lacy crest foam tightly onto the curling wave barrel vertices + feather alpha cleanly
    for (let r = 0; r < fRows; r++) {
      const rt = r / (fRows - 1);
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = w.colX[c];
        const energy = THREE.MathUtils.clamp(w.colEnergy[c], 0, 1.95);
        const bw = w.colBackwash[c];
        const bwFade = bw > 0 ? Math.max(0, 1 - bw * 0.85) : 1.0;
        const active = w.colDone[c] ? 0 : Math.min(1, energy * 1.15) * bwFade * birth;
        const span = 2.0 + energy * 2.1 + (bw > 0 ? bw * 1.05 : 0);
        // Sample matching curling wave curve so foam rides right on the breaking crest lip (no detached flat strip!)
        const bodyRt = 0.08 + rt * (bw > 0 ? 0.65 : 0.42);
        const curlOverhang = -Math.exp(-Math.pow((bodyRt - 0.24) / 0.14, 2)) * 0.32 * w.scaleH;
        const z = w.colZ[c] + bodyRt * span + curlOverhang * active;
        const gy = this.effectiveGroundY(x, z);
        const wy = this.calmWaterHeightAt(x, z, this.elapsed);
        const baseH = Math.max(gy, wy);
        const env = Math.sin(Math.pow(1 - bodyRt, 0.56) * Math.PI);
        const curlBoost = Math.exp(-Math.pow((bodyRt - 0.24) / 0.15, 2)) * 0.34 * w.scaleH;
        const splashBoost = w.colBlocked[c] * Math.max(0, 1 - bodyRt * 1.45) * 0.72 * w.scaleH;
        const crestH = (env * 0.88 * w.scaleH + curlBoost + splashBoost) * active;
        fPos.setXYZ(idx, x, baseH + crestH + (active > 0.02 ? 0.045 : -0.36), z);
        const edgeFade = Math.sin(rt * Math.PI);
        fAlpha.setX(idx, active * (0.35 + 0.65 * edgeFade) * (bw > 0 ? 0.72 : 1.0));
      }
    }
    fPos.needsUpdate = true;
    fAlpha.needsUpdate = true;
  }

  private spawnCollectible(forcedKind?: CollectibleKind): void {
    if (this.collectibles.length >= 6 || this.mode === 'sandbox') return;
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

  private spawnSandClumps(x: number, y: number, z: number, count: number, spreadSpeed = 3.2): void {
    const m = this.metrics;
    for (let i = 0; i < count; i++) {
      if (this.sandClumps.length >= 64) {
        const oldest = this.sandClumps.shift();
        if (oldest) this.dioramaRoot.remove(oldest.mesh);
      }
      const mat = i % 2 === 0 ? this.mats.sandDark : this.mats.sandCastle;
      const mesh = new THREE.Mesh(this.clumpGeo, mat);
      const sx = 0.72 + Math.random() * 0.88;
      const sy = 0.45 + Math.random() * 0.55;
      const sz = 0.72 + Math.random() * 0.82;
      mesh.scale.set(sx, sy, sz);
      mesh.castShadow = !this.isSoftwareGl;
      mesh.receiveShadow = true;
      const ox = (Math.random() - 0.5) * 0.9;
      const oz = (Math.random() - 0.5) * 0.9;
      const px = THREE.MathUtils.clamp(x + ox, -m.halfW + 0.5, m.halfW - 0.5);
      const pz = THREE.MathUtils.clamp(z + oz, m.minZ + 0.6, m.maxZ - 0.5);
      const py = y + Math.random() * 0.55;
      mesh.position.set(px, py, pz);
      this.dioramaRoot.add(mesh);

      this.sandClumps.push({
        x: px,
        y: py,
        z: pz,
        vx: (Math.random() - 0.5) * spreadSpeed,
        vy: 1.4 + Math.random() * 2.5,
        vz: -(0.8 + Math.random() * spreadSpeed * 0.65),
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8.5,
        scaleX: sx,
        scaleY: sy,
        scaleZ: sz,
        age: 0,
        maxAge: 28 + Math.random() * 14,
        splashed: false,
        isWet: false,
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
      this.spawnSandClumps(x, y, z, count, spreadSpeed);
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
    if (this.waterRipples.length >= 22) {
      const oldest = this.waterRipples.shift();
      if (oldest) {
        this.dioramaRoot.remove(oldest.mesh);
        oldest.mat.dispose();
      }
    }
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe6fbff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(this.rippleGeo, mat);
    mesh.position.set(x, this.waterHeightAt(x, z, this.elapsed) + 0.06, z);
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

  private attachFoamCollar(obs: WorldObstacle): void {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xf4fcff,
      alphaMap: this.textures.foamAlpha,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const mesh = new THREE.Mesh(this.foamCollarGeo, mat);
    const sx = obs.kind === 'keep' ? (obs.halfW ?? obs.radius) * 2.55 : obs.radius * 3.15;
    const sz = obs.kind === 'keep' ? (obs.halfD ?? obs.radius) * 2.55 : obs.radius * 3.15;
    mesh.scale.set(sx, 1, sz);
    mesh.position.set(obs.x, obs.baseY + 0.04, obs.z);
    mesh.renderOrder = 4;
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
        oldest.mat.dispose();
      }
    }
    // Mix of small coastal pools (0.55–0.95) and large pools (1.25–2.25)
    const isLarge = Math.random() < (sizeScale > 1.15 ? 0.52 : 0.28);
    const rx = (isLarge ? 1.18 + Math.random() * 0.72 : 0.52 + Math.random() * 0.42) * sizeScale;
    const rz = rx * (0.68 + Math.random() * 0.36);
    const baseOpacity = isLarge ? 0.46 + Math.random() * 0.12 : 0.36 + Math.random() * 0.12;
    const puddleCol = this.currentWaterColor.clone().lerp(this.currentSkyHorizon, 0.28).lerp(new THREE.Color(0x526b78), 0.38);
    const mat = new THREE.MeshBasicMaterial({
      color: puddleCol,
      alphaMap: this.textures.puddleAlpha,
      transparent: true,
      opacity: baseOpacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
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
      maxAge: maxAge ?? (isLarge ? 48 + Math.random() * 20 : 30 + Math.random() * 16),
      baseOpacity,
      mesh,
      mat,
    });
  }

  private clearPuddles(): void {
    for (const p of this.puddles) {
      this.dioramaRoot.remove(p.mesh);
      p.mat.dispose();
    }
    this.puddles = [];
  }

  private spawnSplashPlume(x: number, y: number, z: number, intensity = 1.0): void {
    if (this.particles.length > 120) return;
    const mistCount = Math.max(4, Math.min(11, Math.round(5 * intensity)));
    for (let i = 0; i < mistCount; i++) {
      const mat = new THREE.SpriteMaterial({
        color: i % 3 === 0 ? 0xd8f3ff : 0xf4fcff,
        map: this.textures.softParticleMap,
        transparent: true,
        opacity: Math.min(0.88, 0.56 + intensity * 0.2),
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      const size = (0.42 + Math.random() * 0.42) * Math.min(1.55, 0.8 + intensity * 0.4);
      sp.scale.setScalar(size);
      const ox = (Math.random() - 0.5) * 0.85 * intensity;
      const oz = (Math.random() - 0.5) * 0.55;
      sp.position.set(x + ox, y + 0.15 + Math.random() * 0.35, z + oz);
      sp.renderOrder = 9;
      this.dioramaRoot.add(sp);
      const spread = 2.6 + intensity * 1.9;
      this.particles.push({
        x: sp.position.x,
        y: sp.position.y,
        z: sp.position.z,
        vx: (Math.random() - 0.5) * spread,
        vy: (2.6 + Math.random() * 3.1) * Math.min(1.55, 0.85 + intensity * 0.4),
        vz: (Math.random() - 0.25) * 2.2 * intensity,
        age: 0,
        maxAge: 0.58 + Math.random() * 0.38,
        size,
        sprite: sp,
        mat,
      });
    }
    this.spawnBurst(x, y + 0.35, z, 0xe8f9ff, Math.round(5 * Math.min(1.6, intensity)));
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count = 8): void {
    if (this.particles.length > 90) return;
    for (let i = 0; i < count; i++) {
      // True camera-facing soft radial Sprite (no 3D sphere UV distortion!)
      const mat = new THREE.SpriteMaterial({
        color: colorHex,
        map: this.textures.softParticleMap,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.position.set(x, y, z);
      const s = 0.28 + Math.random() * 0.34;
      sp.scale.setScalar(s);
      this.dioramaRoot.add(sp);
      this.particles.push({
        x,
        y,
        z,
        vx: (Math.random() - 0.5) * 4.4,
        vy: 1.8 + Math.random() * 3.1,
        vz: (Math.random() - 0.5) * 4.4,
        age: 0,
        maxAge: 0.52 + Math.random() * 0.36,
        size: s,
        sprite: sp,
        mat,
      });
    }
  }

  private addWorldLabel(text: string, x: number, y: number, z: number, color: string): void {
    this.worldLabels.push({
      id: this.nextEntityId++,
      text,
      x,
      y,
      z,
      color,
      age: 0,
      maxAge: 1.25,
    });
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
    this.spawnBurst(item.x, item.baseY + 0.5, item.z, 0xfde047, 10);
    this.audio.playCoin(item.kind === 'bottle' ? 1.3 : item.kind === 'starfish' ? 1.15 : 1.0);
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
      if (!isFree) {
        const unitCost = getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket);
        const totalInvested = unitCost * (1 + (cell.stackLevel - 1) * 0.85);
        const refund = Math.round(totalInvested * (cell.collapsed ? 0.35 : 0.6));
        this.coins += refund;
        this.addWorldLabel(`+${refund}`, cell.x, y + 1.3, cell.z, '#fcd34d');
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
      this.refreshCellsVisual(this.getNeighborIds(cell));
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
          cell.fallProgress <= 0 &&
          cell.hp >= cell.maxHp &&
          cell.erosion <= 0.02 &&
          cell.wetness <= 0.05)
      )
        return;
      const missingRatio = cell.collapsed
        ? 1
        : Math.max(cell.maxHp > 0 ? (cell.maxHp - cell.hp) / cell.maxHp : 0, cell.erosion * 0.6);
      const unitCost = getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket);
      const repairCost = isFree ? 0 : Math.max(4, Math.round(unitCost * 0.45 * missingRatio));
      if (!isFree && this.coins < repairCost) {
        this.addWorldLabel('Koin kurang', cell.x, y + 1.5, cell.z, '#f87171');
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
      if (wasCollapsed) this.refreshCellsVisual(this.getNeighborIds(cell));
      this.spawnBurst(cell.x, y + 0.8, cell.z, 0x4ade80, 7);
      this.addWorldLabel('Diperbaiki', cell.x, y + 1.4, cell.z, '#4ade80');
      this.audio.playUpgrade();
      this.persistAutoSave();
      this.emitHud();
      return;
    }

    if (this.selectedTool === 'inspect') return;

    const buildKind = this.selectedTool;
    const spec = BUILD_CATALOG[buildKind];
    if (!spec) return;

    // Vertical Stacking! Clicking an existing wall/tower with the same tool raises it Lv.1 -> Lv.2 -> Lv.3
    if (cell.kind !== 'empty') {
      if (cell.collapsed) {
        const repairCost = isFree
          ? 0
          : Math.max(6, Math.round(getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket) * 0.45));
        if (!isFree && this.coins < repairCost) {
          this.addWorldLabel('Koin kurang', cell.x, y + 1.5, cell.z, '#f87171');
          return;
        }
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
        this.refreshCellsVisual(this.getNeighborIds(cell));
        this.spawnBurst(cell.x, y + 0.8, cell.z, 0x4ade80, 8);
        this.addWorldLabel('Dibangun Ulang', cell.x, y + 1.4, cell.z, '#4ade80');
        this.audio.playUpgrade();
        this.persistAutoSave();
        this.emitHud();
        return;
      }

      if (cell.kind === buildKind && spec.stackable && cell.stackLevel < 3) {
        const stackCost = isFree ? 0 : Math.round(getEffectiveCost(spec.cost, this.tools.bucket) * 0.85);
        if (!isFree && this.coins < stackCost) {
          this.addWorldLabel('Koin kurang', cell.x, y + 1.6, cell.z, '#f87171');
          return;
        }
        this.coins -= stackCost;
        cell.stackLevel += 1;
        cell.maxHp = getMaxHpForKind(buildKind, this.tools.shovel, cell.stackLevel);
        cell.hp = cell.maxHp;
        cell.erosion = 0;
        cell.wetness = 0;
        cell.wetHeight = 0;
        cell.waterStain = 0;
        cell.collapsed = false;
        cell.tiltAngle = 0;
        cell.tiltVel = 0;
        cell.fallProgress = 0;
        cell.hitShake = 0;
        this.refreshCellsVisual(this.getNeighborIds(cell));
        this.spawnBurst(cell.x, y + 1.2 + (cell.stackLevel - 1) * 0.65, cell.z, 0xefe8d9, 10);
        this.addWorldLabel(`Tingkat ${cell.stackLevel}`, cell.x, y + 2.2, cell.z, '#fde047');
        this.audio.playUpgrade();
        this.persistAutoSave();
        this.emitHud();
        return;
      }

      // Quick-repair only when genuinely damaged or eroded (not merely damp from tide)
      if (cell.hp < cell.maxHp || cell.erosion > 0.05) {
        const missingRatio = Math.max(
          cell.maxHp > 0 ? (cell.maxHp - cell.hp) / cell.maxHp : 0,
          cell.erosion * 0.5,
        );
        const unitCost = getEffectiveCost(BUILD_CATALOG[cell.kind].cost, this.tools.bucket);
        const repairCost = isFree ? 0 : Math.max(4, Math.round(unitCost * 0.45 * missingRatio));
        if (this.coins >= repairCost) {
          this.coins -= repairCost;
          cell.hp = cell.maxHp;
          cell.wetness = 0;
          cell.wetHeight = 0;
          cell.waterStain = 0;
          cell.erosion = 0;
          cell.tiltAngle = 0;
          cell.tiltVel = 0;
          cell.fallProgress = 0;
          cell.hitShake = 0;
          cell.wavePushX = 0;
          cell.wavePushZ = 0;
          cell.wavePushVx = 0;
          cell.wavePushVz = 0;
          this.spawnBurst(cell.x, y + 0.7, cell.z, 0x4ade80, 6);
          this.addWorldLabel('Diperbaiki', cell.x, y + 1.4, cell.z, '#4ade80');
          this.audio.playUpgrade();
          this.persistAutoSave();
          this.emitHud();
        }
      }
      return;
    }

    const cost = isFree ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
    if (!isFree && this.coins < cost) {
      this.addWorldLabel('Koin kurang', cell.x, y + 1.3, cell.z, '#f87171');
      return;
    }

    this.coins -= cost;
    const maxHp = getMaxHpForKind(buildKind, this.tools.shovel, 1);
    cell.kind = buildKind;
    cell.hp = maxHp;
    cell.maxHp = maxHp;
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
    cell.collapseStyle = pickRandomCollapseStyle(buildKind);
    cell.collapseDirX = (Math.random() - 0.5) * 1.4;
    cell.collapseSeed = Math.random() * 100;
    cell.wavePushX = 0;
    cell.wavePushZ = 0;
    cell.wavePushVx = 0;
    cell.wavePushVz = 0;
    cell.moundRise = 1;
    this.refreshCellsVisual(this.getNeighborIds(cell));
    this.spawnBurst(cell.x, y + 0.45, cell.z, 0xe8e0d0, 9);
    if (!isFree) this.addWorldLabel(`-${cost}`, cell.x, y + 1.4, cell.z, '#fde68a');
    this.audio.playPlace();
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
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;

    this.boundResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this.boundPointerDown = (e: PointerEvent) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    this.boundPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - this.lastHoverAt < 45) return;
      this.lastHoverAt = now;
      if (this.phase === 'idle' || this.phase === 'gameover') {
        this.previewGroup.visible = false;
        return;
      }
      this.updateMouse(e);
      this.raycaster.setFromCamera(_mouse, this.camera);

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
          const y = groundHeightAt(cell.x, cell.z, this.metrics);
          this.previewGroup.position.set(cell.x, y + 0.08, cell.z);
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
          } else if (this.selectedTool !== 'inspect') {
            const spec = BUILD_CATALOG[this.selectedTool];
            const cost = this.mode === 'sandbox' ? 0 : getEffectiveCost(spec.cost, this.tools.bucket);
            const canStack = cell.kind === this.selectedTool && !!spec.stackable && cell.stackLevel < 3;
            const valid = (cell.kind === 'empty' || canStack) && (this.mode === 'sandbox' || this.coins >= cost);
            ringMat.color.setHex(valid ? 0x22c55e : 0xf59e0b);
          }
          canvas.style.cursor = 'pointer';
          return;
        }
      }
      this.previewGroup.visible = false;
      canvas.style.cursor = 'grab';
    };

    this.boundPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 7) return;
      if (this.phase === 'idle' || this.phase === 'gameover') return;

      this.updateMouse(e);
      this.raycaster.setFromCamera(_mouse, this.camera);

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

      const tileHits = this.raycaster.intersectObjects(Array.from(this.tileMeshes.values()), false);
      if (tileHits.length > 0) {
        const cellId = tileHits[0].object.userData.cellId as string;
        const cell = this.grid.find((c) => c.id === cellId);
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
      this.emitHud();
    };

    window.addEventListener('resize', this.boundResize);
    canvas.addEventListener('pointerdown', this.boundPointerDown);
    canvas.addEventListener('pointermove', this.boundPointerMove);
    canvas.addEventListener('pointerup', this.boundPointerUp);
    canvas.addEventListener('webglcontextlost', this.boundContextLost);
    canvas.addEventListener('webglcontextrestored', this.boundContextRestored);
  }

  // --- Frame Updates ---
  private updateAtmosphere(dt: number): void {
    const tp = TIME_PALETTES[this.timeOfDay];
    const sp = SEASON_PALETTES[this.season];
    const k = Math.min(1, dt * 2.8);

    this.currentSunColor.lerp(_color.setHex(tp.sunColor), k);
    this.currentFogColor.lerp(_color.setHex(tp.fogColor), k);
    _color.setHex(tp.waterColor);
    _color2.setHex(sp.waterTintShift);
    _color.lerp(_color2, 0.32);
    this.currentWaterColor.lerp(_color, k);
    this.currentDeepWaterColor.lerp(_color.setHex(tp.waterDeep).multiplyScalar(0.46), k);
    this.currentSkyTop.lerp(_color.setHex(tp.skyTop), k);
    this.currentSkyHorizon.lerp(_color.setHex(tp.skyHorizon), k);
    this.currentHemiSky.lerp(_color.setHex(tp.hemiSky), k);
    this.currentHemiGround.lerp(_color.setHex(tp.hemiGround), k);
    this.currentRimColor.lerp(_color.setHex(tp.rimColor), k);
    const sand = SAND_PALETTES[this.sandPalette];
    this.currentFoamColor.lerp(_color.setHex(tp.foamColor), k);
    this.currentSandTint.lerp(this.getTargetSandColor(sand.beachTint, 0.14), k);
    this.currentCastleSand.lerp(this.getTargetSandColor(sand.castleTint, 0.14), k);
    this.currentDarkSand.lerp(this.getTargetSandColor(sand.darkTint, 0.14), k);
    this.currentWetRingColor.lerp(_color.setHex(sand.wetRingTint), k);
    this.currentStrataTint.lerp(this.getTargetSandColor(sand.strataTint, 0.16), k);
    this.currentGrassTint.lerp(_color.setHex(sp.grassTint), k);
    this.currentFoliage.lerp(_color.setHex(sp.foliage), k);
    this.currentFoliageAlt.lerp(_color.setHex(sp.foliageAlt), k);
    this.currentRock.lerp(_color.setHex(sp.rockTint), k);
    this.currentParticleColor.lerp(_color.setHex(sp.particleColor), k);
    this.currentLanternGlow = THREE.MathUtils.lerp(this.currentLanternGlow, tp.lanternGlow, k);

    this.sunLight.position.x = THREE.MathUtils.damp(this.sunLight.position.x, tp.sunPos[0], 2.2, dt);
    this.sunLight.position.y = THREE.MathUtils.damp(this.sunLight.position.y, tp.sunPos[1], 2.2, dt);
    this.sunLight.position.z = THREE.MathUtils.damp(this.sunLight.position.z, tp.sunPos[2], 2.2, dt);
    this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, tp.sunIntensity, 2.2, dt);
    this.hemiLight.intensity = THREE.MathUtils.damp(this.hemiLight.intensity, tp.hemiIntensity, 2.2, dt);
    this.rimLight.intensity = THREE.MathUtils.damp(this.rimLight.intensity, tp.rimIntensity, 2.2, dt);
    this.fog.density = THREE.MathUtils.damp(this.fog.density, tp.fogDensity, 2.2, dt);

    this.syncAtmosphereUniforms();

    this.placedMap.forEach((rec) => {
      if (rec.visual.lanternLight) {
        rec.visual.lanternLight.intensity = this.currentLanternGlow * 1.95;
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
    this.controls.update();
    this.clampCameraTarget();

    // Hybrid Ocean Sea-State (Otomatis cycles smoothly with time & surges on incoming waves; manual overrides lock level)
    let hasBigWave = false;
    let hasAnyWave = this.waves.length > 0;
    for (const w of this.waves) {
      if (w.isBig) hasBigWave = true;
    }
    this.seaWaveSurgeBoost = THREE.MathUtils.lerp(
      this.seaWaveSurgeBoost,
      hasBigWave ? 1.0 : hasAnyWave ? 0.58 : 0.0,
      dt * (hasAnyWave ? 2.6 : 0.28),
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
    const preset = SEA_STATE_PRESETS[this.activeSeaState];
    const blend = Math.min(1, dt * (this.seaStateMode === 'auto' ? 0.72 : 1.45));
    this.seaLevelOffset = THREE.MathUtils.lerp(
      this.seaLevelOffset,
      preset.levelOffset + this.seaWaveSurgeBoost * 0.12,
      blend,
    );
    this.seaFoamScale = THREE.MathUtils.lerp(
      this.seaFoamScale,
      preset.foamScale + this.seaWaveSurgeBoost * 0.28,
      blend,
    );
    this.seaSwashReach = THREE.MathUtils.lerp(this.seaSwashReach, preset.swashReach, blend);
    this.seaSpeedScale = THREE.MathUtils.lerp(this.seaSpeedScale, preset.speedScale, blend);
    this.seaTideAmp = THREE.MathUtils.lerp(this.seaTideAmp, preset.tideAmp, blend);

    // Decay or energize dynamic ocean chop so the sea visually surges during wave events
    let targetChop = preset.chop;
    for (const w of this.waves) {
      targetChop = Math.max(targetChop, w.isBig ? 1.52 : 0.96);
    }
    this.oceanChop = THREE.MathUtils.lerp(
      this.oceanChop,
      targetChop,
      dt * (targetChop > this.oceanChop ? 3.2 : 0.55),
    );
    this.waterUniforms.uChop.value = this.oceanChop;
    this.waterUniforms.uFoamScale.value = this.seaFoamScale;
    this.waterUniforms.uSeaLevel.value = this.seaLevelOffset;
    // Track live tide height so ocean whitecap foam only appears on actual crests above tide
    const liveSpeed = this.seaSpeedScale + this.oceanChop * 0.34;
    const liveTide =
      Math.sin(this.elapsed * liveSpeed * 1.15) * (this.seaTideAmp + this.oceanChop * 0.045) +
      Math.sin(this.elapsed * 0.53) * (0.025 + this.seaTideAmp * 0.16);
    this.waterUniforms.uWaterBaseY.value = m.waterLevel + this.seaLevelOffset + liveTide;

    // Gentle ambient swash in idle/sandbox so the ocean feels naturally alive and connected
    if (this.phase === 'prep' && this.mode === 'sandbox' && this.waves.length === 0) {
      this.ambientSwashTimer -= dt;
      if (this.ambientSwashTimer <= 0) {
        this.ambientSwashTimer = 11 + Math.random() * 5;
        // Subtle periodic sea swell without destroying castles on its own
        this.oceanChop = Math.max(this.oceanChop, 0.36);
      }
    }

    // Flush carved beach sand heightfield at ~10 Hz when waves erode shoreline
    if (this.sandErosionDirty) {
      this.sandErosionAccum += dt;
      if (this.sandErosionAccum >= 0.1) {
        this.updateBeachGeometryFromErosion();
        this.sandErosionAccum = 0;
      }
    }

    // Animate unified 3D ocean surface AND all 3 synchronized glass walls + depth attributes + top rim lines!
    if (this.waterTopGeo) {
      const oPos = this.waterTopGeo.attributes.position as THREE.BufferAttribute;
      const oDepth = this.waterTopGeo.attributes.aDepth as THREE.BufferAttribute | undefined;
      for (let i = 0; i < oPos.count; i++) {
        const bx = this.waterTopBasePos[i * 3];
        const bz = this.waterTopBasePos[i * 3 + 2] + this.waterTopCenterZ;
        const wy = this.waterHeightAt(bx, bz, this.elapsed);
        oPos.setY(i, wy);
        if (oDepth) {
          oDepth.setX(i, Math.max(0, wy - this.effectiveGroundY(bx, bz)));
        }
      }
      oPos.needsUpdate = true;
      if (oDepth) oDepth.needsUpdate = true;
      this.normalFrameCounter++;
      if (!this.isSoftwareGl && this.normalFrameCounter % 2 === 0) {
        this.waterTopGeo.computeVertexNormals();
      }
    }

    for (const wall of this.waterWalls) {
      const wPos = wall.geo.attributes.position as THREE.BufferAttribute;
      const wDepth = wall.geo.attributes.aWallDepth as THREE.BufferAttribute | undefined;
      const lPos = wall.rimLine.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < wall.pts.length; i++) {
        const [wx, wz] = wall.pts[i];
        const topY = this.waterHeightAt(wx, wz, this.elapsed);
        const botY = Math.min(this.effectiveGroundY(wx, wz), topY);
        const colSpan = Math.max(0.05, topY - botY);
        wPos.setY(i * 2, topY);
        wPos.setY(i * 2 + 1, botY);
        if (wDepth) {
          wDepth.setX(i * 2, 0.0);
          wDepth.setX(i * 2 + 1, Math.min(1.0, colSpan / 2.6));
        }
        lPos.setXYZ(i, wx, topY + 0.015, wz);
      }
      wPos.needsUpdate = true;
      if (wDepth) wDepth.needsUpdate = true;
      lPos.needsUpdate = true;
    }

    // Update encoded 1D shoreline profile texture so water shader tracks exact curved eroded shore edge!
    const centerShoreZ = this.shorelineZAt(0, this.elapsed);
    this.waterUniforms.uShoreZ.value = centerShoreZ;
    for (let i = 0; i < this.shoreSamples; i++) {
      const wx = THREE.MathUtils.lerp(-m.halfW, m.halfW, i / (this.shoreSamples - 1));
      const sz = this.shorelineZAt(wx, this.elapsed);
      const norm = THREE.MathUtils.clamp((sz - m.minZ) / m.depth, 0, 1);
      const byte = Math.round(norm * 255);
      const p = i * 4;
      this.shoreData[p] = byte;
      this.shoreData[p + 1] = byte;
      this.shoreData[p + 2] = byte;
      this.shoreData[p + 3] = 255;
    }
    this.shoreTex.needsUpdate = true;

    // Gentle tide-synced ambient ocean surf audio swell!
    const tideNorm = (Math.sin(this.elapsed * 1.15) + 1) * 0.5;
    let activeWavePower = 0;
    for (const w of this.waves) {
      activeWavePower += w.isBig ? 0.95 : 0.55;
    }
    this.audio.updateSurfLevel(tideNorm, Math.min(1.5, activeWavePower));

    // Subtle occasional tiny foam laps at the advancing shoreline edge
    this.ambientLapTimer -= dt;
    if (this.ambientLapTimer <= 0 && Math.cos(this.elapsed * 1.15) > 0.25) {
      this.ambientLapTimer = 0.75 + Math.random() * 0.7;
      const lx = (Math.random() - 0.5) * (m.width - 2.2);
      const lz = this.shorelineZAt(lx, this.elapsed);
      this.spawnBurst(lx, this.effectiveGroundY(lx, lz) + 0.08, lz, 0xf2fbff, 2);
    }

    if (this.foamStrip && this.foamGeo) {
      this.foamStrip.position.z = 0;
      const fPos = this.foamGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < fPos.count; i++) {
        const fx = this.foamBasePos[i * 3];
        const fzLocal = this.foamBasePos[i * 3 + 2];
        const shoreZ = this.shorelineZAt(fx, this.elapsed);
        const wz = shoreZ + fzLocal * (0.72 + this.seaFoamScale * 0.38) + 0.12;
        const gy = this.effectiveGroundY(fx, wz);
        const wy = this.waterHeightAt(fx, wz, this.elapsed);
        fPos.setZ(i, wz);
        fPos.setY(i, Math.max(gy, wy) + 0.025);
      }
      fPos.needsUpdate = true;
      const tideVel = Math.cos(this.elapsed * liveSpeed * 1.15);
      this.foamMat.opacity = Math.min(
        0.86,
        (0.16 + this.seaFoamScale * 0.42 + Math.max(0, tideVel) * 0.16 + this.oceanChop * 0.16),
      );
    }

    if (this.foamBackStrip && this.foamBackGeo && this.foamBackBasePos) {
      this.foamBackStrip.position.z = 0;
      const bPos = this.foamBackGeo.attributes.position as THREE.BufferAttribute;
      const swashShift = Math.sin(this.elapsed * liveSpeed * 1.15 - 0.9) * (0.18 + this.seaSwashReach * 0.32);
      for (let i = 0; i < bPos.count; i++) {
        const fx = this.foamBackBasePos[i * 3];
        const fzLocal = this.foamBackBasePos[i * 3 + 2];
        const shoreZ = this.shorelineZAt(fx, this.elapsed);
        const wz = shoreZ + fzLocal * (0.78 + this.seaFoamScale * 0.45) - 0.34 - swashShift;
        const gy = this.effectiveGroundY(fx, wz);
        const wy = this.waterHeightAt(fx, wz, this.elapsed);
        bPos.setZ(i, wz);
        bPos.setY(i, Math.max(gy, wy) + 0.018);
      }
      bPos.needsUpdate = true;
      this.foamBackMat.opacity = Math.min(
        0.58,
        Math.max(0.04, this.seaFoamScale * 0.3 + this.oceanChop * 0.14),
      );
    }

    // Update dynamic coastal puddles (small & large pools in eroded hollows & after high tide/waves!)
    this.puddleSpawnTimer -= dt;
    if (this.puddleSpawnTimer <= 0) {
      this.puddleSpawnTimer = this.activeSeaState === 'high' ? 4.2 : this.activeSeaState === 'moderate' ? 8.5 : 15.0;
      if (this.activeSeaState !== 'calm' || this.getSandErosionPercent() > 6) {
        const px = (Math.random() - 0.5) * (m.width - 2.4);
        const pz = this.shorelineZAt(px, this.elapsed) - (0.55 + Math.random() * 1.9);
        this.spawnPuddle(px, pz, this.activeSeaState === 'high' ? 1.22 : 0.92);
      }
    }
    const dryRate = this.activeSeaState === 'calm' ? 1.55 : this.activeSeaState === 'high' ? 0.55 : 1.0;
    for (let i = this.puddles.length - 1; i >= 0; i--) {
      const p = this.puddles[i];
      p.age += dt * dryRate;
      const life = p.age / p.maxAge;
      if (life >= 1) {
        this.dioramaRoot.remove(p.mesh);
        p.mat.dispose();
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

    // Update dynamic wetness canvas texture (~12 Hz for crisp shoreline sync)
    this.wetAccum += dt;
    if (this.wetAccum >= 0.082) {
      this.updateWetnessTexture(this.wetAccum);
      this.wetAccum = 0;
    }

    // Shimmering underwater caustics scrolling gently across seabed
    this.textures.causticsMap.offset.x = (this.elapsed * 0.045) % 1;
    this.textures.causticsMap.offset.y = (this.elapsed * 0.032) % 1;
    if (this.causticsMat) {
      this.causticsMat.opacity = this.timeOfDay === 'night' ? 0.08 : 0.28;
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
        const sway = Math.sin(this.elapsed * 2.1 + g.phase + g.x * 0.35) * 0.14;
        _dummy.position.set(g.x, g.y, g.z);
        _dummy.rotation.set(sway * 0.5 - g.bend, g.rotY, sway);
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
        const wave = Math.sin(this.elapsed * (1.6 + this.oceanChop * 0.6) + sw.phase) * (0.24 + this.oceanChop * 0.14);
        _dummy.position.set(sw.x, sw.y, sw.z);
        _dummy.rotation.set(wave * 0.5 - sw.bend, sw.rotY, wave);
        _dummy.scale.set(sw.scale, sw.scale, sw.scale);
        _dummy.updateMatrix();
        this.seaweedInstanced.setMatrixAt(i, _dummy.matrix);
      }
      this.seaweedInstanced.instanceMatrix.needsUpdate = true;
    }

    // Swaying curved palm fronds (reacts to ocean storm chop, wave tilt impulse & progressive droop damage!)
    this.palms.forEach((p, idx) => {
      const palmObs = this.worldObstacles.find((o) => o.kind === 'palm' && o.mesh === p.group);
      const tiltBend = palmObs ? palmObs.tiltAngle : 0;
      const dmgDroop = palmObs ? palmObs.damage * 0.52 : 0;
      p.crown.rotation.z = Math.sin(this.elapsed * (1.05 + this.oceanChop * 0.45) + idx * 1.2) * (0.045 + this.oceanChop * 0.032);
      p.crown.rotation.x = tiltBend * 0.45 + dmgDroop * 0.35;
      p.fronds.forEach((f, fi) => {
        f.rotation.x =
          Math.sin(this.elapsed * (1.7 + this.oceanChop * 0.5) + idx + fi * 0.7) * (0.075 + this.oceanChop * 0.045) +
          tiltBend * 0.65 +
          dmgDroop * (0.72 + (fi % 3) * 0.14);
      });
    });

    // Sailboat live wave physics: buoyancy, drift push, weathervane yaw, sail billow, pennant flutter, wake & wet hull!
    if (this.sailboat) {
      const returnK = 0.65;
      this.boatVx += (this.boatHomeX - this.boatX) * returnK * dt;
      this.boatVz += (this.boatHomeZ - this.boatZ) * returnK * dt;
      const boatDamp = Math.exp(-2.1 * dt);
      this.boatVx *= boatDamp;
      this.boatVz *= boatDamp;
      this.boatX += this.boatVx * dt;
      this.boatZ += this.boatVz * dt;

      // Clamp cleanly inside glass tank & seaward of shallow shore
      const boatLimX = m.halfW - 1.35;
      if (this.boatX < -boatLimX) {
        this.boatX = -boatLimX;
        this.boatVx *= -0.45;
      } else if (this.boatX > boatLimX) {
        this.boatX = boatLimX;
        this.boatVx *= -0.45;
      }
      const minBoatZ = this.shorelineZAt(this.boatX, this.elapsed) + 1.15;
      const maxBoatZ = m.maxZ - 1.25;
      if (this.boatZ < minBoatZ) {
        this.boatZ = minBoatZ;
        this.boatVz = Math.max(0.25, -this.boatVz * 0.45);
      } else if (this.boatZ > maxBoatZ) {
        this.boatZ = maxBoatZ;
        this.boatVz *= -0.45;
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

      // Smooth weathervane yaw blending toward velocity direction when drifting
      const boatSpeed = Math.hypot(this.boatVx, this.boatVz);
      const idleYaw = 0.78 + Math.sin(this.elapsed * 0.65) * 0.06;
      let targetYaw = idleYaw + this.boatVx * 0.14;
      if (boatSpeed > 0.35) {
        const velAngle = Math.atan2(this.boatVx, this.boatVz);
        const blend = THREE.MathUtils.clamp((boatSpeed - 0.35) * 0.35, 0, 0.38);
        targetYaw = idleYaw + Math.sin(velAngle - idleYaw) * blend;
      }
      this.boatYaw = THREE.MathUtils.damp(this.boatYaw, targetYaw, 3.8, dt);

      this.sailboat.rotation.set(
        (hBack - hFront) * 0.6 + this.boatPitchVel * 0.28,
        this.boatYaw,
        (hLeft - hRight) * 0.82 + this.boatRollVel * 0.34,
      );

      // Sail billow & pennant flutter driven by oceanChop + boat motion
      if (this.sailboatSailMesh) {
        const gust = 1 + Math.sin(this.elapsed * (2.6 + this.oceanChop * 1.8)) * (0.06 + this.oceanChop * 0.08);
        this.sailboatSailMesh.scale.z = gust + Math.min(0.24, boatSpeed * 0.08);
        this.sailboatSailMesh.rotation.y = Math.sin(this.elapsed * 1.9) * (0.06 + this.oceanChop * 0.08) + this.boatRollVel * 0.08;
      }
      if (this.sailboatPennantMesh) {
        this.sailboatPennantMesh.rotation.y =
          Math.sin(this.elapsed * (6.2 + this.oceanChop * 4.5)) * (0.28 + this.oceanChop * 0.18);
      }

      // Subtle wake foam ripples when sailboat moves through water
      if (boatSpeed > 0.25) {
        this.boatWakeTimer -= dt;
        if (this.boatWakeTimer <= 0) {
          this.boatWakeTimer = Math.max(0.22, 0.62 - boatSpeed * 0.12);
          this.spawnWaterRipple(
            this.boatX - this.boatVx * 0.18,
            this.boatZ - this.boatVz * 0.18,
            1.4 + Math.min(1.4, boatSpeed * 0.45),
          );
        }
      }

      this.boatWetness = Math.max(0, this.boatWetness - dt * 0.045);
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
      obs.wetness = Math.max(0, obs.wetness - dt * 0.024);
      obs.waterStain = Math.max(0, obs.waterStain - dt * 0.013);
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
      const shakeX = obs.hitShake > 0.01 ? Math.sin(this.elapsed * 34 + obs.homeX) * 0.032 * obs.hitShake : 0;
      const toppleLift = obs.toppled ? 0.14 : 0;
      const shrubSway =
        obs.kind === 'shrub'
          ? Math.sin(this.elapsed * (1.45 + this.oceanChop * 0.4) + oi * 0.9) * 0.045 * (1 + this.oceanChop * 0.55)
          : 0;
      if (obs.kind === 'palm' || obs.kind === 'shrub') {
        obs.mesh.position.set(
          obs.x + shakeX * 0.4,
          gy - 0.06 + toppleLift,
          obs.z,
        );
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle,
          (obs.baseRotY ?? 0) + obs.restRotY,
          obs.restTiltZ + shrubSway,
        );
      } else if (obs.kind === 'rock') {
        const sc = Math.max(0.84, 1 - obs.erosion * 0.14);
        obs.mesh.position.set(
          obs.x + shakeX,
          gy + obs.radius * obs.baseScaleY * 0.28 - 0.14 - obs.erosion * 0.08,
          obs.z,
        );
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.55,
          obs.restRotY,
          obs.restTiltZ,
        );
        obs.mesh.scale.setScalar(sc);
      } else if (obs.kind === 'lighthouse') {
        obs.mesh.position.set(obs.x + shakeX * 0.5, gy - 0.12 - obs.erosion * 0.08, obs.z);
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.25,
          (obs.baseRotY ?? -0.65) + obs.restRotY,
          obs.restTiltZ,
        );
      } else if (obs.kind === 'keep') {
        obs.mesh.position.set(obs.x + shakeX * 0.6, gy - 0.08 - obs.erosion * 0.06, obs.z);
        obs.mesh.rotation.set(
          obs.restTiltX + obs.tiltAngle * 0.16,
          obs.restRotY,
          obs.restTiltZ,
        );
        this.applyMeltAttachments(obs.meltAttachments, obs.erosion, true);
      }

      const dampK = Math.max(obs.wetness * 0.92, obs.waterStain * 0.55);
      const bruiseK = Math.min(0.62, obs.damage * 0.52);
      if (obs.damageUniform) {
        obs.damageUniform.value = obs.damage;
      }
      if (obs.kind === 'shrub') {
        const squash = Math.max(0.58, 1 - obs.damage * 0.34);
        obs.mesh.scale.set(1 + obs.damage * 0.16, squash, 1 + obs.damage * 0.16);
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
      }
      if (obs.wetBaseRing) {
        (obs.wetBaseRing.material as THREE.MeshStandardMaterial).opacity = Math.max(
          obs.wetness * 0.62,
          obs.waterStain * 0.44,
        );
      }
      if (obs.foamCollar && obs.foamCollarMat) {
        obs.foamCollar.position.set(obs.x, Math.max(gy + 0.04, this.waterHeightAt(obs.x, obs.z, this.elapsed) + 0.02), obs.z);
        obs.foamCollar.rotation.y = this.elapsed * 0.14 + oi * 1.1;
        const targetFoam = (inSwash ? 0.56 : obs.wetness * 0.44) * Math.min(1.25, 0.35 + this.seaFoamScale * 0.78);
        obs.foamCollarMat.opacity = THREE.MathUtils.lerp(obs.foamCollarMat.opacity, targetFoam, dt * 3.0);
        obs.foamCollarMat.color.copy(this.currentFoamColor);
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

      // Gentle seaward undertow pull when wet in swash zone (scaled by buoyancy / inverse mass)
      if (lp.z < m.shoreZ + 0.5 && lp.z > m.shoreZ - 2.8 && Math.abs(lp.vz) < 1.2) {
        lp.vz += (0.16 + lp.buoyancy * 0.24) * dt;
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
      lp.wetness = Math.max(0, lp.wetness - dt * 0.032);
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

    // Circling animated seagulls overhead
    this.seagulls.forEach((g) => {
      g.angle += g.speed * dt;
      g.flapPhase += dt * 5.6;
      const gx = Math.cos(g.angle) * g.radius;
      const gz = Math.sin(g.angle) * g.radius * 0.82;
      const gy = g.altitude + Math.sin(this.elapsed * 0.9 + g.angle * 2) * 0.55;
      g.group.position.set(gx, gy, gz);
      g.group.rotation.y = -g.angle;
      const flap = Math.sin(g.flapPhase) * 0.48;
      g.wingL.rotation.z = -flap;
      g.wingR.rotation.z = flap;
    });

    // Drifting puffy clouds + terrain/ocean-hugging soft ground shadows
    this.clouds.forEach((c) => {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 42) c.mesh.position.x = -42;
      const sx = c.mesh.position.x * 0.45;
      const sz = c.shadow.position.z;
      const sy = Math.max(this.effectiveGroundY(sx, sz), this.waterHeightAt(sx, sz, this.elapsed)) + 0.06;
      c.shadow.position.set(sx, sy, sz);
      (c.shadow.material as THREE.MeshBasicMaterial).opacity =
        this.timeOfDay === 'night' ? 0.0 : this.timeOfDay === 'sunset' ? 0.05 : 0.095;
    });

    // Fluttering keep flags
    this.keepFlags.forEach((f, idx) => {
      f.rotation.y = Math.sin(this.elapsed * 4.4 + idx) * 0.18;
    });

    // Seasonal floating particles
    const pArr = this.seasonalPoints.geometry.attributes.position as THREE.BufferAttribute;
    const isWinter = this.season === 'winter';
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

    // Pop-in, wetness drying, soft slumping erosion, swaying grass & flags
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
        const baseY = this.effectiveGroundY(cell.x, cell.z) - 0.03;

        // Ambient lapping tide synced to EXACT shorelineZAt(cell.x, elapsed)!
        const exactShoreZ = this.shorelineZAt(cell.x, this.elapsed);
        if (cell.z > exactShoreZ - 0.55) {
          cell.wetness = Math.max(cell.wetness, 0.48);
          cell.wetHeight = Math.max(cell.wetHeight, 0.34);
          cell.waterStain = Math.max(cell.waterStain, 0.62);
        }

        // Slow natural drying fade: active wetness ~36s, lingering tide-line mark ~58s!
        cell.wetness = Math.max(0, cell.wetness - dt * 0.028);
        cell.waterStain = Math.max(0, cell.waterStain - dt * 0.017);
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

        // Smooth wet darkening + damp matte-satin roughness across rocks, driftwood, grass, shells, starfish, wood!
        if (rec.visual.wetMaterials) {
          const dampK = Math.max(cell.wetness * 0.92, cell.waterStain * 0.55);
          for (const wm of rec.visual.wetMaterials) {
            _color.setHex(wm.baseHex);
            _color2.setHex(wm.wetHex);
            wm.mat.color.copy(_color).lerp(_color2, dampK);
            wm.mat.roughness = THREE.MathUtils.lerp(wm.baseRoughness, wm.wetRoughness, dampK);
          }
        }

        let effectiveErosion = cell.erosion;

        if (!cell.collapsed) {
          if (isResilientProp) {
            // Grass bends flat with waves & droops with erosion; rocks settle/wear; driftwood buoys, shifts & wears!
            const springK = cell.kind === 'grass' ? 8.5 : cell.kind === 'driftwood' ? 12.0 : 20.0;
            const springF = -cell.tiltAngle * springK;
            cell.tiltVel = (cell.tiltVel + springF * dt) * Math.exp(-dt * (cell.kind === 'grass' ? 2.6 : 4.6));
            cell.tiltAngle += cell.tiltVel * dt;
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
            // SMOOTH ZERO-POP collapse transitions (gentle organic easing per randomized style!)
            const speed = style === 'topple' ? 0.92 : style === 'shift' ? 0.85 : 0.72;
            cell.fallProgress = Math.min(1, cell.fallProgress + dt * speed);
            const t = cell.fallProgress;
            const easeIn = t * t * (3 - 2 * t);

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
                cell.permTiltZ + cell.collapseDirX * easeIn * 0.38,
              );
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.12),
                bounce * (1 - easeIn * 0.32),
                bounce * (1 + easeIn * 0.1),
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
                cell.permTiltZ + cell.collapseDirX * easeIn * 0.35,
              );
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.22),
                bounce * Math.max(0.28, 1 - easeIn * 0.72),
                bounce * (1 + easeIn * 0.18),
              );
            } else if (style === 'slump') {
              effectiveErosion = 1.0 + easeIn * 0.42;
              rec.visual.group.position.set(cell.x + cell.permPushX, baseY - easeIn * 0.22, cell.z + cell.permPushZ - easeIn * 0.1);
              rec.visual.group.rotation.set(cell.permTiltX - easeIn * 0.12, cell.permRotY, cell.permTiltZ + Math.sin(t * Math.PI * 2 + cell.collapseSeed) * 0.05 * (1 - t));
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.38),
                bounce * Math.max(0.24, 1 - easeIn * 0.76),
                bounce * (1 + easeIn * 0.34),
              );
            } else {
              // 'melt': uneven vertex melting shader smoothly settles into a wide wet mound!
              effectiveErosion = 1.0 + easeIn * 0.48;
              rec.visual.group.position.set(cell.x + cell.permPushX, baseY - easeIn * 0.26, cell.z + cell.permPushZ - easeIn * 0.14);
              rec.visual.group.rotation.set(cell.permTiltX - easeIn * 0.1, cell.permRotY, cell.permTiltZ + cell.collapseDirX * easeIn * 0.08);
              rec.visual.group.scale.set(
                bounce * (1 + easeIn * 0.32),
                bounce * Math.max(0.26, 1 - easeIn * 0.72),
                bounce * (1 + easeIn * 0.3),
              );
            }

            if (cell.fallProgress >= 1) {
              cell.collapsed = true;
              cell.hp = 0;
              cell.moundRise = 0.68; // gentle settle-in transition (no sudden pop!)
              const cy = this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ);
              const sandCol = SAND_PALETTES[this.sandPalette].particleHex;
              this.spawnSandClumps(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.35, 8, 3.1);
              this.spawnSplashPlume(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.35, 1.15);
              this.spawnBurst(cell.x + cell.permPushX, cy + 0.42, cell.z + cell.permPushZ - 0.45, sandCol, 12);
              this.spawnWaterRipple(cell.x + cell.permPushX, Math.max(m.shoreZ - 0.5, cell.z + cell.permPushZ), 3.0);
              this.spawnPuddle(cell.x + cell.permPushX, cell.z + cell.permPushZ + 0.25, 1.18);
              this.addWorldLabel(
                style === 'topple' ? 'Ambruk!' : style === 'melt' ? 'Meleleh!' : 'Runtuh!',
                cell.x + cell.permPushX,
                cy + 1.45,
                cell.z + cell.permPushZ,
                '#fdba74',
              );
              this.audio.playSandCollapse(style === 'topple');
              this.getNeighborIds(cell).forEach((id) => toppleCollapsedIds.add(id));
            }
          } else {
            // Live progressive erosion before collapse + permanent drag/tilt accumulation!
            const targetTilt = -cell.erosion * (style === 'topple' ? 0.38 : style === 'shift' ? 0.24 : 0.1);
            const springForce = (targetTilt - cell.tiltAngle) * 16.0;
            cell.tiltVel = (cell.tiltVel + springForce * dt) * Math.exp(-dt * 4.5);
            cell.tiltAngle += cell.tiltVel * dt;
            const shakeZ =
              cell.hitShake > 0.01 ? Math.sin(this.elapsed * 40 + cell.collapseSeed) * 0.048 * cell.hitShake : 0;
            const shiftSide = style === 'shift' ? cell.erosion * cell.collapseDirX * 0.14 : 0;
            const slumpY = useShaderMelt ? 1 - cell.erosion * 0.16 : 1 - cell.erosion * 0.05;
            const bulgeXZ = useShaderMelt ? 1 + cell.erosion * 0.14 : 1 + cell.erosion * 0.04;
            rec.visual.group.position.set(
              cell.x + cell.permPushX + cell.wavePushX + shiftSide,
              baseY,
              cell.z + cell.permPushZ + cell.wavePushZ,
            );
            rec.visual.group.rotation.set(
              cell.permTiltX + cell.tiltAngle,
              cell.permRotY + (style === 'shift' ? cell.erosion * cell.collapseDirX * 0.12 : 0),
              cell.permTiltZ + shakeZ + (style === 'topple' ? cell.erosion * cell.collapseDirX * 0.09 : 0),
            );
            rec.visual.group.scale.set(bounce * bulgeXZ, bounce * slumpY, bounce * bulgeXZ);
          }
        } else {
          // Collapsed mound retains permanent drag displacement so big waves visibly smear/slide ruins!
          cell.moundRise = THREE.MathUtils.damp(cell.moundRise, 1.0, 5.5, dt);
          rec.visual.group.position.set(
            cell.x + cell.permPushX + cell.wavePushX * 0.4,
            this.effectiveGroundY(cell.x + cell.permPushX, cell.z + cell.permPushZ) - 0.03,
            cell.z + cell.permPushZ + cell.wavePushZ * 0.4,
          );
          rec.visual.group.rotation.set(cell.permTiltX * 0.25, cell.permRotY, cell.permTiltZ * 0.25);
          rec.visual.group.scale.set(bounce, bounce * cell.moundRise, bounce);
        }

        this.applyMeltAttachments(
          rec.visual.meltAttachments,
          effectiveErosion,
          useShaderMelt && !cell.collapsed,
        );

        if (rec.visual.wetUniforms) {
          rec.visual.wetUniforms.uWet.value = cell.wetness;
          rec.visual.wetUniforms.uWetHeight.value = Math.max(0.08, cell.wetHeight);
          rec.visual.wetUniforms.uStain.value = cell.waterStain;
          rec.visual.wetUniforms.uErosion.value = cell.collapsed ? 0 : effectiveErosion;
          rec.visual.wetUniforms.uMeltMode.value = useShaderMelt && !cell.collapsed ? 1.0 : 0.0;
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
        rec.visual.flagMesh.rotation.y =
          Math.sin(this.elapsed * 4.5 + rec.visual.group.position.x) * 0.22 +
          (cell ? cell.hitShake * 0.28 : 0);
      }
      if (rec.visual.grassGroup) {
        const s = Math.sin(this.elapsed * 2.2 + rec.visual.group.position.x) * 0.12;
        rec.visual.grassGroup.rotation.z = s;
        rec.visual.grassGroup.rotation.x = s * 0.5;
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

    // Burst particles (smooth radial camera-facing Sprite fade + clean disposal)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      p.vy -= 9.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.sprite.position.set(p.x, Math.max(0.1, p.y), p.z);
      const life = Math.max(0, 1 - p.age / p.maxAge);
      p.sprite.scale.setScalar(Math.max(0.04, p.size * (0.65 + (1 - life) * 0.72)));
      p.mat.opacity = life * life * 0.88;
      if (p.age >= p.maxAge) {
        this.dioramaRoot.remove(p.sprite);
        p.mat.dispose();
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

    // Physical falling & tumbling sand clumps (gravity, slope bounce, friction, wall collisions)
    for (let i = this.sandClumps.length - 1; i >= 0; i--) {
      const sc = this.sandClumps[i];
      sc.age += dt;
      sc.vy -= 12.5 * dt;
      sc.x += sc.vx * dt;
      sc.y += sc.vy * dt;
      sc.z += sc.vz * dt;
      sc.rotX += sc.vRot * dt;
      sc.rotZ += sc.vRot * 0.6 * dt;

      // Ground bounce & friction along sloped (eroded!) beach
      const gy = this.effectiveGroundY(sc.x, sc.z);
      const restY = gy + 0.1 * sc.scaleY;
      if (sc.y <= restY) {
        sc.y = restY;
        if (Math.abs(sc.vy) > 1.0) {
          sc.vy = -sc.vy * 0.28;
          sc.vx *= 0.68;
          sc.vz *= 0.68;
          sc.vRot *= 0.55;
        } else {
          sc.vy = 0;
          sc.vx *= Math.exp(-6.5 * dt);
          sc.vz *= Math.exp(-6.5 * dt);
          sc.vRot *= Math.exp(-6.5 * dt);
        }
      }

      // Lightweight pushback collision against standing solid sand structures
      for (const cell of this.grid) {
        if (
          cell.collapsed ||
          cell.fallProgress > 0 ||
          (cell.kind !== 'wall' && cell.kind !== 'breakwater' && cell.kind !== 'tower')
        ) {
          continue;
        }
        const dx = sc.x - cell.x;
        const dz = sc.z - cell.z;
        const halfExtent = cell.kind === 'breakwater' ? 0.96 : 0.88;
        if (Math.abs(dx) < halfExtent && Math.abs(dz) < halfExtent) {
          const wallTop =
            this.effectiveGroundY(cell.x, cell.z) +
            (cell.kind === 'tower' ? 1.8 : 1.05) * (0.7 + cell.stackLevel * 0.45);
          if (sc.y < wallTop) {
            const penX = halfExtent - Math.abs(dx);
            const penZ = halfExtent - Math.abs(dz);
            if (penX < penZ) {
              const s = dx >= 0 ? 1 : -1;
              sc.x = cell.x + s * halfExtent;
              if (sc.vx * s < 0) sc.vx = -sc.vx * 0.35;
            } else {
              const s = dz >= 0 ? 1 : -1;
              sc.z = cell.z + s * halfExtent;
              if (sc.vz * s < 0) sc.vz = -sc.vz * 0.35;
            }
          }
        }
      }

      // Splash ripple, wet sand darkening & gentle swash drag/dissolve when submerged
      const wy = this.waterHeightAt(sc.x, sc.z, this.elapsed);
      if (!sc.isWet && (sc.y < wy + 0.14 || sc.z > this.shorelineZAt(sc.x, this.elapsed) - 0.55)) {
        sc.isWet = true;
        sc.mesh.material = this.mats.sandWet;
      }
      if (sc.y < wy + 0.04) {
        sc.vx *= Math.exp(-2.8 * dt);
        sc.vz += 0.35 * dt; // subtle ambient backwash
        sc.age += dt * 0.65; // gradually dissolve faster underwater
      }
      if (!sc.splashed && sc.y < wy + 0.08 && gy < wy - 0.05) {
        sc.splashed = true;
        this.spawnWaterRipple(sc.x, sc.z, 1.4);
      }

      // Keep clumps inside diorama box
      sc.x = THREE.MathUtils.clamp(sc.x, -m.halfW + 0.45, m.halfW - 0.45);
      sc.z = THREE.MathUtils.clamp(sc.z, m.minZ + 0.5, m.maxZ - 0.45);

      // Sink subtly into the beach sand as clump ages & fades
      const sinkT = sc.age > sc.maxAge - 6 ? (sc.age - (sc.maxAge - 6)) / 6 : 0;
      const sMult = Math.max(0.01, 1 - sinkT * 0.92);
      sc.mesh.position.set(sc.x, sc.y - sinkT * 0.14, sc.z);
      sc.mesh.rotation.set(sc.rotX, sc.rotY, sc.rotZ);
      sc.mesh.scale.set(sc.scaleX * sMult, sc.scaleY * sMult, sc.scaleZ * sMult);

      if (sc.age >= sc.maxAge) {
        this.dioramaRoot.remove(sc.mesh);
        this.sandClumps.splice(i, 1);
      }
    }

    // Expanding surface water ripples
    for (let i = this.waterRipples.length - 1; i >= 0; i--) {
      const wr = this.waterRipples[i];
      wr.age += dt;
      const t = Math.min(1, wr.age / wr.maxAge);
      wr.mesh.position.y = this.waterHeightAt(wr.x, wr.z, this.elapsed) + 0.06;
      wr.mesh.scale.setScalar(0.6 + t * wr.maxScale);
      wr.mat.opacity = (1 - t) * 0.68;
      if (wr.age >= wr.maxAge) {
        this.dioramaRoot.remove(wr.mesh);
        wr.mat.dispose();
        this.waterRipples.splice(i, 1);
      }
    }
  }

  private updateWavesAndCombat(dt: number): void {
    // Freeze wave surges, erosion & combat cleanly while paused!
    if (this.phase === 'paused') return;
    const m = this.metrics;

    // Move deformable multi-column waves with real obstacle blocking, energy spill & erosion collapse!
    const solidObstacles = new Set<BuildableKind>([
      'wall',
      'breakwater',
      'tower',
      'turret',
      'rockprop',
    ]);
    const collapsedToRefresh = new Set<string>();

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.birthAge += dt;
      // Ambient drifting sea-spray mist along the breaking barrel lip on normal/strong/storm waves!
      w.mistAccum += dt * w.sprayScale;
      if (w.birthAge > 0.25 && w.mistAccum >= (w.powerKey === 'storm' ? 0.14 : w.powerKey === 'strong' ? 0.22 : 0.42)) {
        w.mistAccum = 0;
        const mc = Math.floor(Math.random() * w.cols);
        if (!w.colDone[mc] && w.colBackwash[mc] < 0.25 && w.colEnergy[mc] > 0.25) {
          const mx = w.colX[mc];
          const mz = w.colZ[mc] + 0.35;
          const my = Math.max(this.effectiveGroundY(mx, mz), this.calmWaterHeightAt(mx, mz, this.elapsed)) + 0.55 * w.scaleH;
          this.spawnSplashPlume(mx, my, mz, Math.min(1.5, 0.42 * w.sprayScale));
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
        // Backwash retreat phase: when energy runs out, slide gently back seaward & fade smoothly!
        if (w.colBackwash[c] > 0) {
          w.colBackwash[c] += dt * 0.72;
          w.colZ[c] += dt * 1.65;
          w.colBlocked[c] = Math.max(0, w.colBlocked[c] - dt * 3.0);
          if (w.colBackwash[c] >= 1.0 || w.colZ[c] > m.maxZ - 0.15) {
            w.colDone[c] = 1;
          } else {
            activeCols++;
          }
          continue;
        }
        const energy = w.colEnergy[c];
        if (energy <= 0.05 || w.colZ[c] <= m.keepZ + 0.45) {
          w.colBackwash[c] = 0.01;
          activeCols++;
          continue;
        }
        activeCols++;

        const nextZ = w.colZ[c] - w.colSpeed[c] * (0.45 + Math.min(0.85, energy * 0.65)) * dt;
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
                // Big/strong waves permanently slide & smear collapsed rubble inland scaled by wave power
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
                this.applyWaveHitToCell(cell, w, false, collapsedToRefresh, w.colEnergy[c]);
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
          w.colEnergy[c] -= dt * (w.colZ[c] < m.shoreZ - 1.2 ? 0.24 : 0.08);
        }

        // Paint live wet sand swash trail + carve real shoreline sand erosion trough!
        this.paintWetnessCircle(x, w.colZ[c] + 0.35, 0.92 + w.power * 0.32, Math.min(0.65, 0.24 + w.power * 0.16));
        if (w.colZ[c] < m.shoreZ + 1.8 && w.colZ[c] > m.keepZ + 0.6) {
          this.erodeSandCircle(
            x,
            w.colZ[c] + 0.15,
            1.15 + w.power * 0.4,
            dt * 0.068 * w.erosionScale * Math.min(1.45, energy),
          );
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

        // Push, wet & wear loose shoreline props scaled by wave power!
        for (const lp of this.looseProps) {
          if (Math.abs(lp.x - x) < 0.95 && Math.abs(w.colZ[c] - lp.z) < 1.05) {
            const invMass = 1 / lp.mass;
            const impulse = 3.9 * w.power * Math.min(1.5, w.colEnergy[c]) * invMass;
            lp.vz -= impulse * dt * 11;
            lp.vx += Math.sin(lp.x * 1.9 + w.id) * 1.9 * invMass * dt * 8 * w.power;
            lp.vRot += Math.sin(lp.z * 2.2 + lp.x) * 4.2 * invMass * dt * 10 * w.power;
            lp.wetness = 1.0;
            lp.erosion = Math.min(1.0, lp.erosion + dt * lp.erodeRate * w.damageScale);
          }
        }

        // Push, tumble, wet & dissolve resting sand clumps swept by the wave column!
        for (const sc of this.sandClumps) {
          if (Math.abs(sc.x - x) < 1.05 && Math.abs(sc.z - w.colZ[c]) < 1.0) {
            const push = 2.8 * w.power * Math.min(1.4, w.colEnergy[c]);
            sc.vz -= push * dt * 5.2;
            sc.vx += Math.sin(sc.z * 3.1 + w.id) * 1.4 * dt * 4.0 * w.power;
            sc.vy = Math.max(sc.vy, 1.0 * w.power * dt * 12);
            sc.vRot += (Math.random() - 0.5) * 9.0 * dt * w.power;
            if (!sc.isWet) {
              sc.isWet = true;
              sc.mesh.material = this.mats.sandWet;
            }
            sc.age += dt * (1.2 + w.erosionScale * 0.9);
          }
        }

        // Gently push, float & tilt collectibles caught in a wave surge!
        for (const item of this.collectibles) {
          if (Math.abs(item.x - x) < 1.05 && Math.abs(item.z - w.colZ[c]) < 1.1) {
            const push = 1.65 * w.power * Math.min(1.4, w.colEnergy[c]);
            item.vz -= push * dt * 4.5;
            item.vx += Math.sin(item.x * 2.1 + w.id) * 0.9 * dt * 3.5;
            item.wetTilt = THREE.MathUtils.clamp(item.wetTilt - 0.4 * w.power * dt * 5, -0.5, 0.5);
          }
        }

        // Push crabs seaward, soak their shells & wobble them when waves crash into them!
        for (const crab of this.crabs) {
          if (Math.abs(crab.x - x) < 1.15 && Math.abs(crab.z - w.colZ[c]) < 1.1) {
            const kMult = crab.kind === 'king' ? 0.4 : crab.kind === 'claw' ? 0.72 : 1.0;
            const push = 3.1 * w.power * Math.min(1.45, w.colEnergy[c]) * kMult;
            crab.pushVz += push * dt * 8.5;
            crab.pushVx += Math.sign(crab.x - x || 1) * push * dt * 2.1;
            crab.wetness = 1.0;
            crab.tiltVel += 3.5 * w.power * kMult * dt * 6;
          }
        }

        // Keep impact only if an unblocked column actually reaches the main keep!
        const keepObs = this.worldObstacles.find((o) => o.kind === 'keep');
        const kx = keepObs ? keepObs.x : m.keepX;
        const kz = keepObs ? keepObs.z : m.keepZ;
        if (!w.hitKeep && w.colZ[c] <= kz + 2.52 && Math.abs(x - kx) <= 3.85 && w.colEnergy[c] > 0.16) {
          w.hitKeep = true;
          this.paintWetnessCircle(kx, kz + 1.8, 3.4 + w.power * 0.65, 0.96);
          this.spawnPuddle(kx + (Math.random() - 0.5) * 2.4, kz + 1.9, 1.0 * w.puddleScale);
          if (this.mode === 'defense') {
            const dmgToKeep = Math.max(
              4,
              Math.round((14 + this.wave * 5) * w.damageScale * Math.min(1.4, w.colEnergy[c])),
            );
            this.keepHp = Math.max(0, this.keepHp - dmgToKeep);
            this.addWorldLabel(`-${dmgToKeep} HP`, kx + (x - kx) * 0.4, 4.8, kz + 1.5, '#fca5a5');
          }
          this.spawnSplashPlume(kx + (x - kx) * 0.4, 2.0, kz + 2.0, Math.min(1.9, 1.05 * w.sprayScale));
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

      this.syncWaveMesh(w);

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

    if (this.mode === 'sandbox') return;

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
        crab.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * crab.speed * 0.42);
        crab.z -= crab.speed * dt;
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
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const out: FloatingCallout[] = [];
    for (const lbl of this.worldLabels) {
      _v3.set(lbl.x, lbl.y, lbl.z).project(this.camera);
      if (_v3.z > 1) continue;
      out.push({
        id: lbl.id,
        text: lbl.text,
        x: ((_v3.x + 1) / 2) * w,
        y: ((-_v3.y + 1) / 2) * h,
        color: lbl.color,
        opacity: Math.max(0, 1 - lbl.age / lbl.maxAge),
      });
    }
    return out;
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
    const isResilientProp =
      cell.kind === 'grass' || cell.kind === 'driftwood' || cell.kind === 'rockprop';
    const style = cell.collapseStyle;
    cell.wetness = 1.0;
    cell.wetHeight = Math.min(0.98, Math.max(cell.wetHeight, hitHeight));
    cell.waterStain = Math.min(1.0, Math.max(cell.waterStain, Math.min(1.0, 0.65 + pwr * 0.28)));
    cell.hitShake = Math.min(1.4, 0.55 + pwr * 0.5);
    this.paintWetnessCircle(cell.x, cell.z, 1.7 + pwr * 0.55, Math.min(1.0, 0.72 + pwr * 0.22));

    const rec = this.placedMap.get(cell.id);
    if (rec && (cell.kind === 'wall' || cell.kind === 'tower' || cell.kind === 'rockprop')) {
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
    // Physical wave response on grass, driftwood & rocks scaled directly by wavePower (4-stage progressive damage!)
    if (isResilientProp) {
      if (cell.kind === 'grass') {
        cell.tiltVel -= 3.2 * pwr * eScale;
        cell.wavePushVz -= 0.45 * pwr * eScale;
        cell.permPushZ -= 0.1 * dragScale * eScale;
        cell.permPushX += cell.collapseDirX * 0.05 * dragScale * eScale;
        cell.permTiltX = Math.max(-1.18, cell.permTiltX - 0.07 * dragScale * eScale);
        cell.erosion = Math.min(0.68, cell.erosion + 0.07 * w.damageScale * eScale);
        this.spawnDebris(hitX, cy + 0.35, hitZ, 'leaf', Math.max(1, Math.round(2 * w.sprayScale)), 2.5);
      } else if (cell.kind === 'driftwood') {
        cell.tiltVel -= 1.9 * pwr * eScale;
        cell.wavePushVz -= 0.92 * pwr * eScale;
        cell.wavePushVx += cell.collapseDirX * 0.42 * pwr * eScale;
        cell.permPushZ -= 0.34 * dragScale * eScale;
        cell.permPushX += cell.collapseDirX * 0.2 * dragScale * eScale;
        cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.28 * dragScale * eScale;
        cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.16 * dragScale * eScale, -1.35, 1.35);
        cell.permTiltZ = THREE.MathUtils.clamp(cell.permTiltZ + cell.collapseDirX * 0.14 * dragScale * eScale, -1.15, 1.15);
        if (Math.abs(cell.permTiltX) > 0.72 || Math.abs(cell.permTiltZ) > 0.72) cell.toppled = true;
        cell.erosion = Math.min(0.75, cell.erosion + 0.09 * w.damageScale * eScale);
        this.spawnDebris(hitX, cy + 0.32, hitZ, 'wood', Math.max(1, Math.round(2 * w.sprayScale)), 2.6);
      } else {
        // rockprop: boulder cracks, slides, rolls & flips permanently scaled by wave power
        cell.tiltVel -= 0.78 * pwr * eScale;
        cell.wavePushVz -= 0.24 * pwr * eScale;
        cell.permPushZ -= 0.18 * dragScale * eScale;
        cell.permPushX += cell.collapseDirX * 0.1 * dragScale * eScale;
        cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.15 * dragScale * eScale;
        cell.permTiltX = THREE.MathUtils.clamp(cell.permTiltX - 0.12 * dragScale * eScale, -1.05, 1.05);
        if (Math.abs(cell.permTiltX) > 0.54) cell.toppled = true;
        cell.erosion = Math.min(0.65, cell.erosion + 0.075 * w.damageScale * eScale);
        this.erodeSandCircle(hitX, hitZ + 0.55, 1.0 + pwr * 0.25, 0.055 * w.erosionScale * eScale);
        this.spawnDebris(hitX, cy + 0.36, hitZ, 'rock', Math.max(1, Math.round(2 * w.damageScale)), 2.4);
      }
      cell.permPushX = THREE.MathUtils.clamp(cell.x + cell.permPushX, -m.halfW + 0.65, m.halfW - 0.65) - cell.x;
      cell.permPushZ = THREE.MathUtils.clamp(cell.z + cell.permPushZ, m.minZ + 0.65, m.maxZ - 0.65) - cell.z;
      return;
    }

    // Calibrated so sand structures show wetness -> cracks -> tilt -> melt/collapse proportionally to wavePower!
    let baseErode = 0.28;
    if (cell.kind === 'wall') baseErode = cell.stackLevel === 1 ? 0.28 : cell.stackLevel === 2 ? 0.22 : 0.18;
    else if (cell.kind === 'tower') baseErode = cell.stackLevel === 1 ? 0.24 : cell.stackLevel === 2 ? 0.19 : 0.16;
    else if (cell.kind === 'breakwater') baseErode = 0.18;
    else if (cell.kind === 'turret') baseErode = 0.27;
    else baseErode = 0.31; // flag, shell, starfish, lantern

    const erodeGain = baseErode * w.damageScale * eScale;
    cell.erosion = Math.min(1.0, cell.erosion + erodeGain);

    // Light decor items slide, spin & crack/break permanently even before collapsing
    if (cell.kind === 'flag' || cell.kind === 'shell' || cell.kind === 'starfish' || cell.kind === 'lantern') {
      cell.permPushZ -= 0.24 * dragScale * eScale;
      cell.permPushX += cell.collapseDirX * 0.14 * dragScale * eScale;
      cell.permTiltX = Math.max(-1.12, cell.permTiltX - 0.18 * dragScale * eScale);
      cell.permRotY += Math.sin(cell.collapseSeed + w.id) * 0.25 * dragScale * eScale;
      cell.permPushX = THREE.MathUtils.clamp(cell.x + cell.permPushX, -m.halfW + 0.6, m.halfW - 0.6) - cell.x;
      cell.permPushZ = THREE.MathUtils.clamp(cell.z + cell.permPushZ, m.minZ + 0.6, m.maxZ - 0.6) - cell.z;
      if (cell.kind === 'flag') {
        this.spawnDebris(hitX, cy + 0.5, hitZ, 'wood', Math.max(1, Math.round(1.5 * w.damageScale)), 2.5);
      }
    }

    // Every hit breaks clumps & delivers varied recoil impulse matching its random collapse style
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
      // topple
      cell.tiltVel -= 2.2 * pwr * eScale;
      cell.permTiltX = Math.max(-0.62, cell.permTiltX - 0.08 * dragScale * eScale);
      this.spawnSandClumps(hitX, cy + 0.45, hitZ, Math.max(1, Math.round(2 * w.damageScale)), 1.9 + pwr * 0.8);
    }

    if (this.mode === 'defense' && cell.maxHp > 0) {
      const dmg = Math.round(cell.maxHp * erodeGain);
      cell.hp = Math.max(0, cell.hp - dmg);
    }

    // ALWAYS start smooth collapse transition (`fallProgress = 0.01`) instead of snapping instantly!
    if (cell.erosion >= 1.0 && !cell.collapsed) {
      cell.fallProgress = 0.01;
      cell.tiltVel -= style === 'topple' ? 2.8 * Math.min(1.5, pwr) : 1.2 * Math.min(1.5, pwr);
      void collapsedToRefresh;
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
      obs.erosion = Math.min(0.68, obs.erosion + 0.08 * w.erosionScale);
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
      obs.erosion = Math.min(0.68, obs.erosion + 0.095 * w.erosionScale);
      obs.damage = Math.min(1.0, obs.damage + 0.12 * w.damageScale);
      if (Math.abs(obs.restTiltX) > 0.28 || obs.damage >= 0.95) obs.toppled = true;
      this.spawnSandClumps(hitX, ey + 0.55, hitZ, Math.max(2, Math.round(3.2 * w.damageScale)), 2.2 + pwr * 0.8);
    }
  }

  private emitHud(): void {
    const collapsedCount = this.grid.filter((c) => c.kind !== 'empty' && c.collapsed).length;
    const erodedCount = this.grid.filter(
      (c) =>
        c.kind !== 'empty' &&
        (c.collapsed || c.erosion > 0.05 || (c.maxHp > 0 && c.hp < c.maxHp)),
    ).length;
    const displacedWorld = this.worldObstacles.filter(
      (o) =>
        o.toppled ||
        Math.hypot(o.driftX, o.driftZ) > 0.08 ||
        Math.abs(o.restTiltX) > 0.05 ||
        Math.abs(o.restTiltZ) > 0.05,
    ).length;
    const displacedCells = this.grid.filter(
      (c) =>
        c.kind !== 'empty' &&
        (c.toppled ||
          Math.hypot(c.permPushX, c.permPushZ) > 0.08 ||
          Math.abs(c.permTiltX) > 0.05 ||
          Math.abs(c.permTiltZ) > 0.05),
    ).length;
    const damagedWorld = this.worldObstacles.filter((o) => o.damage > 0.08).length;
    const damagedCells = this.grid.filter(
      (c) => c.kind !== 'empty' && (c.collapsed || c.erosion > 0.08),
    ).length;
    this.onHudUpdate({
      mode: this.mode,
      dioramaSize: this.dioramaSize,
      customCols: this.customCols,
      customRows: this.customRows,
      lushness: this.lushness,
      sandPalette: this.sandPalette,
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
      seaStateMode: this.seaStateMode,
      activeSeaState: this.activeSeaState,
      wavePowerMode: this.wavePowerMode,
      activeWavePower: this.activeWavePower,
      tools: { ...this.tools },
      selectedTool: this.selectedTool,
      soundEnabled: this.audio.isEnabled(),
      volume: this.audio.getVolume(),
      builtCount: this.grid.filter((c) => c.kind !== 'empty').length,
      erodedCount,
      collapsedCount,
      displacedCount: displacedWorld + displacedCells,
      damagedCount: damagedWorld + damagedCells,
      puddleCount: this.puddles.length,
      sandErosionPercent: this.getSandErosionPercent(),
      decorBonus: this.getDecorBonusTotal(),
      waveClearToast: this.waveClearToast,
      activeCollectibles: this.collectibles.length,
      floatingCallouts: this.projectFloatingCallouts(),
      webglError: this.webglError,
      autoSavedAt: this.autoSavedAt,
    });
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

  private tick = (): void => {
    if (this.disposed) return;
    const rawDelta = this.clock.getDelta();
    const dt = Math.min(rawDelta, 0.05);
    this.elapsed += dt;

    this.updateAtmosphere(dt);
    this.updateLivingWorld(dt);
    this.updateWavesAndCombat(dt);

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += dt;
    if (
      this.hudEmitAccum >= 0.1 &&
      (this.phase === 'wave' || this.worldLabels.length > 0 || this.toastTimer > 0)
    ) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    window.removeEventListener('resize', this.boundResize);

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      canvas.removeEventListener('pointerdown', this.boundPointerDown);
      canvas.removeEventListener('pointermove', this.boundPointerMove);
      canvas.removeEventListener('pointerup', this.boundPointerUp);
      canvas.removeEventListener('webglcontextlost', this.boundContextLost);
      canvas.removeEventListener('webglcontextrestored', this.boundContextRestored);
      this.renderer.dispose();
      if (canvas.parentElement === this.container) {
        this.container.removeChild(canvas);
      }
    }

    this.clearActiveCombat();
    this.clearCollectibles();
    this.clearPuddles();
    this.clearPlacedVisuals();
    if (this.worldRoot) this.disposeSubtree(this.worldRoot);
    if (this.tileOutlinesGroup) this.disposeSubtree(this.tileOutlinesGroup);
    if (this.previewRing) {
      this.previewRing.geometry.dispose();
      (this.previewRing.material as THREE.Material).dispose();
    }
    this.clouds.forEach((c) => {
      c.shadow.geometry.dispose();
      (c.shadow.material as THREE.Material).dispose();
    });
    this.controls?.dispose();
    this.textures?.dispose();
    this.wetTexture?.dispose();
    this.shoreTex?.dispose();
    this.grassTuftGeo?.dispose();
    this.skyMat?.dispose();
    this.starsMat?.dispose();
    this.seasonalMat?.dispose();
    for (const p of this.particles) p.mat.dispose();
    this.mats?.dispose();
    this.beachMat?.dispose();
    this.strataMat?.dispose();
    this.waterTopMat?.dispose();
    this.waterGlassMat?.dispose();
    this.foamMat?.dispose();
    this.foamBackMat?.dispose();
    this.causticsMat?.dispose();
    this.sunDiscMat?.dispose();
    this.sunGlowMat?.dispose();
    this.clumpGeo.dispose();
    this.debrisGeo.dispose();
    this.rippleGeo.dispose();
    this.puddleGeo.dispose();
    this.foamCollarGeo.dispose();
    this.projGeo.dispose();
    this.projMat.dispose();
    this.audio.dispose();
  }
}

export { isWallConnectable, isBreakwaterConnectable };
