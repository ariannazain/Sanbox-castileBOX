/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Anchor,
  ArrowDown,
  ArrowUp,
  Bell,
  Bird,
  BookOpen,
  Bot,
  Box,
  BrickWall,
  Bug,
  Building2,
  Camera,
  Car,
  Castle,
  Check,
  Church,
  CircleDot,
  Clock,
  Coins,
  Columns3,
  Compass,
  Crosshair,
  DoorOpen,
  Droplets,
  Eraser,
  Eye,
  EyeOff,
  Fish,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Gamepad2,
  Gem,
  GripHorizontal,
  Hammer,
  HelpCircle,
  Home,
  Lamp,
  Landmark,
  Layers,
  Leaf,
  LifeBuoy,
  Minus,
  Mountain,
  MousePointer2,
  Move,
  Paintbrush,
  Palmtree,
  Pause,
  Pencil,
  Play,
  Plus,
  Pyramid,
  Redo2,
  RotateCcw,
  RotateCw,
  Sailboat,
  Save,
  Settings,
  Shell,
  Shield,
  Ship,
  Shovel,
  Shuffle,
  Sparkles,
  Star,
  SunMedium,
  Trash2,
  Trees,
  ArrowLeft,
  ArrowRight,
  Shirt,
  Smile,
  Truck,
  Umbrella,
  Undo2,
  User,
  Volume2,
  VolumeX,
  Wand2,
  Waves,
  Wrench,
  X,
} from 'lucide-react';
import { SandcastleEngine } from './game/engine';
import { BOTTLE_NOTES, getBottleNoteByIndex } from './game/bottleNotes';
import { formatSavedTime, listSlotSnapshots } from './game/storage';
import ThreeDToChibi from './ThreeDToChibi';
import CoastalHud from './components/CoastalHud';
import EmoteWheel from './components/EmoteWheel';
import MobileExplorerControls from './components/MobileExplorerControls';
import {
  IconDockAlam,
  IconDockErase,
  IconDockKastil,
  IconDockMainan,
  IconDockMove,
  IconDockPantai,
  IconDockPesisir,
  IconDockRepair,
  IconDockSatwa,
  IconDockTerrain,
  IconStarfish,
  IconToolDig,
  IconToolFlatten,
  IconToolRaise,
  IconToolSmooth,
} from './components/SandcastleIcons';
import { getCoastalTheme } from './game/uiTheme';
import type { NaturalPresetId } from './game/naturalCharacter';
import avatarBoyA from './assets/images/avatar_boy_a_1798232095534.jpg';
import avatarBoyB from './assets/images/avatar_boy_b_1798232097144.jpg';
import avatarGirlA from './assets/images/avatar_girl_a_1798232096086.jpg';
import avatarGirlB from './assets/images/avatar_girl_b_1798232097589.jpg';
import {
  BUILD_CATALOG,
  DIORAMA_PRESETS,
  LANDSCAPE_PRESETS,
  MAX_CUSTOM_COLS,
  MAX_CUSTOM_ROWS,
  MAX_OCEAN_SCALE,
  MIN_CUSTOM_COLS,
  MIN_CUSTOM_ROWS,
  MIN_OCEAN_SCALE,
  DEFAULT_GRAPHICS_SETTINGS,
  DEFAULT_OCEAN_SCALE,
  DEFAULT_WATER_CLARITY,
  DEFAULT_WATER_DEPTH_CONTRAST,
  GRAPHICS_PRESET_LABELS,
  PARTICLE_DENSITY_LABELS,
  SAND_PALETTES,
  WATER_COLOR_PRESETS,
  SCENARIO_LABELS,
  SEA_STATE_LABELS,
  SEASON_LABELS,
  SHADOW_QUALITY_LABELS,
  TIME_LABELS,
  TIME_PALETTES,
  TOOL_UPGRADES,
  WAVE_POWER_LABELS,
  WEATHER_LABELS,
  WEATHER_ORDER,
  getEffectiveCost,
  getLifeStageLabel,
  getPlacementSurface,
  getPlacementSurfaceLabel,
  getToolUpgradeCost,
  type BuildBrushMode,
  type BuildableKind,
  type CatalogCategory,
  type DioramaSize,
  type EnvironmentScenario,
  type GraphicsPreset,
  type HudSnapshot,
  type LandscapePreset,
  type Lushness,
  type ParticleDensity,
  type PlacementMode,
  type SandPaletteId,
  type SaveSnapshot,
  type SeaStateMode,
  type Season,
  type ShadowQuality,
  type TimeOfDay,
  EXPLORER_ACTION_LABELS,
  EXPLORER_CAMERA_LABELS,
  EXPLORER_ITEM_LABELS,
  type ExplorerAction,
  type ExplorerCameraView,
  type ExplorerItem,
  type WavePowerMode,
} from './game/types';

const GRAPHICS_PRESETS: GraphicsPreset[] = ['high', 'balanced', 'low'];
const SHADOW_QUALITIES: ShadowQuality[] = ['high', 'medium', 'off'];
const PARTICLE_DENSITIES: ParticleDensity[] = ['high', 'medium', 'low'];

type PopoverId = null | CatalogCategory | 'terrain' | 'voxel' | 'waves';
type ModalId = null | 'diorama' | 'mood' | 'save' | 'settings' | 'tools' | 'help' | 'chibi' | 'catalog' | 'notes';
type TerrainToolId = 'dig' | 'raise' | 'flatten' | 'smooth';
type VoxelToolId = 'draw_wall' | 'tower' | 'square_tower' | 'wall' | 'pyramid' | 'arch' | 'cone_spire' | 'dome' | 'bucket' | 'scoop' | 'deposit' | 'sprayer' | 'rake';

const VOXEL_TOOLS: Array<{
  id: VoxelToolId;
  name: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
}> = [
  { id: 'draw_wall', name: 'Tarik Tembok', desc: 'Tarik garis di pasir → atur lebar/tinggi/gerigi → Pasang', Icon: Pencil },
  { id: 'tower', name: 'Menara Bulat', desc: '01 · Menara silinder mahkota merlon & pintu lengkung', Icon: Castle },
  { id: 'square_tower', name: 'Menara Kotak', desc: '02 · Menara kotak 8 merlon rapi & pintu lengkung', Icon: Landmark },
  { id: 'wall', name: 'Dinding', desc: '03 · Dinding benteng lurus 5 merlon rata', Icon: BrickWall },
  { id: 'pyramid', name: 'Piramida', desc: '04 · Piramida pasir 4 tingkat berundak rapi', Icon: Pyramid },
  { id: 'arch', name: 'Gerbang', desc: '05 · Gerbang lengkung kembar berlubang asli', Icon: DoorOpen },
  { id: 'cone_spire', name: 'Kerucut', desc: '06 · Puncak kerucut pasir mulus menyatu pantai', Icon: Mountain },
  { id: 'dome', name: 'Kubah', desc: 'Kubah pasir halus berpintu terowongan', Icon: CircleDot },
  { id: 'bucket', name: 'Ember', desc: 'Cetakan ember pasir klasik mini', Icon: Landmark },
  { id: 'scoop', name: 'Sekop 3D', desc: 'Seret untuk melubangi dinding, atap & terowongan', Icon: Shovel },
  { id: 'deposit', name: 'Tambah 3D', desc: 'Seret untuk menumpuk pasir basah ke permukaan', Icon: Plus },
  { id: 'sprayer', name: 'Semprot', desc: 'Basahi & padatkan pasir kering menjadi pasir basah kokoh', Icon: Droplets },
  { id: 'rake', name: 'Garu', desc: 'Buat pola garis paralel; lebih dalam bila sejajar pantai', Icon: GripHorizontal },
];

const INITIAL_HUD: HudSnapshot = {
  mode: 'sandbox',
  dioramaSize: 'medium',
  customCols: 12,
  customRows: 8,
  oceanScale: DEFAULT_OCEAN_SCALE,
  lushness: 'lush',
  sandPalette: 'tropical',
  customWaterColor: null,
  waterClarity: DEFAULT_WATER_CLARITY,
  waterDepthContrast: DEFAULT_WATER_DEPTH_CONTRAST,
  landscape: 'beach',
  scenario: 'normal',
  quakeActive: false,
  tsunamiPhase: 'none',
  placementMode: 'free',
  buildBrushMode: 'click',
  drawSpacing: 1.65,
  sunCustom: false,
  sunAzimuth: 42,
  sunElevation: 46,
  brushRadius: 2.0,
  brushStrength: 0.7,
  placeRotation: 0,
  placeScale: 1.0,
  canUndo: false,
  canRedo: false,
  phase: 'idle',
  coins: 200,
  wave: 1,
  bestWave: 1,
  keepHp: 260,
  maxKeepHp: 260,
  crabsRemaining: 0,
  wavesRemaining: 0,
  season: 'summer',
  timeOfDay: 'noon',
  autoTimeCycle: true,
  seaStateMode: 'auto',
  activeSeaState: 'moderate',
  wavePowerMode: 'auto',
  activeWavePower: 'normal',
  tools: { shovel: 1, bucket: 1, mallet: 1, bell: 1 },
  selectedTool: 'wall',
  soundEnabled: true,
  volume: 0.72,
  builtCount: 0,
  erodedCount: 0,
  collapsedCount: 0,
  displacedCount: 0,
  damagedCount: 0,
  puddleCount: 0,
  sandErosionPercent: 0,
  decorBonus: 0,
  waveClearToast: null,
  activeCollectibles: 0,
  floatingCallouts: [],
  webglError: null,
  autoSavedAt: null,
  selectedObject: null,
  debrisCount: 0,
  tidePhase: 'slack',
  weatherMode: 'clear',
  autoWeather: false,
  windStrength: 0.16,
  humidity: 0.42,
  rainIntensity: 0,
  graphics: DEFAULT_GRAPHICS_SETTINGS,
  dayCount: 1,
  clockMinutes: 748,
  clockText: '12:28',
  ambientTempC: 34,
  timeSpeed: 1,
  autoSeason: false,
  remindersEnabled: true,
  weatherReminders: [],
  activeReminderLabel: null,
  erosionEnabled: true,
  waterViscosity: 0.35,
  bottlesFound: 0,
  totalBottleNotes: 16,
};

const CATALOG_TABS: Array<{
  id: CatalogCategory;
  label: string;
  ArtIcon: (props: { className?: string }) => React.JSX.Element;
  stampBg: string;
  stampInk: string;
  desc: string;
}> = [
  { id: 'kastil', label: 'Kastil', ArtIcon: IconDockKastil, stampBg: '#f4e4b8', stampInk: '#5c4119', desc: 'Menara, dinding, gerbang & bangunan klasik' },
  { id: 'pesisir', label: 'Pesisir', ArtIcon: IconDockPesisir, stampBg: '#cfe8f6', stampInk: '#1c4d6e', desc: 'Dermaga, jalan papan, pemecah ombak & mercusuar' },
  { id: 'alam', label: 'Alam', ArtIcon: IconDockAlam, stampBg: '#d8ecc8', stampInk: '#2c5522', desc: 'Batu, pohon, tumbuhan pantai, karang & laut' },
  { id: 'pantai', label: 'Pantai', ArtIcon: IconDockPantai, stampBg: '#f9e0d2', stampInk: '#743622', desc: 'Payung, kursi, perahu, api unggun & hiasan' },
  { id: 'mainan', label: 'Mainan', ArtIcon: IconDockMainan, stampBg: '#f6ecc6', stampInk: '#624b18', desc: 'Mobil, truk, pasukan hijau, robot & mainan' },
  { id: 'satwa', label: 'Satwa', ArtIcon: IconDockSatwa, stampBg: '#d5e6f4', stampInk: '#1f4968', desc: 'Ikan, lumba-lumba, kuda laut, gurita & burung' },
];
const CATALOG_CATEGORY_SET = new Set<string>(['kastil', 'pesisir', 'alam', 'pantai', 'mainan', 'satwa']);
const ALL_CATALOG_KINDS = Object.keys(BUILD_CATALOG) as BuildableKind[];
const ITEMS_BY_CATEGORY: Record<CatalogCategory, BuildableKind[]> = {
  kastil: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'kastil'),
  pesisir: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'pesisir'),
  alam: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'alam'),
  pantai: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'pantai'),
  mainan: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'mainan'),
  satwa: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'satwa'),
};

const TERRAIN_TOOLS: Array<{
  id: TerrainToolId;
  name: string;
  desc: string;
  ArtIcon: (props: { className?: string }) => React.JSX.Element;
}> = [
  { id: 'dig', name: 'Gali Pasir', desc: 'Menggali parit dan kanal hingga dialiri air laut', ArtIcon: IconToolDig },
  { id: 'raise', name: 'Tumpuk Pasir', desc: 'Menumpuk bukit pasir atau tanggul alami pantai', ArtIcon: IconToolRaise },
  { id: 'flatten', name: 'Ratakan', desc: 'Menyamakan ketinggian pasir menjadi pelataran datar', ArtIcon: IconToolFlatten },
  { id: 'smooth', name: 'Haluskan', desc: 'Melembutkan kontur lereng pasir agar tampak natural', ArtIcon: IconToolSmooth },
];

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const TIMES: TimeOfDay[] = ['morning', 'noon', 'sunset', 'night'];
const SEA_STATES: SeaStateMode[] = ['auto', 'calm', 'moderate', 'high'];
const WAVE_POWERS: WavePowerMode[] = ['auto', 'gentle', 'normal', 'strong', 'storm'];
const SIZES: DioramaSize[] = ['mini', 'medium', 'large', 'custom'];
const SAND_IDS: SandPaletteId[] = ['tropical', 'coral', 'pebble', 'golden', 'volcanic'];
const LANDSCAPES: LandscapePreset[] = ['beach', 'cape', 'bay', 'pier', 'trench', 'blank'];
const SCENARIOS: EnvironmentScenario[] = [
  'normal',
  'low_tide',
  'high_tide',
  'flood',
  'tsunami',
  'earthquake',
];

const DARK_ICON_BTN = 'sc-dark-btn';

const CREAM_SURFACE = 'bg-[#f4ecd3] text-[#1c1812] border-[#cbb891] shadow-[0_4px_0_rgba(78,66,42,0.16),0_12px_28px_rgba(32,26,18,0.18)]';
const CREAM_SUBTLE = 'text-[#5c513e]';
const CREAM_DIVIDER = 'border-[#7a6845]/20';
const PILL_IDLE = 'bg-[#faf5e6] text-[#2c2418] hover:bg-white border-[#d6c8a5]';
const PILL_ACTIVE = 'bg-[#1b82d1] text-white border-[#1465a4] shadow-[0_2px_0_rgba(18,86,142,0.28)]';

function isBuildableKind(tool: string): tool is BuildableKind {
  return Object.prototype.hasOwnProperty.call(BUILD_CATALOG, tool);
}

function isTerrainTool(tool: string): tool is TerrainToolId {
  return tool === 'dig' || tool === 'raise' || tool === 'flatten' || tool === 'smooth';
}

function AssetThumb({
  src,
  selected,
  name,
  compact = false,
}: {
  kind?: BuildableKind;
  src?: string;
  selected?: boolean;
  name: string;
  compact?: boolean;
}) {
  if (src) {
    return (
      <span
        className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg ${
          compact ? 'h-7 w-7 bg-[#faf5e6] border border-[#dfd3b2]' : 'h-12 w-12'
        }`}
      >
        <img
          src={src}
          alt={name}
          draggable={false}
          className={`h-full w-full object-contain drop-shadow-[0_1px_1.5px_rgba(32,24,14,0.28)] ${
            selected && !compact ? 'scale-105' : ''
          } transition-transform`}
        />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 rounded-lg bg-[#2c251d]/[0.06] ${
        compact ? 'h-7 w-7' : 'h-11 w-11'
      }`}
    />
  );
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SandcastleEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [hasSave, setHasSave] = useState(false);
  const [activePopover, setActivePopover] = useState<PopoverId>(null);
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [hoveredAsset, setHoveredAsset] = useState<BuildableKind | null>(null);
  const [hoveredTerrain, setHoveredTerrain] = useState<TerrainToolId | null>(null);
  const [slots, setSlots] = useState<Array<SaveSnapshot | null>>([null, null, null]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftCols, setDraftCols] = useState(12);
  const [draftRows, setDraftRows] = useState(8);
  const [photoMode, setPhotoMode] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [emoteWheelOpen, setEmoteWheelOpen] = useState(false);
  const [vehicleMenuOpen, setVehicleMenuOpen] = useState(false);
  const [vehicleList, setVehicleList] = useState<
    Array<{ id: string; source: 'free' | 'cell' | 'sailboat'; kind: string; name: string; isWater: boolean; active: boolean }>
  >([]);
  const [catalogTab, setCatalogTab] = useState<CatalogCategory>('kastil');
  const [recentNoteBanner, setRecentNoteBanner] = useState<{ id: number; title: string; body: string } | null>(null);
  const prevBottlesRef = useRef<number | null>(null);
  const [thumbMap, setThumbMap] = useState<Partial<Record<BuildableKind, string>>>({});
  const thumbMapRef = useRef<Partial<Record<BuildableKind, string>>>({});

  const hudRef = useRef<HudSnapshot>(INITIAL_HUD);
  const photoModeRef = useRef(false);
  const modalRef = useRef<ModalId>(null);
  const popoverRef = useRef<PopoverId>(null);
  const emoteWheelRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    hudRef.current = hud;
  }, [hud]);

  useEffect(() => {
    if (!hud.explorer?.active && emoteWheelOpen) {
      setEmoteWheelOpen(false);
    }
  }, [hud.explorer?.active, emoteWheelOpen]);

  useEffect(() => {
    emoteWheelRef.current = emoteWheelOpen;
  }, [emoteWheelOpen]);

  useEffect(() => {
    engineRef.current?.setInputBlocked(activeModal === 'chibi' || emoteWheelOpen);
  }, [activeModal, emoteWheelOpen]);

  useEffect(() => {
    if (!vehicleMenuOpen) return;
    setVehicleList(engineRef.current?.getControllableVehicles() ?? []);
  }, [vehicleMenuOpen, hud.builtCount, hud.selectedObject?.id, hud.explorer?.active]);

  useEffect(() => {
    photoModeRef.current = photoMode;
  }, [photoMode]);

  useEffect(() => {
    const cur = hud.bottlesFound ?? 0;
    if (prevBottlesRef.current === null) {
      prevBottlesRef.current = cur;
      return;
    }
    if (cur === prevBottlesRef.current + 1 && hud.phase !== 'idle') {
      const note = getBottleNoteByIndex(cur - 1);
      setRecentNoteBanner({ id: note.id, title: note.title, body: note.body });
      const timer = window.setTimeout(() => setRecentNoteBanner(null), 6500);
      prevBottlesRef.current = cur;
      return () => window.clearTimeout(timer);
    }
    prevBottlesRef.current = cur;
  }, [hud.bottlesFound, hud.phase]);

  useEffect(() => {
    modalRef.current = activeModal;
  }, [activeModal]);

  useEffect(() => {
    popoverRef.current = activePopover;
  }, [activePopover]);

  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    const engine = new SandcastleEngine(mount, (snap) => {
      setHud(snap);
    });
    engineRef.current = engine;
    setHasSave(engine.hasAutoSave());
    setSlots(listSlotSnapshots());

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          engineRef.current?.redo();
        } else {
          engineRef.current?.undo();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        engineRef.current?.redo();
        return;
      }
      if (e.key === 'Escape') {
        if (emoteWheelRef.current) {
          setEmoteWheelOpen(false);
          return;
        }
        if (modalRef.current) {
          setActiveModal(null);
          return;
        }
        if (popoverRef.current) {
          setActivePopover(null);
          return;
        }
        if (photoModeRef.current) {
          setPhotoMode(false);
          return;
        }
        if (hudRef.current.selectedObject) {
          engineRef.current?.clearSelection();
          return;
        }
        engineRef.current?.setTool('inspect');
        return;
      }
      if (e.key === 'F8' || key === 'h') {
        if (e.key === 'F8') e.preventDefault();
        if (modalRef.current === 'chibi') return;
        if (hudRef.current.phase !== 'idle' && hudRef.current.phase !== 'gameover') {
          setActivePopover(null);
          setActiveModal(null);
          setPhotoMode((prev) => !prev);
        }
        return;
      }
      if (hudRef.current.phase === 'idle') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const hasAnySave = listSlotSnapshots().some(Boolean);
          engineRef.current?.startGame(hudRef.current.mode, hasAnySave);
        }
        return;
      }
      if (modalRef.current === 'chibi') return;
      const inExplorer = !!hudRef.current.explorer?.active;
      if (inExplorer) {
        if (key === 'q' || (e.code === 'Tab' && !emoteWheelRef.current)) {
          e.preventDefault();
          setEmoteWheelOpen((prev) => !prev);
        }
        return;
      }
      if (key === 'q') {
        const next = ((hudRef.current.placeRotation - 15) % 360 + 360) % 360;
        engineRef.current?.setPlaceRotation(next);
      } else if (key === 'e') {
        const next = (hudRef.current.placeRotation + 15) % 360;
        engineRef.current?.setPlaceRotation(next);
      } else if (e.key === '1') {
        engineRef.current?.setTool('dig');
      } else if (e.key === '2') {
        engineRef.current?.setTool('raise');
      } else if (e.key === '3') {
        engineRef.current?.setTool('flatten');
      } else if (e.key === '4') {
        engineRef.current?.setTool('smooth');
      } else if (e.key === ' ') {
        if (engineRef.current) {
          e.preventDefault();
          engineRef.current.togglePause();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const isLightUi = TIME_PALETTES[hud.timeOfDay].uiLight;
  const uiTheme = getCoastalTheme(hud.timeOfDay);
  const isSandbox = hud.mode === 'sandbox';

  useEffect(() => {
    if (isSandbox && activeModal === 'tools') {
      setActiveModal(null);
    }
  }, [isSandbox, activeModal]);

  useEffect(() => {
    setDraftCols(hud.customCols);
    setDraftRows(hud.customRows);
  }, [hud.customCols, hud.customRows]);

  useEffect(() => {
    if (hud.phase === 'idle' || hud.phase === 'gameover') {
      setActivePopover(null);
      setActiveModal(null);
    }
  }, [hud.phase]);

  const repairAllCost = useMemo(() => {
    if (!engineRef.current || isSandbox) return 0;
    return engineRef.current.getRepairAllCost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.keepHp, hud.builtCount, hud.erodedCount, hud.collapsedCount, hud.coins, hud.wave, hud.phase, isSandbox]);

  const refreshSlots = () => {
    setSlots(listSlotSnapshots());
  };

  const togglePopover = (id: PopoverId) => {
    setActiveModal(null);
    setHoveredAsset(null);
    setHoveredTerrain(null);
    setActivePopover((prev) => (prev === id ? null : id));
  };

  const openModal = (id: Exclude<ModalId, null>) => {
    setActivePopover(null);
    if (id === 'save') refreshSlots();
    setConfirmReset(false);
    setActiveModal((prev) => (prev === id ? null : id));
  };

  const triggerScreenshot = () => {
    engineRef.current?.captureScreenshot();
    setShutterFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => {
      setShutterFlash(false);
      flashTimerRef.current = null;
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const hasDamageOrErosion =
    hud.erodedCount > 0 ||
    hud.displacedCount > 0 ||
    hud.damagedCount > 0 ||
    hud.puddleCount > 0 ||
    hud.sandErosionPercent > 4;

  const activeCategory = activePopover && CATALOG_CATEGORY_SET.has(activePopover)
    ? (activePopover as CatalogCategory)
    : null;

  // Render real 3D object icons immediately for active tool & open category (zero default-icon flash), then idle pre-warm the rest
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const priority: BuildableKind[] = [];
    if (isBuildableKind(hud.selectedTool) && !thumbMapRef.current[hud.selectedTool]) {
      priority.push(hud.selectedTool);
    }
    const priorityCat = activeModal === 'catalog' ? catalogTab : activeCategory;
    if (priorityCat) {
      for (const k of ITEMS_BY_CATEGORY[priorityCat]) {
        if (!thumbMapRef.current[k] && !priority.includes(k)) {
          priority.push(k);
        }
      }
    }

    // Synchronously generate selected tool + first visible batch so real 3D icons appear immediately on open
    const syncCount = priorityCat ? Math.min(priority.length, 10) : Math.min(priority.length, 1);
    if (syncCount > 0) {
      const syncUpdates: Partial<Record<BuildableKind, string>> = {};
      let syncAdded = 0;
      for (let i = 0; i < syncCount; i++) {
        const k = priority[i];
        const url = engine.getAssetThumbnail(k);
        if (url) {
          thumbMapRef.current[k] = url;
          syncUpdates[k] = url;
          syncAdded++;
        }
      }
      if (syncAdded > 0) {
        setThumbMap((prev) => ({ ...prev, ...syncUpdates }));
      }
    }

    const queue: BuildableKind[] = priority.slice(syncCount);
    if (hud.phase !== 'idle') {
      for (const k of ALL_CATALOG_KINDS) {
        if (!thumbMapRef.current[k] && !queue.includes(k)) {
          queue.push(k);
        }
      }
    }
    if (queue.length === 0) return;

    let cancelled = false;
    let rafId = 0;
    let idleId: number | null = null;
    let idx = 0;
    const priorityRemaining = priority.length - syncCount;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const scheduleNext = () => {
      const inPriority = idx < priorityRemaining;
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(step, { timeout: inPriority ? 100 : 320 });
      } else {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const step = () => {
      idleId = null;
      rafId = 0;
      if (cancelled || !engineRef.current) return;
      const inPriority = idx < priorityRemaining;
      const batch = inPriority ? 3 : 2;
      const updates: Partial<Record<BuildableKind, string>> = {};
      let added = 0;
      const end = Math.min(idx + batch, queue.length);
      for (; idx < end; idx++) {
        const k = queue[idx];
        const url = engineRef.current.getAssetThumbnail(k);
        if (url) {
          thumbMapRef.current[k] = url;
          updates[k] = url;
          added++;
        }
      }
      if (added > 0) {
        setThumbMap((prev) => ({ ...prev, ...updates }));
      }
      if (idx < queue.length) {
        scheduleNext();
      }
    };

    scheduleNext();
    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (idleId !== null && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
    };
  }, [activeCategory, activeModal, catalogTab, hud.selectedTool, hud.phase]);

  const activeBuildSpec = isBuildableKind(hud.selectedTool) ? BUILD_CATALOG[hud.selectedTool] : null;
  const activeTerrainSpec = isTerrainTool(hud.selectedTool)
    ? TERRAIN_TOOLS.find((t) => t.id === hud.selectedTool) ?? null
    : null;

  // Popover header display (matches Sandcastle's hovered tool name + short description)
  const popoverAssetKind = activeCategory
    ? hoveredAsset ?? (isBuildableKind(hud.selectedTool) && BUILD_CATALOG[hud.selectedTool].category === activeCategory ? hud.selectedTool : null)
    : null;
  const popoverAssetSpec = popoverAssetKind ? BUILD_CATALOG[popoverAssetKind] : null;
  const popoverTerrainInfo = activePopover === 'terrain'
    ? TERRAIN_TOOLS.find((t) => t.id === (hoveredTerrain ?? (isTerrainTool(hud.selectedTool) ? hud.selectedTool : null))) ?? null
    : null;

  const activeVoxelSpec =
    hud.voxelTool && hud.voxelTool !== 'none'
      ? VOXEL_TOOLS.find((t) => t.id === hud.voxelTool) ?? null
      : null;

  const showTopToolPill =
    hud.phase !== 'idle' &&
    hud.phase !== 'gameover' &&
    !photoMode &&
    activeModal === null &&
    !hud.explorer?.active &&
    (Boolean(activeVoxelSpec) || hud.selectedTool !== 'inspect');

  return (
    <div
      className="relative w-full h-full overflow-hidden transition-colors duration-500"
      style={{ backgroundColor: uiTheme.stageBg }}
    >
      {/* Dedicated WebGL Mount Container (real WebGL Tilt-Shift Miniature lens shader runs inside renderer) */}
      <div ref={canvasMountRef} className="webgl-stage absolute inset-0 w-full h-full" />

      {/* Camera Shutter Flash Feedback */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-50 bg-white transition-opacity duration-200 ${
          shutterFlash ? 'opacity-75' : 'opacity-0'
        }`}
      />

      {/* WebGL Error Fallback */}
      {hud.webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#efe6d6] p-6">
          <div className="postcard-frame max-w-md rounded-2xl shadow-xl">
            <div className="rounded-xl bg-[#fbf6ec] p-6 text-center">
              <h2 className="font-display text-xl font-bold text-[#2c251d]">
                Grafis 3D Tidak Tersedia
              </h2>
              <p className="mt-2 text-sm text-[#6a5e4d]">{hud.webglError}</p>
            </div>
          </div>
        </div>
      )}

      {/* Floating world labels intentionally omitted per user preference */}

      {/* Minimal Photo Mode Corner Controls */}
      {photoMode && hud.phase !== 'idle' && hud.phase !== 'gameover' && (
        <div className="pointer-events-auto absolute right-4 bottom-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={triggerScreenshot}
            title="Simpan Foto PNG"
            aria-label="Simpan Foto PNG"
            className={DARK_ICON_BTN}
          >
            <Camera className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setPhotoMode(false)}
            title="Tampilkan UI (H / F8)"
            aria-label="Tampilkan UI"
            className="flex h-9 items-center gap-1.5 rounded-xl bg-[#f7f1e4]/96 border border-[#2c251d]/15 px-3 text-xs font-semibold text-[#2c251d] shadow-md transition-colors hover:bg-white cursor-pointer"
          >
            <Eye className="h-4 w-4" />
            <span>Tampilkan</span>
          </button>
        </div>
      )}

      {/* ==================== ORGANIC TIME-ADAPTIVE TOP HUD & TOOL BAR ==================== */}
      {hud.phase !== 'idle' && hud.phase !== 'gameover' && !photoMode && (
        <>
          <CoastalHud
            hud={hud}
            isSandbox={isSandbox}
            hasDamageOrErosion={hasDamageOrErosion}
            activeModal={activeModal}
            onSetMode={(mode) => engineRef.current?.setMode(mode)}
            onSetTimeSpeed={(speed) => engineRef.current?.setTimeSpeed(speed)}
            onOpenModal={(modal) => openModal(modal)}
            onRepairAll={() => engineRef.current?.repairAll()}
            onClearTrash={() => engineRef.current?.clearBeachTrash()}
            onStartWave={() => engineRef.current?.startWave()}
            onTogglePause={() => engineRef.current?.togglePause()}
          />

          {/* Compact Contextual Tool Pill (no backdrop-blur, time-adaptive) */}
          {showTopToolPill && (
            <div className="pointer-events-none absolute inset-x-0 top-[62px] z-20 flex justify-center px-4 max-md:hidden">
              <div
                className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl border-[1.5px] px-3 py-1.5"
                style={{
                  backgroundColor: uiTheme.surfaceBg,
                  borderColor: uiTheme.surfaceBorder,
                  boxShadow: uiTheme.surfaceShadow,
                  color: uiTheme.ink,
                }}
              >
                {/* Active Tool Thumbnail */}
                {activeVoxelSpec ? (
                  <>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#dbeefa] border border-[#1b82d1]/40">
                      <activeVoxelSpec.Icon className="h-4 w-4 text-[#115285]" />
                    </span>
                    <span className="font-display text-xs font-bold whitespace-nowrap" style={{ color: uiTheme.ink }}>
                      Voxel 3D · {activeVoxelSpec.name}
                    </span>
                  </>
                ) : activeBuildSpec ? (
                  <>
                    <AssetThumb
                      kind={hud.selectedTool as BuildableKind}
                      src={thumbMap[hud.selectedTool as BuildableKind]}
                      name={activeBuildSpec.name}
                      compact
                    />
                    <span
                      className="max-w-[132px] truncate font-display text-xs font-bold"
                      style={{ color: uiTheme.ink }}
                      title={activeBuildSpec.name}
                    >
                      {activeBuildSpec.name}
                    </span>

                    <span className="h-5 w-px" style={{ backgroundColor: uiTheme.divider }} />

                    {/* Placement Mode: Grid / Bebas */}
                    <div
                      className="flex items-center gap-0.5 rounded-lg border p-0.5"
                      style={{ backgroundColor: uiTheme.chipIdleBg, borderColor: uiTheme.divider }}
                    >
                      {(['grid', 'free'] as PlacementMode[]).map((pm) => {
                        const isAct = hud.placementMode === pm;
                        return (
                          <button
                            key={pm}
                            type="button"
                            title={pm === 'grid' ? 'Penempatan Grid' : 'Penempatan Bebas'}
                            onClick={() => engineRef.current?.setPlacementMode(pm)}
                            className="rounded-md px-2 py-0.5 font-display text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            style={
                              isAct
                                ? { backgroundColor: uiTheme.accentBg, color: uiTheme.accentText }
                                : { color: uiTheme.inkMuted }
                            }
                          >
                            {pm === 'grid' ? 'Grid' : 'Bebas'}
                          </button>
                        );
                      })}
                    </div>

                    {/* Brush Mode: Klik / Seret / Kuas */}
                    <div
                      className="flex items-center gap-0.5 rounded-lg border p-0.5"
                      style={{ backgroundColor: uiTheme.chipIdleBg, borderColor: uiTheme.divider }}
                    >
                      {(
                        [
                          { id: 'click', label: 'Klik', tip: 'Klik (pasang satu)', Icon: MousePointer2 },
                          { id: 'draw', label: 'Seret', tip: 'Seret (barisan menyatu)', Icon: Pencil },
                          { id: 'scatter', label: 'Kuas', tip: 'Kuas (tabur acak)', Icon: Paintbrush },
                        ] as Array<{ id: BuildBrushMode; label: string; tip: string; Icon: typeof Shield }>
                      ).map(({ id, label, tip, Icon }) => {
                        const isAct = hud.buildBrushMode === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            title={tip}
                            aria-label={tip}
                            onClick={() => engineRef.current?.setBuildBrushMode(id)}
                            className="flex h-6 items-center gap-1 rounded-md px-1.5 font-display text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
                            style={
                              isAct
                                ? { backgroundColor: uiTheme.accentBg, color: uiTheme.accentText }
                                : { color: uiTheme.inkMuted }
                            }
                          >
                            <Icon className="h-3.5 w-3.5" />
                            <span className="hidden lg:inline">{label}</span>
                          </button>
                        );
                      })}
                    </div>

                    {hud.buildBrushMode === 'draw' && hud.placementMode === 'free' && (
                      <label className="flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Jarak antar objek saat menyeret">
                        <span style={{ color: uiTheme.inkMuted }}>Jarak</span>
                        <input
                          type="range"
                          min={0.9}
                          max={3.2}
                          step={0.1}
                          value={hud.drawSpacing}
                          onChange={(e) => engineRef.current?.setDrawSpacing(Number(e.target.value))}
                          className="sc-slider sc-slider-compact w-16"
                        />
                        <span className="w-6 text-right tabular-nums">{hud.drawSpacing.toFixed(1)}</span>
                      </label>
                    )}

                    {hud.buildBrushMode === 'scatter' && (
                      <label className="flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Radius tabur kuas">
                        <span style={{ color: uiTheme.inkMuted }}>Area</span>
                        <input
                          type="range"
                          min={0.8}
                          max={4.0}
                          step={0.2}
                          value={hud.brushRadius}
                          onChange={(e) => engineRef.current?.setBrushRadius(Number(e.target.value))}
                          className="sc-slider sc-slider-compact w-16"
                        />
                        <span className="w-6 text-right tabular-nums">{hud.brushRadius.toFixed(1)}</span>
                      </label>
                    )}

                    {hud.placementMode === 'free' && (
                      <>
                        <label className="hidden lg:flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Rotasi pemasangan (Q/E)">
                          <RotateCw className="h-3.5 w-3.5" style={{ color: uiTheme.inkMuted }} />
                          <input
                            type="range"
                            min={0}
                            max={360}
                            step={15}
                            value={Math.round(hud.placeRotation)}
                            onChange={(e) => engineRef.current?.setPlaceRotation(Number(e.target.value))}
                            className="sc-slider sc-slider-compact w-16"
                          />
                          <span className="w-7 text-right tabular-nums">{Math.round(hud.placeRotation)}°</span>
                        </label>
                        <span className="hidden lg:inline-block h-4 w-px" style={{ backgroundColor: uiTheme.divider }} />
                        <label className="hidden lg:flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Skala pemasangan">
                          <span style={{ color: uiTheme.inkMuted }}>Skala</span>
                          <input
                            type="range"
                            min={0.6}
                            max={1.6}
                            step={0.1}
                            value={hud.placeScale}
                            onChange={(e) => engineRef.current?.setPlaceScale(Number(e.target.value))}
                            className="sc-slider sc-slider-compact w-14"
                          />
                          <span className="w-6 text-right tabular-nums">{hud.placeScale.toFixed(1)}×</span>
                        </label>
                      </>
                    )}
                  </>
                ) : activeTerrainSpec ? (
                  <>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#faf5e6] border border-[#dfd3b2]">
                      <activeTerrainSpec.ArtIcon className="h-6 w-6" />
                    </span>
                    <span className="font-display text-xs font-bold whitespace-nowrap" style={{ color: uiTheme.ink }}>
                      {activeTerrainSpec.name}
                    </span>
                    <span className="h-5 w-px" style={{ backgroundColor: uiTheme.divider }} />
                    <label className="flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Ukuran Kuas Pasir">
                      <span style={{ color: uiTheme.inkMuted }}>Ukuran</span>
                      <input
                        type="range"
                        min={0.8}
                        max={4.0}
                        step={0.2}
                        value={hud.brushRadius}
                        onChange={(e) => engineRef.current?.setBrushRadius(Number(e.target.value))}
                        className="sc-slider sc-slider-compact w-20"
                      />
                      <span className="w-6 text-right tabular-nums">{hud.brushRadius.toFixed(1)}</span>
                    </label>
                    <label className="flex items-center gap-1.5 text-[11px] font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Kekuatan Kuas">
                      <span style={{ color: uiTheme.inkMuted }}>Kuat</span>
                      <input
                        type="range"
                        min={0.2}
                        max={1.5}
                        step={0.1}
                        value={hud.brushStrength}
                        onChange={(e) => engineRef.current?.setBrushStrength(Number(e.target.value))}
                        className="sc-slider sc-slider-compact w-20"
                      />
                      <span className="w-6 text-right tabular-nums">{hud.brushStrength.toFixed(1)}</span>
                    </label>
                  </>
                ) : hud.selectedTool === 'move' ? (
                  <>
                    <IconDockMove className="h-6 w-6" />
                    <span className="font-display text-xs font-bold whitespace-nowrap" style={{ color: uiTheme.ink }} title="Seret untuk menggeser, gulir mouse untuk tinggi Y">
                      Pindah Objek
                    </span>
                  </>
                ) : hud.selectedTool === 'remove' ? (
                  <>
                    <IconDockErase className="h-6 w-6" />
                    <span className="font-display text-xs font-bold whitespace-nowrap" style={{ color: uiTheme.ink }}>Hapus Aset</span>
                  </>
                ) : hud.selectedTool === 'repair' ? (
                  <>
                    <IconDockRepair className="h-6 w-6" />
                    <span className="font-display text-xs font-bold whitespace-nowrap" style={{ color: uiTheme.ink }}>Perbaiki</span>
                  </>
                ) : null}

                {/* Signature Sandcastle Ink-Black Close Square Button */}
                <button
                  type="button"
                  onClick={() => {
                    if (activeVoxelSpec) {
                      engineRef.current?.setVoxelSandTool('none');
                    } else {
                      engineRef.current?.setTool('inspect');
                    }
                  }}
                  title="Tutup alat (Esc)"
                  aria-label="Tutup alat"
                  className="ml-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#141311] text-[#faf6eb] transition-transform hover:scale-105 cursor-pointer"
                >
                  <X className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Disaster Warning Banner */}
      {hud.phase !== 'idle' && !photoMode && (hud.quakeActive || hud.tsunamiPhase !== 'none') && (
        <div
          className={`pointer-events-none absolute inset-x-0 z-20 flex justify-center px-4 ${
            showTopToolPill ? 'top-[118px]' : 'top-[78px]'
          }`}
        >
          <div className="flex items-center gap-2 rounded-xl border border-amber-800/35 bg-amber-600 px-4 py-1.5 text-xs font-bold text-white shadow-md">
            <Activity className="h-4 w-4 shrink-0" />
            <span>
              {hud.quakeActive
                ? 'Gempa Bumi Terjadi — Permukaan Air Berguncang!'
                : hud.tsunamiPhase === 'drawback'
                  ? 'Peringatan Tsunami — Air Laut Surut Drastis!'
                  : hud.tsunamiPhase === 'surge'
                    ? 'Gelombang Tsunami Menerjang Pantai!'
                    : 'Tsunami Berangsur Surut'}
            </span>
          </div>
        </div>
      )}

      {/* Pop-up wave/damage toast intentionally omitted per user preference */}

      {/* ==================== IDLE TITLE SCREEN ==================== */}
      {hud.phase === 'idle' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between py-12 px-6">
          <div className="text-center">
            <h1
              className="font-display text-5xl font-bold tracking-tight text-white sm:text-6xl"
              style={{ textShadow: '0 4px 20px rgba(24, 34, 48, 0.34)', textWrap: 'balance' }}
            >
              Benteng Pasir
            </h1>
            <p
              className="mt-2.5 max-w-md text-sm font-medium text-white/95 sm:text-base"
              style={{ textShadow: '0 2px 10px rgba(24, 34, 48, 0.42)' }}
            >
              Diorama pantai 3D bergaya santai · bentuk pasir, alirkan air laut, dan bangun sesukamu.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {hasSave && (
                <button
                  type="button"
                  data-start="true"
                  onClick={() => engineRef.current?.startGame(hud.mode, true)}
                  className="flex items-center gap-2 rounded-2xl bg-[#2d6f8e] px-6 py-3 font-display text-sm font-bold text-white shadow-lg transition-all hover:bg-[#235a75] hover:shadow-xl active:scale-[0.98] whitespace-nowrap cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Lanjutkan Diorama
                </button>
              )}
              <button
                type="button"
                data-start={hasSave ? undefined : 'true'}
                onClick={() => engineRef.current?.startGame('sandbox', false)}
                className={`flex items-center gap-2 rounded-2xl px-6 py-3 font-display text-sm font-bold shadow-lg transition-all active:scale-[0.98] whitespace-nowrap cursor-pointer ${
                  hasSave
                    ? 'border border-[#2c251d]/12 bg-[#fbf6ec]/95 text-[#2c251d] hover:bg-white'
                    : 'bg-[#2d6f8e] text-white hover:bg-[#235a75]'
                }`}
              >
                Main Sandbox
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.startGame('defense', false)}
                className="flex items-center gap-2 rounded-2xl border border-[#2c251d]/12 bg-[#fbf6ec]/95 px-6 py-3 font-display text-sm font-bold text-[#2c251d] shadow-lg transition-all hover:bg-white active:scale-[0.98] whitespace-nowrap cursor-pointer"
              >
                Mode Bertahan
              </button>
            </div>
            <p
              className="text-xs font-medium text-white/90"
              style={{ textShadow: '0 1px 8px rgba(24, 34, 48, 0.45)' }}
            >
              Klik kanan putar · Gulir zoom · 1–4 sekop · H mode foto
            </p>
          </div>
        </div>
      )}

      {/* ==================== GAME OVER OVERLAY ==================== */}
      {hud.phase === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/32 px-4">
          <div className="postcard-frame w-full max-w-sm rounded-2xl shadow-2xl">
            <div className="rounded-xl bg-[#fbf5e4] p-6 text-center text-[#1c1812]">
              <h2 className="font-display text-2xl font-bold">Istana Tergerus Ombak</h2>
              <p className={`mt-2 text-sm tabular-nums ${CREAM_SUBTLE}`}>
                Bertahan sampai Gelombang {hud.wave} · Rekor Terbaik {hud.bestWave}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => engineRef.current?.retryCurrentWave()}
                  className="font-display rounded-xl bg-[#1b82d1] px-4 py-2 text-xs font-bold text-white shadow-[0_2px_0_rgba(16,80,132,0.3)] hover:bg-[#1772b8] whitespace-nowrap cursor-pointer"
                >
                  Ulangi Gelombang
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.setMode('sandbox')}
                  className={`font-display rounded-xl border px-4 py-2 text-xs font-bold whitespace-nowrap cursor-pointer ${PILL_IDLE}`}
                >
                  Pindah ke Sandbox
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== BOTTOM CORNERS & SANDCASTLE ICON DOCK ==================== */}
      {hud.phase !== 'idle' && hud.phase !== 'gameover' && !photoMode && (
        <>
          {/* Bottom-Left: Dark Rounded-Square Buttons (Diorama, Kamera PNG, Penjelajah, Kendaraan, 3D to Chibi, Bantuan) */}
          <div className="pointer-events-auto absolute bottom-3.5 left-3.5 z-20 flex flex-col items-start gap-2">
            {vehicleMenuOpen && (
              <div
                aria-label="Pilih Kendaraan"
                className="popover-rise w-52 rounded-2xl border p-2 shadow-2xl"
                style={{
                  backgroundColor: uiTheme.surfaceBg,
                  borderColor: uiTheme.surfaceBorder,
                  boxShadow: uiTheme.surfaceShadow,
                  color: uiTheme.ink,
                }}
              >
                <div className="mb-1.5 flex items-center justify-between px-1">
                  <span className="text-[11px] font-bold">Kendaraan &amp; Kapal</span>
                  <button
                    type="button"
                    onClick={() => setVehicleMenuOpen(false)}
                    aria-label="Tutup daftar kendaraan"
                    className="flex h-5 w-5 items-center justify-center rounded-md cursor-pointer"
                    style={{ color: uiTheme.inkMuted }}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                {vehicleList.length === 0 ? (
                  <p className="px-1 py-2 text-[11px]" style={{ color: uiTheme.inkMuted }}>
                    Taruh kapal, mobil, atau motor dulu dari menu.
                  </p>
                ) : (
                  <div className="flex max-h-48 flex-col gap-1 overflow-y-auto pr-0.5 dock-scroll">
                    {vehicleList.map((v) => (
                      <button
                        key={`${v.source}-${v.id}`}
                        type="button"
                        onClick={() => {
                          engineRef.current?.promoteAndDriveVehicle({ source: v.source, id: v.id });
                          setVehicleMenuOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-left text-xs font-semibold transition-colors cursor-pointer"
                        style={
                          v.active
                            ? { backgroundColor: uiTheme.accentBg, color: uiTheme.accentText }
                            : { backgroundColor: uiTheme.chipIdleBg, color: uiTheme.ink }
                        }
                      >
                        {v.isWater ? (
                          <Sailboat className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <Car className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="truncate">{v.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setVehicleMenuOpen(false);
                  openModal('diorama');
                }}
                title="Diorama, Lahan & Ukuran"
                aria-label="Diorama"
                className={`${DARK_ICON_BTN} ${activeModal === 'diorama' ? 'sc-dark-btn-active' : ''}`}
              >
                <Box className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={triggerScreenshot}
                title="Simpan Foto PNG"
                aria-label="Simpan Foto PNG"
                className={DARK_ICON_BTN}
              >
                <Camera className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setVehicleMenuOpen(false);
                  engineRef.current?.setExplorerActive(!hud.explorer?.active);
                }}
                title="Mode Penjelajah Pantai (Cowok/Cewek)"
                aria-label="Penjelajah"
                className={`${DARK_ICON_BTN} ${hud.explorer?.active ? 'sc-dark-btn-active' : ''}`}
              >
                <User className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActivePopover(null);
                  setActiveModal(null);
                  setVehicleList(engineRef.current?.getControllableVehicles() ?? []);
                  setVehicleMenuOpen((prev) => !prev);
                }}
                title="Kendalikan Kapal, Mobil & Motor"
                aria-label="Kendaraan"
                className={`${DARK_ICON_BTN} ${vehicleMenuOpen ? 'sc-dark-btn-active' : ''}`}
              >
                <Car className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setVehicleMenuOpen(false);
                  openModal('chibi');
                }}
                title="Buat karakter dari referensi (3D to Chibi)"
                aria-label="3D to Chibi"
                className={`${DARK_ICON_BTN} ${activeModal === 'chibi' ? 'sc-dark-btn-active' : ''}`}
              >
                <Wand2 className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setVehicleMenuOpen(false);
                  openModal('help');
                }}
                title="Panduan & Pintasan"
                aria-label="Bantuan"
                className={`${DARK_ICON_BTN} ${activeModal === 'help' ? 'sc-dark-btn-active' : ''}`}
              >
                <HelpCircle className="h-[19px] w-[19px]" />
              </button>
            </div>
          </div>

          {/* Bottom-Right: 3 Dark Rounded-Square Buttons (Sembunyikan UI, Undo, Ombak) */}
          <div className="pointer-events-auto absolute bottom-3.5 right-3.5 z-20 flex flex-col items-end gap-2">
            {/* Floating Wave Quick-Popover */}
            {activePopover === 'waves' && (
              <div className={`popover-rise w-64 rounded-2xl border p-3 ${CREAM_SURFACE}`}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-display text-[13px] font-bold">Kendali Ombak &amp; Laut</span>
                  <button
                    type="button"
                    onClick={() => setActivePopover(null)}
                    aria-label="Tutup"
                    className="flex h-6 w-6 items-center justify-center rounded-md bg-[#141311] text-[#faf5e6] hover:bg-[#2c2822] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isSandbox && (
                  <div className="mb-2.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.sendTestWave(false)}
                      className="font-display flex items-center justify-center gap-1.5 rounded-xl bg-[#1b82d1] px-2.5 py-2 text-xs font-bold text-white shadow-[0_2px_0_rgba(16,80,132,0.3)] hover:bg-[#1772b8] cursor-pointer"
                    >
                      <Waves className="h-3.5 w-3.5" />
                      Ombak Uji
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.sendTestWave(true)}
                      className={`font-display rounded-xl border px-2.5 py-2 text-xs font-bold cursor-pointer ${PILL_IDLE}`}
                    >
                      Ombak Besar
                    </button>
                  </div>
                )}

                <div className={`border-t pt-2 ${CREAM_DIVIDER}`}>
                  <div className={`mb-1.5 text-[11px] font-bold ${CREAM_SUBTLE}`}>Kekuatan Ombak</div>
                  <div className="flex flex-wrap gap-1">
                    {WAVE_POWERS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => engineRef.current?.setWavePowerMode(p)}
                        className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                          hud.wavePowerMode === p ? PILL_ACTIVE : PILL_IDLE
                        }`}
                      >
                        {WAVE_POWER_LABELS[p]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`mt-2 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <div className={`mb-1.5 text-[11px] font-bold ${CREAM_SUBTLE}`}>Skenario Air</div>
                  <div className="flex flex-wrap gap-1">
                    {SCENARIOS.map((sc) => {
                      const active = hud.scenario === sc;
                      const isDisaster = sc === 'tsunami' || sc === 'earthquake';
                      return (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => engineRef.current?.setScenario(sc)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            active
                              ? isDisaster
                                ? 'bg-[#d95b26] text-white border-[#a84218]'
                                : PILL_ACTIVE
                              : PILL_IDLE
                          }`}
                        >
                          {SCENARIO_LABELS[sc]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className={`mt-2 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
                    <span className={CREAM_SUBTLE}>Luas Laut</span>
                    <span className="tabular-nums text-[#1c1812]">{Math.round(hud.oceanScale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={MIN_OCEAN_SCALE}
                    max={MAX_OCEAN_SCALE}
                    step={0.15}
                    value={hud.oceanScale}
                    onChange={(e) => engineRef.current?.setOceanScale(Number(e.target.value))}
                    className="sc-slider w-full"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-1.5">
              {hud.canRedo && (
                <button
                  type="button"
                  onClick={() => engineRef.current?.redo()}
                  title="Ulangi (Ctrl+Y)"
                  aria-label="Ulangi"
                  className={DARK_ICON_BTN}
                >
                  <Redo2 className="h-[19px] w-[19px]" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActivePopover(null);
                  setActiveModal(null);
                  setPhotoMode(true);
                }}
                title="Sembunyikan UI / Mode Foto (H / F8)"
                aria-label="Sembunyikan UI"
                className={DARK_ICON_BTN}
              >
                <EyeOff className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                disabled={!hud.canUndo}
                onClick={() => engineRef.current?.undo()}
                title="Urungkan (Ctrl+Z)"
                aria-label="Urungkan"
                className={DARK_ICON_BTN}
              >
                <Undo2 className="h-[19px] w-[19px]" />
              </button>
              <button
                type="button"
                onClick={() => togglePopover('waves')}
                title="Ombak & Skenario Air"
                aria-label="Ombak"
                className={`${DARK_ICON_BTN} ${activePopover === 'waves' ? 'sc-dark-btn-active' : ''}`}
              >
                <Waves className="h-[19px] w-[19px]" />
              </button>
            </div>
          </div>

          {/* Redesigned Sandcastle Polaroid Character Card & Explorer Control Panel */}
          {hud.explorer?.active && (
            <>
              {(() => {
                const characters: Array<{
                  id: NaturalPresetId;
                  name: string;
                  label: string;
                  avatar: string;
                  tint: string;
                }> = [
                  { id: 'boyA', name: 'Pria', label: 'Pria', avatar: avatarBoyA, tint: '#dbeefa' },
                  { id: 'boyB', name: 'Sahabat', label: 'Sahabat', avatar: avatarBoyB, tint: '#e4f2dd' },
                  { id: 'girlA', name: 'Wanita 1', label: 'Wanita 1', avatar: avatarGirlA, tint: '#fce3dc' },
                  { id: 'girlB', name: 'Wanita 2', label: 'Wanita 2', avatar: avatarGirlB, tint: '#f6ecc6' },
                ];
                const activeCharId = hud.explorer.presetId ?? 'boyA';
                const activeChar = characters.find((c) => c.id === activeCharId) ?? characters[0];
                const cameraOptions: Array<{
                  cv: ExplorerCameraView;
                  label: string;
                  shortLabel: string;
                  Icon: typeof Compass;
                }> = [
                  { cv: 'orbit', label: 'Orbit', shortLabel: 'Orbit', Icon: Compass },
                  { cv: 'third', label: 'Orang Ke-3', shortLabel: 'TPP', Icon: Eye },
                  { cv: 'first', label: 'Orang Ke-1', shortLabel: 'FPP', Icon: Crosshair },
                ];
                const activeCamLabel =
                  cameraOptions.find((c) => c.cv === hud.explorer?.cameraView)?.label ?? 'Orbit';

                return (
                  <div
                    aria-label="Panel Karakter"
                    className="pointer-events-auto popover-rise absolute bottom-[66px] left-1/2 z-20 w-[292px] max-w-[calc(100vw-24px)] -translate-x-1/2 rounded-2xl border p-2.5 md:bottom-[64px] md:left-3.5 md:translate-x-0"
                    style={{
                      backgroundColor: uiTheme.surfaceBg,
                      borderColor: uiTheme.surfaceBorder,
                      boxShadow: uiTheme.surfaceShadow,
                      color: uiTheme.ink,
                    }}
                  >
                    {/* Header: Active Character Name + Pickup Counter + Ink-Black Close */}
                    <div className="mb-2 flex items-center justify-between gap-2 px-0.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display truncate text-[13px] font-bold leading-none">
                            {activeChar.name}
                          </span>
                          <span
                            className="text-[10px] font-semibold leading-none"
                            style={{ color: uiTheme.inkMuted }}
                          >
                            · {activeCamLabel}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {hud.explorer.pickups > 0 && (
                          <span
                            title={`${hud.explorer.pickups} item terkumpul`}
                            className="flex h-6 items-center gap-1 rounded-lg border px-1.5 text-[11px] font-bold tabular-nums"
                            style={{
                              backgroundColor: uiTheme.tileBg,
                              borderColor: uiTheme.tileBorder,
                              color: uiTheme.ink,
                            }}
                          >
                            <IconStarfish className="h-3.5 w-3.5" />
                            {hud.explorer.pickups}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEmoteWheelOpen(false);
                            engineRef.current?.setExplorerActive(false);
                          }}
                          title="Keluar Mode Karakter"
                          aria-label="Tutup"
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-[#141311] text-[#faf5e6] transition-transform hover:scale-105 hover:bg-[#2a2620] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>

                    {/* 4 Polaroid Character Portraits (full vibrancy, crisp sky-blue active ring + check badge) */}
                    <div className="grid grid-cols-4 gap-1.5">
                      {characters.map(({ id, label, avatar, tint }) => {
                        const active = activeCharId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => engineRef.current?.setExplorerCharacter(id)}
                            title={`Kontrol ${label}`}
                            aria-label={`Kontrol ${label}`}
                            aria-pressed={active}
                            className={`sc-dock-tile relative flex flex-col items-center rounded-xl p-1 cursor-pointer ${
                              active
                                ? 'bg-[#edf6fc] border-2 border-[#1b82d1] shadow-[0_2px_0_rgba(27,130,209,0.25)]'
                                : 'border-2 transition-colors hover:brightness-[1.02]'
                            }`}
                            style={
                              active
                                ? undefined
                                : {
                                    backgroundColor: uiTheme.tileBg,
                                    borderColor: uiTheme.tileBorder,
                                  }
                            }
                          >
                            {active && (
                              <span
                                className="absolute top-0.5 right-0.5 z-10 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#1b82d1] text-white shadow-sm"
                                aria-hidden="true"
                              >
                                <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                              </span>
                            )}
                            <div
                              className="h-11 w-11 overflow-hidden rounded-lg border border-black/10"
                              style={{ backgroundColor: tint }}
                            >
                              <img
                                src={avatar}
                                alt={label}
                                draggable={false}
                                className="h-full w-full object-cover object-top"
                              />
                            </div>
                            <span
                              className="font-display mt-1 truncate max-w-full text-[10px] font-bold leading-none"
                              style={{ color: active ? '#145b92' : uiTheme.inkMuted }}
                            >
                              {label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Bottom Controls: Recessed Camera POV Switcher + Warm Emote Button */}
                    <div
                      className="mt-2 flex items-center gap-1.5 border-t pt-2"
                      style={{ borderColor: uiTheme.divider }}
                    >
                      <div
                        className="flex flex-1 items-center gap-0.5 rounded-xl border p-0.5"
                        style={{
                          backgroundColor: uiTheme.chipIdleBg,
                          borderColor: uiTheme.tileBorder,
                        }}
                      >
                        {cameraOptions.map(({ cv, label, shortLabel, Icon }) => {
                          const active = hud.explorer?.cameraView === cv;
                          return (
                            <button
                              key={cv}
                              type="button"
                              onClick={() => engineRef.current?.setExplorerCameraView(cv)}
                              title={`Kamera ${label} (V)`}
                              aria-label={label}
                              aria-pressed={active}
                              className="flex flex-1 items-center justify-center gap-1 rounded-[9px] px-1.5 py-1.5 text-[10px] font-bold transition-all cursor-pointer"
                              style={
                                active
                                  ? {
                                      backgroundColor: '#1b82d1',
                                      color: '#ffffff',
                                      boxShadow: '0 1px 0 rgba(16,80,132,0.32)',
                                    }
                                  : { color: uiTheme.inkMuted }
                              }
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0" />
                              <span>{shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => setEmoteWheelOpen((prev) => !prev)}
                        title="Ekspresi & Item (Q / Tab)"
                        aria-label="Ekspresi"
                        aria-pressed={emoteWheelOpen}
                        className={`font-display flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${
                          emoteWheelOpen
                            ? 'border-[#b84a1b] bg-[#ef6b35] text-white shadow-[0_2px_0_rgba(148,54,18,0.35)]'
                            : 'border-[#e0a643] bg-[#ffe6a8] text-[#6d3e08] shadow-[0_2px_0_rgba(160,110,24,0.22)] hover:bg-[#ffdfa0]'
                        }`}
                      >
                        <Smile className="h-3.5 w-3.5 shrink-0" />
                        <span>Aksi</span>
                      </button>
                    </div>
                  </div>
                );
              })()}

              <EmoteWheel
                open={emoteWheelOpen}
                timeOfDay={hud.timeOfDay}
                currentAction={hud.explorer.action}
                currentItem={hud.explorer.item}
                onClose={() => setEmoteWheelOpen(false)}
                onSelectAction={(act) => engineRef.current?.triggerExplorerAction(act)}
                onSelectItem={(it) => engineRef.current?.setExplorerItem(it)}
              />

              {!emoteWheelOpen && (
                <MobileExplorerControls
                  cameraView={hud.explorer.cameraView}
                  timeOfDay={hud.timeOfDay}
                  onMove={(ix, iz) => engineRef.current?.setExplorerTouchMove(ix, iz)}
                  onLookDelta={(dx, dy) => engineRef.current?.addExplorerLookDelta(dx, dy)}
                  onJump={() => engineRef.current?.triggerExplorerAction('jump')}
                  onCrouchOrDive={() =>
                    engineRef.current?.triggerExplorerAction(hud.explorer?.inWater ? 'dive' : 'crouch')
                  }
                  onOpenWheel={() => setEmoteWheelOpen(true)}
                  onCyclePov={() => {
                    const order: ExplorerCameraView[] = ['orbit', 'third', 'first'];
                    const next = order[(order.indexOf(hud.explorer!.cameraView) + 1) % order.length];
                    engineRef.current?.setExplorerCameraView(next);
                  }}
                />
              )}
            </>
          )}

          {/* Selected Object 3D Inspector (X / Y / Z, Rotasi, Skala, Kendali Kendaraan/Kapal) */}
          {hud.selectedObject && (
            <aside
              className={`pointer-events-auto popover-rise absolute top-[78px] left-3.5 z-20 w-[258px] max-w-[calc(100vw-28px)] rounded-2xl border p-3 ${CREAM_SURFACE}`}
              aria-label="Inspektor Objek"
            >
              {(() => {
                const obj = hud.selectedObject;
                const hpPct = obj.maxHp > 0 ? Math.max(0, Math.min(100, Math.round((obj.hp / obj.maxHp) * 100))) : 100;
                const metaParts: string[] = [getPlacementSurfaceLabel(obj.kind)];
                if (obj.toppled) metaParts.push('Terbalik');
                if (obj.isAirborne || obj.suspended) metaParts.push('Di Udara');
                if (obj.inWater) metaParts.push('Di Air');
                if (obj.isLiving && obj.lifeStage) metaParts.push(getLifeStageLabel(obj.lifeStage));
                return (
                  <>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-display truncate text-sm font-bold leading-tight text-[#1c1812]">
                          {obj.name}
                        </div>
                        <div className={`mt-0.5 text-[11px] font-semibold leading-snug ${CREAM_SUBTLE}`}>
                          {metaParts.join(' · ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.clearSelection()}
                        aria-label="Tutup inspektor"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#141311] text-[#faf5e6] hover:bg-[#2c2822] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* HP & Burial Summary */}
                    <div className={`mb-2.5 flex items-center gap-2 border-y py-1.5 text-[10px] font-bold ${CREAM_DIVIDER}`}>
                      <div className="flex-1">
                        <div className="mb-0.5 flex justify-between">
                          <span className={CREAM_SUBTLE}>Ketahanan</span>
                          <span className="tabular-nums">{hpPct}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#1c1812]/12">
                          <div
                            className={`h-full rounded-full ${
                              hpPct > 55 ? 'bg-[#3c9d55]' : hpPct > 28 ? 'bg-[#e08b28]' : 'bg-[#d94836]'
                            }`}
                            style={{ width: `${hpPct}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className={CREAM_SUBTLE}>Terkubur</div>
                        <div>{Math.round(obj.burial * 100)}%</div>
                      </div>
                      <div className="text-right tabular-nums">
                        <div className={CREAM_SUBTLE}>Basah</div>
                        <div>{Math.round(obj.wetness * 100)}%</div>
                      </div>
                    </div>

                    {/* Full X / Y / Z Position Sliders + Direct Numeric Inputs */}
                    <div className="flex flex-col gap-1.5 text-[11px] font-bold">
                      <label className="flex items-center gap-1.5">
                        <span className="w-5 text-[#c83c2f]">X</span>
                        <input
                          type="range"
                          min={-22}
                          max={22}
                          step={0.1}
                          value={Number(obj.x.toFixed(1))}
                          onChange={(e) => engineRef.current?.setSelectedObjectPosition(Number(e.target.value), undefined, undefined)}
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <input
                          type="number"
                          step={0.1}
                          value={Number(obj.x.toFixed(1))}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            if (Number.isFinite(v)) engineRef.current?.setSelectedObjectPosition(v, undefined, undefined);
                          }}
                          className="w-12 rounded-md border border-[#cbb891] bg-[#fffdf6] px-1 py-0.5 text-right text-[10px] font-bold tabular-nums text-[#1c1812]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="w-5 text-[#2c7d42]">Y</span>
                        <input
                          type="range"
                          min={-1.8}
                          max={9.0}
                          step={0.1}
                          value={Number(obj.y.toFixed(1))}
                          onChange={(e) => engineRef.current?.setSelectedObjectPosition(undefined, Number(e.target.value), undefined)}
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <input
                          type="number"
                          step={0.1}
                          value={Number(obj.y.toFixed(1))}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            if (Number.isFinite(v)) engineRef.current?.setSelectedObjectPosition(undefined, v, undefined);
                          }}
                          className="w-12 rounded-md border border-[#cbb891] bg-[#fffdf6] px-1 py-0.5 text-right text-[10px] font-bold tabular-nums text-[#1c1812]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5">
                        <span className="w-5 text-[#1b82d1]">Z</span>
                        <input
                          type="range"
                          min={-18}
                          max={24}
                          step={0.1}
                          value={Number(obj.z.toFixed(1))}
                          onChange={(e) => engineRef.current?.setSelectedObjectPosition(undefined, undefined, Number(e.target.value))}
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <input
                          type="number"
                          step={0.1}
                          value={Number(obj.z.toFixed(1))}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            if (Number.isFinite(v)) engineRef.current?.setSelectedObjectPosition(undefined, undefined, v);
                          }}
                          className="w-12 rounded-md border border-[#cbb891] bg-[#fffdf6] px-1 py-0.5 text-right text-[10px] font-bold tabular-nums text-[#1c1812]"
                        />
                      </label>
                      <label className="flex items-center gap-1.5 pt-0.5">
                        <span className={`w-5 ${CREAM_SUBTLE}`}>Rot</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={5}
                          value={Math.round(obj.rotYDeg)}
                          onChange={(e) => engineRef.current?.setSelectedObjectRotation(Number(e.target.value))}
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <span className="w-12 text-right tabular-nums">{Math.round(obj.rotYDeg)}°</span>
                      </label>
                      {!obj.isBuildingNode && (
                        <>
                          <label className="flex items-center gap-1.5">
                            <span className={`w-5 ${CREAM_SUBTLE}`}>Mrg</span>
                            <input
                              type="range"
                              min={-180}
                              max={180}
                              step={5}
                              value={Math.round(obj.tiltXDeg)}
                              onChange={(e) => engineRef.current?.setSelectedObjectRotation(undefined, Number(e.target.value), undefined)}
                              className="sc-slider sc-slider-compact flex-1"
                            />
                            <span className="w-12 text-right tabular-nums">{Math.round(obj.tiltXDeg)}°</span>
                          </label>
                          <label className="flex items-center gap-1.5">
                            <span className={`w-5 ${CREAM_SUBTLE}`}>Gul</span>
                            <input
                              type="range"
                              min={-180}
                              max={180}
                              step={5}
                              value={Math.round(obj.tiltZDeg)}
                              onChange={(e) => engineRef.current?.setSelectedObjectRotation(undefined, undefined, Number(e.target.value))}
                              className="sc-slider sc-slider-compact flex-1"
                            />
                            <span className="w-12 text-right tabular-nums">{Math.round(obj.tiltZDeg)}°</span>
                          </label>
                        </>
                      )}
                      {!obj.isLiving && (
                        <label className="flex items-center gap-1.5">
                          <span className={`w-5 ${CREAM_SUBTLE}`}>Skl</span>
                          <input
                            type="range"
                            min={0.5}
                            max={2.0}
                            step={0.05}
                            value={Number(obj.scale.toFixed(2))}
                            onChange={(e) => engineRef.current?.setSelectedObjectScale(Number(e.target.value))}
                            className="sc-slider sc-slider-compact flex-1"
                          />
                          <span className="w-12 text-right tabular-nums">{obj.scale.toFixed(2)}×</span>
                        </label>
                      )}
                      {obj.isBuildingNode && (
                        <div className={`mt-1.5 space-y-1.5 border-t pt-2 ${CREAM_DIVIDER}`}>
                          <div className="flex items-center justify-between text-[10px] font-bold">
                            <span className="text-[#1c1812]">
                              {obj.isSmartWall ? 'Tembok Sambung Pintar' : 'Node & Sambung Pintar'}
                            </span>
                            {obj.connectedToName && (
                              <span className="truncate text-[#1b82d1]">→ {obj.connectedToName}</span>
                            )}
                          </div>
                          {!obj.isSmartWall && (obj.kind === 'wall' || obj.kind === 'castle_bridge' || obj.kind === 'sand_stairs') && (
                            <label className="flex items-center gap-1.5">
                              <span className={`w-9 ${CREAM_SUBTLE}`}>Pjg</span>
                              <input
                                type="range"
                                min={0.65}
                                max={3.2}
                                step={0.05}
                                value={Number((obj.lengthScale ?? 1).toFixed(2))}
                                onChange={(e) => engineRef.current?.setNodeLengthScale(obj.id, Number(e.target.value))}
                                className="sc-slider sc-slider-compact flex-1"
                              />
                              <span className="w-10 text-right text-[10px] tabular-nums">{(obj.lengthScale ?? 1).toFixed(1)}×</span>
                            </label>
                          )}
                          <div>
                            <div className={`mb-1 text-[10px] font-bold ${CREAM_SUBTLE}`}>Mode Edit</div>
                            <div className="grid grid-cols-3 gap-1">
                              {(
                                [
                                  { id: 'fixed', label: 'Tetap' },
                                  { id: 'grid', label: 'Grid' },
                                  { id: 'free', label: 'Bebas' },
                                ] as const
                              ).map((snap) => (
                                <button
                                  key={snap.id}
                                  type="button"
                                  onClick={() => engineRef.current?.setNodeEditSnapMode(snap.id)}
                                  className={`cursor-pointer rounded-lg border px-1.5 py-1 text-[10px] font-bold ${
                                    (hud.nodeEditSnapMode ?? 'fixed') === snap.id ? PILL_ACTIVE : PILL_IDLE
                                  }`}
                                >
                                  {snap.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          {obj.isSmartWall && (
                            <>
                              <label className="flex items-center gap-1.5">
                                <span className={`w-9 ${CREAM_SUBTLE}`}>Lbr</span>
                                <input
                                  type="range"
                                  min={0.25}
                                  max={0.75}
                                  step={0.02}
                                  value={Number((obj.wallThickness ?? 0.56).toFixed(2))}
                                  onChange={(e) => engineRef.current?.setNodeWallWidth(obj.id, Number(e.target.value))}
                                  className="sc-slider sc-slider-compact flex-1"
                                />
                                <span className="w-10 text-right text-[10px] tabular-nums">{(obj.wallThickness ?? 0.56).toFixed(2)}</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => engineRef.current?.setNodeWallCrenellated(obj.id, !(obj.crenellated !== false))}
                                className={`w-full cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold ${
                                  obj.crenellated !== false ? PILL_ACTIVE : PILL_IDLE
                                }`}
                              >
                                Gerigi Atas: {obj.crenellated !== false ? 'Aktif' : 'Polos'}
                              </button>
                            </>
                          )}
                          <label className="flex items-center gap-1.5">
                            <span className={`w-9 ${CREAM_SUBTLE}`}>Tgg</span>
                            <input
                              type="range"
                              min={0.65}
                              max={2.2}
                              step={0.05}
                              value={Number((obj.heightScale ?? 1).toFixed(2))}
                              onChange={(e) => engineRef.current?.setNodeHeightScale(obj.id, Number(e.target.value))}
                              className="sc-slider sc-slider-compact flex-1"
                            />
                            <span className="w-10 text-right text-[10px] tabular-nums">{(obj.heightScale ?? 1).toFixed(1)}×</span>
                          </label>
                          <div>
                            <div className={`mb-1 text-[10px] font-bold ${CREAM_SUBTLE}`}>Bentuk Jalur</div>
                            <div className="grid grid-cols-3 gap-1">
                              {(
                                [
                                  { id: 'straight', label: 'Lurus' },
                                  { id: 'curve', label: 'Lengkung' },
                                  { id: 'diagonal', label: 'Diagonal' },
                                ] as const
                              ).map((mode) => (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() => engineRef.current?.setNodeLinkType(obj.id, mode.id)}
                                  className={`cursor-pointer rounded-lg border px-1.5 py-1 text-[10px] font-bold ${
                                    (obj.linkType ?? 'straight') === mode.id ? PILL_ACTIVE : PILL_IDLE
                                  }`}
                                >
                                  {mode.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          {((obj.linkType ?? 'straight') === 'curve' || obj.linkType === 'diagonal') && (
                            <label className="flex items-center gap-1.5">
                              <span className={`w-9 ${CREAM_SUBTLE}`}>Lkg</span>
                              <input
                                type="range"
                                min={-0.6}
                                max={0.6}
                                step={0.02}
                                value={Number((obj.linkBend ?? 0).toFixed(2))}
                                onChange={(e) => engineRef.current?.setNodeLinkBend(obj.id, Number(e.target.value))}
                                className="sc-slider sc-slider-compact flex-1"
                              />
                              <span className="w-10 text-right text-[10px] tabular-nums">{(obj.linkBend ?? 0).toFixed(2)}</span>
                            </label>
                          )}
                          {!obj.isSmartWall && (
                            <div className="flex flex-col gap-1 pt-0.5">
                              {obj.canLinkNearby && (
                                <button
                                  type="button"
                                  onClick={() => engineRef.current?.snapLinkSelectedNode()}
                                  className="w-full cursor-pointer rounded-lg bg-[#1b82d1] px-2 py-1.5 text-[10px] font-bold text-white hover:bg-[#166db0]"
                                >
                                  + Sambung Menara Terdekat
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => engineRef.current?.setNodeAutoLinkEnabled(!(obj.autoLinkEnabled ?? true))}
                                className={`w-full cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold ${
                                  obj.autoLinkEnabled ? PILL_ACTIVE : PILL_IDLE
                                }`}
                              >
                                Sambung Otomatis: {obj.autoLinkEnabled ? 'Aktif' : 'Mati'}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                      {obj.isLiving && obj.lifeStage && obj.lifeProgress !== undefined && (
                        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold">
                          <span className={`w-8 ${CREAM_SUBTLE}`}>Hidup</span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#1c1812]/12">
                            <div
                              className={`h-full rounded-full ${
                                obj.lifeStage === 'growing'
                                  ? 'bg-[#6fb83c]'
                                  : obj.lifeStage === 'thriving'
                                    ? 'bg-[#3c9d55]'
                                    : obj.lifeStage === 'wilting'
                                      ? 'bg-[#e08b28]'
                                      : 'bg-[#7a7062]'
                              }`}
                              style={{ width: `${Math.round(obj.lifeProgress * 100)}%` }}
                            />
                          </div>
                          <span className="w-11 text-right tabular-nums">{getLifeStageLabel(obj.lifeStage)}</span>
                        </div>
                      )}
                    </div>

                    {/* Vehicle Drive Controls & Boat Operational Status */}
                    {obj.isControllable && (
                      <div className={`mt-2.5 border-t pt-2 ${CREAM_DIVIDER}`}>
                        <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold">
                          <span className="flex items-center gap-1 text-[#1c1812]">
                            {obj.isBoat ? <Sailboat className="h-3.5 w-3.5 text-[#1b82d1]" /> : <Car className="h-3.5 w-3.5 text-[#1b82d1]" />}
                            Kemudi (WASD / Panah)
                          </span>
                          {obj.isBoat && (
                            <span
                              className={`text-[10px] font-bold ${
                                obj.boatOperational ? 'text-[#2c7d42]' : 'text-[#c83c2f]'
                              }`}
                            >
                              {obj.boatOperational ? 'Berlayar' : 'Berhenti'}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            title="Belok Kiri"
                            aria-label="Belok Kiri"
                            onPointerDown={() => engineRef.current?.setVehicleDriveInput(0.7, 1)}
                            onPointerUp={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerLeave={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerCancel={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer ${PILL_IDLE}`}
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Maju"
                            aria-label="Maju"
                            onPointerDown={() => engineRef.current?.setVehicleDriveInput(1, 0)}
                            onPointerUp={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerLeave={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerCancel={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#1b82d1] text-white cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Mundur"
                            aria-label="Mundur"
                            onPointerDown={() => engineRef.current?.setVehicleDriveInput(-1, 0)}
                            onPointerUp={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerLeave={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerCancel={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer ${PILL_IDLE}`}
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            title="Belok Kanan"
                            aria-label="Belok Kanan"
                            onPointerDown={() => engineRef.current?.setVehicleDriveInput(0.7, -1)}
                            onPointerUp={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerLeave={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            onPointerCancel={() => engineRef.current?.setVehicleDriveInput(0, 0)}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer ${PILL_IDLE}`}
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className={`mt-2.5 grid grid-cols-3 gap-1.5 border-t pt-2 ${CREAM_DIVIDER}`}>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.liftSelectedObject()}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                      >
                        <ArrowUp className="h-3 w-3" />
                        Angkat
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.dropSelectedObject()}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                      >
                        <ArrowDown className="h-3 w-3" />
                        Jatuh
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.uprightSelectedObject()}
                        className={`flex items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                      >
                        <RotateCw className="h-3 w-3" />
                        Tegak
                      </button>
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.destroySelectedObject()}
                        className="flex items-center justify-center gap-1 rounded-lg border border-[#d99b4e]/60 bg-[#f6e1c2] px-2 py-1.5 text-[10px] font-bold text-[#8a4510] hover:bg-[#f2d4a8] cursor-pointer"
                      >
                        <Flame className="h-3 w-3" />
                        Hancurkan
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.deleteSelectedObject()}
                        className="flex items-center justify-center gap-1 rounded-lg bg-[#d94836] px-2 py-1.5 text-[10px] font-bold text-white hover:bg-[#be3c2c] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Hapus
                      </button>
                    </div>
                  </>
                );
              })()}
            </aside>
          )}

          {/* Bottom-Center: Floating Popover Grid + Single Compact Cream Icon Dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-3.5 z-20 flex flex-col items-center gap-2 px-3">
            {/* Floating Category Asset Grid Popover (Matches Sandcastle's Parchment Grid!) */}
            {activeCategory && (
              <div
                className={`pointer-events-auto popover-rise w-full max-w-[368px] rounded-2xl border p-3 ${CREAM_SURFACE}`}
                onMouseLeave={() => setHoveredAsset(null)}
              >
                {/* Hover / Active Header Tooltip inside popover (clean centered Sandcastle typography) */}
                <div className="mb-2.5 min-h-[42px] text-center">
                  <div className="font-display text-[15px] font-bold leading-tight text-[#1c1812]">
                    {popoverAssetSpec
                      ? popoverAssetSpec.name
                      : CATALOG_TABS.find((t) => t.id === activeCategory)?.label}
                  </div>
                  <div className={`mt-0.5 text-[11px] font-medium leading-snug ${CREAM_SUBTLE}`}>
                    {popoverAssetKind && popoverAssetSpec ? (
                      <>
                        {popoverAssetSpec.shortDesc} · {getPlacementSurfaceLabel(popoverAssetKind)}
                        {!isSandbox
                          ? ` · ${getEffectiveCost(popoverAssetSpec.cost, hud.tools.bucket)} ★`
                          : ''}
                      </>
                    ) : (
                      CATALOG_TABS.find((t) => t.id === activeCategory)?.desc
                    )}
                  </div>
                </div>

                {/* Compact 5-column Real 3D Preview Grid */}
                <div className="grid max-h-[288px] grid-cols-5 gap-1.5 overflow-y-auto px-0.5 py-0.5 dock-scroll">
                  {ITEMS_BY_CATEGORY[activeCategory].map((kind) => {
                    const spec = BUILD_CATALOG[kind];
                    const cost = isSandbox ? 0 : getEffectiveCost(spec.cost, hud.tools.bucket);
                    const selected = hud.selectedTool === kind;
                    const canAfford = isSandbox || hud.coins >= cost;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onMouseEnter={() => setHoveredAsset(kind)}
                        onFocus={() => setHoveredAsset(kind)}
                        onClick={() => engineRef.current?.setTool(kind)}
                        title={spec.name}
                        aria-label={spec.name}
                        className={`sc-tile relative flex aspect-square flex-col items-center justify-center rounded-xl p-0.5 cursor-pointer ${
                          selected
                            ? 'sc-tile-selected'
                            : !canAfford
                              ? 'opacity-48'
                              : ''
                        }`}
                      >
                        {selected && (
                          <span
                            className="absolute -top-1 -left-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-[#1b82d1] text-white shadow-sm"
                            aria-hidden="true"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                        )}
                        {spec.drawable && !selected && (
                          <span
                            className="absolute top-1 right-1 z-10 h-1.5 w-1.5 rounded-full bg-[#1b82d1]/75"
                            title="Bisa diseret / kuas menyatu"
                          />
                        )}
                        <AssetThumb
                          kind={kind}
                          src={thumbMap[kind]}
                          selected={selected}
                          name={spec.name}
                        />
                        {!isSandbox && (
                          <span
                            className={`absolute bottom-0.5 right-1 rounded bg-[#fbf5e4]/90 px-0.5 text-[9px] font-bold leading-none tabular-nums ${
                              selected ? 'text-[#145b92]' : CREAM_SUBTLE
                            }`}
                          >
                            {cost}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Clean Inline Footer Row inside Popover (Grid/Bebas + Full Postcard Catalog + Shuffle) */}
                <div className={`mt-2.5 flex items-center justify-between gap-2 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        engineRef.current?.setPlacementMode(hud.placementMode === 'grid' ? 'free' : 'grid')
                      }
                      className={`rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                    >
                      {hud.placementMode === 'grid' ? 'Mode Grid' : 'Mode Bebas'}
                    </button>
                    {!isSandbox && repairAllCost > 0 && (
                      <button
                        type="button"
                        disabled={hud.coins < repairAllCost}
                        onClick={() => engineRef.current?.repairAll()}
                        className="flex items-center gap-1 rounded-lg bg-[#1b82d1] px-2 py-1 text-[10px] font-bold text-white disabled:opacity-45 cursor-pointer"
                      >
                        <Wrench className="h-2.5 w-2.5" />
                        {repairAllCost}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setCatalogTab(activeCategory);
                        openModal('catalog');
                      }}
                      className="flex items-center gap-1 rounded-lg bg-[#141311] px-2 py-1 text-[10px] font-bold text-[#faf5e6] hover:bg-[#2a2620] cursor-pointer"
                      title="Buka Kartu Pos Katalog Lengkap"
                    >
                      <BookOpen className="h-3 w-3" />
                      Katalog
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.autoRandomPlacement()}
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                    >
                      <Shuffle className="h-3 w-3" />
                      Acak
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Terrain Sculpt Popover (Matches Sandcastle's Shovel Popup!) */}
            {activePopover === 'terrain' && (
              <div
                className={`pointer-events-auto popover-rise w-full max-w-[304px] rounded-2xl border p-3 ${CREAM_SURFACE}`}
                onMouseLeave={() => setHoveredTerrain(null)}
              >
                <div className="mb-2.5 min-h-[40px] text-center">
                  <div className="font-display text-[15px] font-bold leading-tight text-[#1c1812]">
                    {popoverTerrainInfo ? popoverTerrainInfo.name : 'Alat Ubah Pasir'}
                  </div>
                  <div className={`mt-0.5 text-[11px] font-medium leading-snug ${CREAM_SUBTLE}`}>
                    {popoverTerrainInfo
                      ? popoverTerrainInfo.desc
                      : 'Gali kanal air atau tumpuk bukit pantai alami'}
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {TERRAIN_TOOLS.map((tool) => {
                    const selected = hud.selectedTool === tool.id;
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onMouseEnter={() => setHoveredTerrain(tool.id)}
                        onFocus={() => setHoveredTerrain(tool.id)}
                        onClick={() => engineRef.current?.setTool(tool.id)}
                        title={tool.name}
                        aria-label={tool.name}
                        className={`sc-tile relative flex aspect-square flex-col items-center justify-center rounded-xl p-1.5 cursor-pointer ${
                          selected ? 'sc-tile-selected' : ''
                        }`}
                      >
                        {selected && (
                          <span
                            className="absolute -top-1 -left-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-[#1b82d1] text-white shadow-sm"
                            aria-hidden="true"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                        )}
                        <tool.ArtIcon className="h-10 w-10" />
                      </button>
                    );
                  })}
                </div>

                <div className={`mt-3 flex flex-col gap-2.5 border-t pt-2.5 ${CREAM_DIVIDER}`}>
                  <label className="flex items-center gap-2.5 text-[11px] font-bold">
                    <span className={`w-20 shrink-0 ${CREAM_SUBTLE}`}>Radius Kuas</span>
                    <input
                      type="range"
                      min={0.8}
                      max={4.0}
                      step={0.2}
                      value={hud.brushRadius}
                      onChange={(e) => engineRef.current?.setBrushRadius(Number(e.target.value))}
                      className="sc-slider flex-1"
                    />
                    <span className="w-7 shrink-0 text-right tabular-nums text-[#1c1812]">{hud.brushRadius.toFixed(1)}</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-[11px] font-bold">
                    <span className={`w-20 shrink-0 ${CREAM_SUBTLE}`}>Kekuatan</span>
                    <input
                      type="range"
                      min={0.2}
                      max={1.5}
                      step={0.1}
                      value={hud.brushStrength}
                      onChange={(e) => engineRef.current?.setBrushStrength(Number(e.target.value))}
                      className="sc-slider flex-1"
                    />
                    <span className="w-7 shrink-0 text-right tabular-nums text-[#1c1812]">{hud.brushStrength.toFixed(1)}</span>
                  </label>
                </div>

                <div className={`mt-2.5 grid grid-cols-2 gap-1.5 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.resetTerrain()}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold cursor-pointer ${PILL_IDLE}`}
                  >
                    Reset Pasir
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.clearAllBuilds()}
                    className="rounded-lg bg-[#d94836] px-2 py-1.5 text-[11px] font-bold text-white hover:bg-[#be3c2c] cursor-pointer"
                  >
                    Kosongkan
                  </button>
                </div>
              </div>
            )}

            {/* Floating Voxel 3D Sculpting Popover (Real SDF arches, tunnels & 3D scoops!) */}
            {activePopover === 'voxel' && (
              <div className={`pointer-events-auto popover-rise w-full max-w-[calc(100vw-24px)] sm:max-w-[368px] rounded-2xl border p-3 ${CREAM_SURFACE}`}>
                <div className="mb-2.5 flex items-start justify-between gap-2">
                  <div className="min-h-[38px]">
                    <div className="font-display text-[15px] font-bold leading-tight text-[#1c1812]">
                      Pasir Voxel 3D
                    </div>
                    <div className={`mt-0.5 text-[11px] font-medium leading-snug ${CREAM_SUBTLE}`}>
                      {VOXEL_TOOLS.find((t) => t.id === hud.voxelTool)?.desc ??
                        'Menyatu mulus ke pantai · bisa dilubangi tembus'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      engineRef.current?.setVoxelSandTool('none');
                      setActivePopover(null);
                    }}
                    aria-label="Tutup Voxel 3D"
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border cursor-pointer ${PILL_IDLE}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-5 gap-1.5">
                  {VOXEL_TOOLS.map((tool) => {
                    const selected = hud.voxelTool === tool.id;
                    const isScoop = tool.id === 'scoop';
                    const isSprayer = tool.id === 'sprayer';
                    const isRake = tool.id === 'rake';
                    const activeTileClass = isScoop
                      ? 'border-2 border-[#d94836] bg-[#fbe3df]'
                      : isSprayer
                        ? 'border-2 border-[#0284c7] bg-[#e0f2fe]'
                        : isRake
                          ? 'border-2 border-[#d97706] bg-[#fef3c7]'
                          : 'sc-tile-selected';
                    const badgeClass = isScoop
                      ? 'bg-[#d94836]'
                      : isSprayer
                        ? 'bg-[#0284c7]'
                        : isRake
                          ? 'bg-[#d97706]'
                          : 'bg-[#1b82d1]';
                    const iconClass = selected
                      ? isScoop
                        ? 'text-[#b53221]'
                        : isSprayer
                          ? 'text-[#0369a1]'
                          : isRake
                            ? 'text-[#b45309]'
                            : 'text-[#5b4731]'
                      : 'text-[#5b4731]';
                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => engineRef.current?.setVoxelSandTool(selected ? 'none' : tool.id)}
                        title={tool.desc}
                        aria-label={tool.name}
                        className={`sc-tile relative flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 cursor-pointer ${
                          selected ? activeTileClass : ''
                        }`}
                      >
                        {selected && (
                          <span
                            className={`absolute -top-1 -left-1 z-20 flex h-4 w-4 items-center justify-center rounded-full text-white shadow-sm ${badgeClass}`}
                            aria-hidden="true"
                          >
                            <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                          </span>
                        )}
                        <tool.Icon className={`h-5 w-5 ${iconClass}`} />
                        <span className="text-[10px] font-extrabold leading-none text-[#2c251d]">
                          {tool.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Cozy sandbox physics controls: Erosion toggle + Water Viscosity + Bottle Notes */}
                <div className={`mt-2.5 space-y-2 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.setErosionEnabled(!(hud.erosionEnabled !== false))}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${
                        hud.erosionEnabled !== false
                          ? 'border-[#1b82d1]/40 bg-[#e6f3fc] text-[#115285]'
                          : 'border-[#2c251d]/20 bg-[#efe8d8] text-[#5b4731]'
                      }`}
                      title="Matikan untuk membangun santai tanpa kikisan otomatis"
                    >
                      <Shield className="h-3 w-3" />
                      <span>{hud.erosionEnabled !== false ? 'Erosi Alami: Aktif' : 'Erosi: Santai (Off)'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openModal('notes')}
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                      title="Buka jurnal catatan botol yang ditemukan di pantai"
                    >
                      <BookOpen className="h-3 w-3" />
                      <span>Botol {Math.min(hud.bottlesFound ?? 0, hud.totalBottleNotes ?? 16)}/{hud.totalBottleNotes ?? 16}</span>
                    </button>
                  </div>
                  <label className="flex items-center gap-2 text-[10px] font-bold text-[#3f3428]">
                    <span className="shrink-0">Viskositas Air</span>
                    <input
                      type="range"
                      min={0.15}
                      max={1.0}
                      step={0.05}
                      value={hud.waterViscosity ?? 0.35}
                      onChange={(e) => engineRef.current?.setWaterViscosity(Number(e.target.value))}
                      className="h-1.5 flex-1 accent-[#1b82d1] cursor-pointer"
                    />
                    <span className="w-7 text-right tabular-nums text-[#5b4731]">
                      {(hud.waterViscosity ?? 0.35).toFixed(2)}
                    </span>
                  </label>
                </div>

                <div className={`mt-2 grid grid-cols-2 gap-1.5 border-t pt-2 ${CREAM_DIVIDER}`}>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.stampVoxelSampleCastle()}
                    className="flex items-center justify-center gap-1.5 rounded-lg bg-[#1b82d1] px-2 py-1.5 text-[11px] font-bold text-white hover:bg-[#156eb3] cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Contoh Istana
                  </button>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.clearVoxelSand()}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] font-bold cursor-pointer ${PILL_IDLE}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Ratakan
                  </button>
                </div>
              </div>
            )}

            {/* Floating Adjust Draft Wall Toolbar (Draw Line -> Ghost 3D Preview -> Adjust -> Commit) */}
            {hud.draftWall?.phase === 'adjusting' && (
              <div
                aria-label="Atur Tembok Pasir"
                className={`pointer-events-auto popover-rise w-full max-w-[calc(100vw-24px)] sm:max-w-[392px] rounded-2xl border p-3 ${CREAM_SURFACE}`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-[14px] font-bold leading-tight text-[#1c1812]">
                      Atur Tembok Pasir
                    </div>
                    <div className={`text-[10px] font-medium ${CREAM_SUBTLE}`}>
                      Pratinjau 3D · klik Pasang untuk mencetak mulus ke pasir
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => engineRef.current?.cancelDraftWall()}
                      aria-label="Batal Tembok"
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${PILL_IDLE}`}
                    >
                      <X className="h-3.5 w-3.5" />
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.commitDraftWall()}
                      className="flex items-center gap-1 rounded-lg bg-[#1b82d1] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm hover:bg-[#156eb3] cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      Pasang
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2 text-[11px] font-bold text-[#2c251d]">
                    <span className={`w-12 ${CREAM_SUBTLE}`}>Lebar</span>
                    <input
                      type="range"
                      min={0.25}
                      max={0.75}
                      step={0.02}
                      value={hud.draftWall.width}
                      onChange={(e) => engineRef.current?.setDraftWallWidth(Number(e.target.value))}
                      className="sc-slider sc-slider-compact flex-1"
                    />
                    <span className="w-10 text-right text-[10px] tabular-nums">{hud.draftWall.width.toFixed(2)}</span>
                  </label>
                  <label className="flex items-center gap-2 text-[11px] font-bold text-[#2c251d]">
                    <span className={`w-12 ${CREAM_SUBTLE}`}>Tinggi</span>
                    <input
                      type="range"
                      min={0.35}
                      max={1.6}
                      step={0.05}
                      value={hud.draftWall.height}
                      onChange={(e) => engineRef.current?.setDraftWallHeight(Number(e.target.value))}
                      className="sc-slider sc-slider-compact flex-1"
                    />
                    <span className="w-10 text-right text-[10px] tabular-nums">{hud.draftWall.height.toFixed(2)}</span>
                  </label>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <span className={`w-12 text-[11px] font-bold ${CREAM_SUBTLE}`}>Gaya</span>
                    <div className="grid flex-1 grid-cols-3 gap-1">
                      {(
                        [
                          { id: 'straight', label: 'Lurus' },
                          { id: 'curve', label: 'Lengkung' },
                          { id: 'crenellation', label: 'Gerigi' },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => engineRef.current?.setDraftWallStyle(st.id)}
                          className={`cursor-pointer rounded-lg border px-2 py-1 text-[10px] font-bold ${
                            hud.draftWall?.style === st.id ? PILL_ACTIVE : PILL_IDLE
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Single Clean Parchment Illustrated Dock Bar (Exact Sandcastle Silhouette!) */}
            <nav
              aria-label="Menu Utama Diorama"
              className={`pointer-events-auto flex items-center gap-1 rounded-2xl border p-1.5 ${CREAM_SURFACE}`}
            >
              {/* Terrain / Shovel */}
              <button
                type="button"
                onClick={() => togglePopover('terrain')}
                title="Alat Pasir & Medan"
                aria-label="Medan"
                className={`sc-dock-tile flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer ${
                  activePopover === 'terrain' || isTerrainTool(hud.selectedTool)
                    ? 'bg-[#dbeefa] border-2 border-[#1b82d1] shadow-[0_2px_0_rgba(27,130,209,0.25)]'
                    : 'border-2 border-transparent hover:bg-[#fffdf6]'
                }`}
              >
                <IconDockTerrain className="h-9 w-9" />
              </button>

              {/* Voxel 3D Sand Volume (SDF + Surface Nets) */}
              <button
                type="button"
                onClick={() => togglePopover('voxel')}
                title="Pasir Voxel 3D (Arch, Terowongan & Sekop 3D)"
                aria-label="Voxel 3D"
                className={`sc-dock-tile flex h-12 w-12 flex-col items-center justify-center gap-0.5 rounded-xl cursor-pointer ${
                  activePopover === 'voxel' || (hud.voxelTool && hud.voxelTool !== 'none')
                    ? 'bg-[#dbeefa] border-2 border-[#1b82d1] shadow-[0_2px_0_rgba(27,130,209,0.25)]'
                    : 'border-2 border-transparent hover:bg-[#fffdf6]'
                }`}
              >
                <Box className="h-5 w-5 text-[#6b4f2f]" />
                <span className="text-[9px] font-extrabold leading-none tracking-tight text-[#3d2f20]">
                  Voxel 3D
                </span>
              </button>

              {/* Move / Pick Up / Drop Tool */}
              <button
                type="button"
                onClick={() => {
                  setActivePopover(null);
                  engineRef.current?.setTool('move');
                }}
                title="Angkat & Pindah Objek (X/Y/Z)"
                aria-label="Angkat dan Pindah"
                className={`sc-dock-tile flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer ${
                  hud.selectedTool === 'move'
                    ? 'bg-[#dbeefa] border-2 border-[#1b82d1] shadow-[0_2px_0_rgba(27,130,209,0.25)]'
                    : 'border-2 border-transparent hover:bg-[#fffdf6]'
                }`}
              >
                <IconDockMove className="h-9 w-9" />
              </button>

              <span className={`mx-0.5 h-7 w-px border-l ${CREAM_DIVIDER}`} />

              {/* 6 Illustrated Category Icons */}
              {CATALOG_TABS.map(({ id, label, ArtIcon }) => {
                const isOpen = activePopover === id;
                const holdsSelected =
                  !(hud.voxelTool && hud.voxelTool !== 'none') &&
                  isBuildableKind(hud.selectedTool) &&
                  BUILD_CATALOG[hud.selectedTool].category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => togglePopover(id)}
                    title={label}
                    aria-label={label}
                    className={`sc-dock-tile relative flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer ${
                      isOpen
                        ? 'bg-[#dbeefa] border-2 border-[#1b82d1] shadow-[0_2px_0_rgba(27,130,209,0.25)]'
                        : holdsSelected
                          ? 'bg-[#e7f2fa] border-2 border-[#1b82d1]/55 hover:bg-[#dbeefa]'
                          : 'border-2 border-transparent hover:bg-[#fffdf6]'
                    }`}
                  >
                    <ArtIcon className="h-9 w-9" />
                  </button>
                );
              })}

              <span className={`mx-0.5 h-7 w-px border-l ${CREAM_DIVIDER}`} />

              {!isSandbox && (
                <button
                  type="button"
                  onClick={() => {
                    setActivePopover(null);
                    engineRef.current?.setTool('repair');
                  }}
                  title="Perbaiki Bangunan"
                  aria-label="Perbaiki"
                  className={`sc-dock-tile flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer ${
                    hud.selectedTool === 'repair'
                      ? 'bg-[#e2f5e6] border-2 border-[#3c9d55] shadow-[0_2px_0_rgba(60,157,85,0.25)]'
                      : 'border-2 border-transparent hover:bg-[#fffdf6]'
                  }`}
                >
                  <IconDockRepair className="h-9 w-9" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setActivePopover(null);
                  engineRef.current?.setTool('remove');
                }}
                title="Hapus Aset"
                aria-label="Hapus"
                className={`sc-dock-tile flex h-12 w-12 items-center justify-center rounded-xl cursor-pointer ${
                  hud.selectedTool === 'remove'
                    ? 'bg-[#fbe3df] border-2 border-[#d94836] shadow-[0_2px_0_rgba(217,72,54,0.25)]'
                    : 'border-2 border-transparent hover:bg-[#fffdf6]'
                }`}
              >
                <IconDockErase className="h-9 w-9" />
              </button>
            </nav>
          </div>
        </>
      )}

      {/* ==================== AIRMAIL POSTCARD MODALS ==================== */}
      {activeModal !== null && activeModal !== 'chibi' && hud.phase !== 'idle' && hud.phase !== 'gameover' && (
        <div
          className="absolute inset-0 z-40 flex items-center justify-center bg-black/32 p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className={`postcard-frame popover-rise relative w-full rounded-2xl ${
              activeModal === 'catalog' ? 'max-w-3xl' : 'max-w-xl'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Floating Ink-Black Close Button (Matches Sandcastle Postcard!) */}
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Tutup"
              className="absolute -top-3.5 -right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#fbf5e4] bg-[#141311] text-[#faf5e6] shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <X className="h-4.5 w-4.5" strokeWidth={2.5} />
            </button>

            <div className="max-h-[82vh] overflow-y-auto rounded-xl bg-[#fbf5e4] p-5 text-[#1c1812] dock-scroll">
              {/* Modal: Airmail Postcard Full Catalog Browser (Modeled on Sandcastle Plants Selection!) */}
              {activeModal === 'catalog' && (
                <div className="flex flex-col gap-3.5">
                  <div className="text-center">
                    <h2 className="font-display text-xl font-bold tracking-wide uppercase">
                      Katalog Aset Pantai
                    </h2>
                    <p className={`text-xs font-medium ${CREAM_SUBTLE}`}>
                      {CATALOG_TABS.find((t) => t.id === catalogTab)?.desc}
                    </p>
                  </div>

                  {/* Illustrated Postage-Stamp Category Tabs */}
                  <div className="grid grid-cols-3 gap-2 p-1 sm:grid-cols-6">
                    {CATALOG_TABS.map((tab) => {
                      const active = catalogTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setCatalogTab(tab.id)}
                          style={{ backgroundColor: tab.stampBg, color: tab.stampInk }}
                          className={`stamp-banner flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 transition-transform cursor-pointer ${
                            active
                              ? 'ring-2 ring-[#1b82d1] ring-offset-2 ring-offset-[#fbf5e4] scale-[1.03]'
                              : 'opacity-80 hover:opacity-100 hover:-translate-y-0.5'
                          }`}
                        >
                          <tab.ArtIcon className="h-8 w-8" />
                          <span className="font-display text-[11px] font-bold uppercase tracking-wide leading-none">
                            {tab.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Illustrated Item Cards Grid */}
                  <div className="grid max-h-[46vh] grid-cols-1 gap-2 overflow-y-auto p-1 pr-1.5 sm:grid-cols-2 md:grid-cols-3 dock-scroll">
                    {ITEMS_BY_CATEGORY[catalogTab].map((kind) => {
                      const spec = BUILD_CATALOG[kind];
                      const cost = isSandbox ? 0 : getEffectiveCost(spec.cost, hud.tools.bucket);
                      const selected = hud.selectedTool === kind;
                      return (
                        <button
                          key={kind}
                          type="button"
                          onClick={() => engineRef.current?.setTool(kind)}
                          className={`sc-tile relative flex items-center gap-2.5 rounded-xl p-2 text-left cursor-pointer ${
                            selected ? 'sc-tile-selected' : ''
                          }`}
                        >
                          {selected && (
                            <span
                              className="absolute top-1 left-1 z-10 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#1b82d1] text-white shadow-sm"
                              aria-hidden="true"
                            >
                              <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                            </span>
                          )}
                          <div className="h-12 w-12 shrink-0">
                            <AssetThumb
                              kind={kind}
                              src={thumbMap[kind]}
                              selected={selected}
                              name={spec.name}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-display truncate text-xs font-bold text-[#1c1812] uppercase tracking-tight">
                              {spec.name}
                            </div>
                            <p className={`mt-0.5 line-clamp-2 text-[10px] leading-snug ${CREAM_SUBTLE}`}>
                              {spec.shortDesc}
                            </p>
                            <div className={`mt-0.5 text-[9px] font-bold ${selected ? 'text-[#145b92]' : CREAM_SUBTLE}`}>
                              {getPlacementSurfaceLabel(kind)}
                              {!isSandbox ? ` · ${cost} ★` : ''}
                              {spec.drawable ? ' · Kuas' : ''}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Signature Bottom Action Row (Ink-Black + Sky-Blue OK) */}
                  <div className={`grid grid-cols-2 gap-2.5 border-t pt-3 ${CREAM_DIVIDER}`}>
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="font-display rounded-xl bg-[#141311] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#faf5e6] hover:bg-[#2a2620] cursor-pointer"
                    >
                      Tutup
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModal(null);
                        setActivePopover(catalogTab);
                      }}
                      className="font-display rounded-xl bg-[#1b82d1] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_2px_0_rgba(16,80,132,0.3)] hover:bg-[#1772b8] cursor-pointer"
                    >
                      OK
                    </button>
                  </div>
                </div>
              )}

              {/* Modal: Diorama & Bentuk Lahan */}
              {activeModal === 'diorama' && (
                <div className="flex flex-col gap-4">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Kotak Diorama &amp; Lahan
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      Atur ukuran kotak pantai, kontur dasar, kerindangan alam, dan warna pasir
                    </p>
                  </div>

                  {/* Ukuran Kotak */}
                  <div>
                    <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Ukuran Kotak
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {SIZES.map((sz) => {
                        const p = DIORAMA_PRESETS[sz];
                        const active = hud.dioramaSize === sz;
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              if (sz === 'custom') {
                                engineRef.current?.setCustomDioramaSize(draftCols, draftRows);
                              } else {
                                engineRef.current?.setDioramaSize(sz);
                              }
                            }}
                            className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left cursor-pointer ${
                              active ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            <span className="text-xs font-bold">{p.label}</span>
                            <span className={`text-[10px] tabular-nums ${active ? 'text-white/85' : CREAM_SUBTLE}`}>
                              {sz === 'custom' ? `${hud.customCols}×${hud.customRows} petak` : p.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {hud.dioramaSize === 'custom' && (
                      <div className={`mt-2.5 flex flex-wrap items-center gap-3 rounded-xl border p-2.5 ${CREAM_DIVIDER} bg-[#2c251d]/[0.03]`}>
                        <label className="flex items-center gap-2 text-xs font-bold">
                          <span className={CREAM_SUBTLE}>Lebar</span>
                          <input
                            type="range"
                            min={MIN_CUSTOM_COLS}
                            max={MAX_CUSTOM_COLS}
                            value={draftCols}
                            onChange={(e) => setDraftCols(Number(e.target.value))}
                            className="sc-slider sc-slider-compact w-24"
                          />
                          <span className="w-6 text-right tabular-nums">{draftCols}</span>
                        </label>
                        <label className="flex items-center gap-2 text-xs font-bold">
                          <span className={CREAM_SUBTLE}>Panjang</span>
                          <input
                            type="range"
                            min={MIN_CUSTOM_ROWS}
                            max={MAX_CUSTOM_ROWS}
                            value={draftRows}
                            onChange={(e) => setDraftRows(Number(e.target.value))}
                            className="sc-slider sc-slider-compact w-24"
                          />
                          <span className="w-6 text-right tabular-nums">{draftRows}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => engineRef.current?.setCustomDioramaSize(draftCols, draftRows)}
                          className="font-display ml-auto rounded-lg bg-[#1b82d1] px-3 py-1 text-xs font-bold text-white hover:bg-[#1772b8] cursor-pointer"
                        >
                          Terapkan
                        </button>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center gap-3 rounded-xl bg-[#1c1812]/[0.05] px-3 py-2 text-xs font-bold">
                      <span className="whitespace-nowrap">Luas Laut</span>
                      <input
                        type="range"
                        min={MIN_OCEAN_SCALE}
                        max={MAX_OCEAN_SCALE}
                        step={0.15}
                        value={hud.oceanScale}
                        onChange={(e) => engineRef.current?.setOceanScale(Number(e.target.value))}
                        className="sc-slider flex-1"
                      />
                      <span className="w-11 text-right tabular-nums">{Math.round(hud.oceanScale * 100)}%</span>
                    </div>
                  </div>

                  {/* Bentuk Lahan */}
                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Bentuk Lahan Awal
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {LANDSCAPES.map((lp) => {
                        const preset = LANDSCAPE_PRESETS[lp];
                        const active = hud.landscape === lp;
                        return (
                          <button
                            key={lp}
                            type="button"
                            onClick={() => engineRef.current?.setLandscapePreset(lp)}
                            className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left cursor-pointer ${
                              active ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            <span className="text-xs font-bold">{preset.label}</span>
                            <span className={`text-[10px] leading-tight ${active ? 'text-white/85' : CREAM_SUBTLE}`}>
                              {preset.desc}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Kerindangan & Palet Pasir */}
                  <div className={`flex flex-col gap-3 border-t pt-3 sm:flex-row sm:items-center sm:justify-between ${CREAM_DIVIDER}`}>
                    <div>
                      <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Kerindangan Alam
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['tidy', 'lush'] as Lushness[]).map((l) => (
                          <button
                            key={l}
                            type="button"
                            onClick={() => engineRef.current?.setLushness(l)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              hud.lushness === l ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {l === 'tidy' ? 'Rapi' : 'Rindang'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.autoRandomPlacement()}
                        className="font-display flex items-center gap-1.5 rounded-lg bg-[#1b82d1] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1772b8] cursor-pointer"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        Acak Aset
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.resetTerrain()}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${PILL_IDLE}`}
                      >
                        Reset Pasir
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.clearAllBuilds()}
                        className="flex items-center gap-1 rounded-lg bg-[#d94836] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#be3c2c] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Kosongkan
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal: Suasana, Musim, Waktu & Matahari */}
              {activeModal === 'mood' && (
                <div className="flex flex-col gap-3.5">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Suasana &amp; Cahaya Pantai
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      Sesuaikan musim, jam matahari, kondisi laut, dan skenario alam
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Musim
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {SEASONS.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => engineRef.current?.setSeason(s)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              hud.season === s ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {SEASON_LABELS[s]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                        <span className={`text-[11px] font-bold uppercase tracking-wide whitespace-nowrap ${CREAM_SUBTLE}`}>
                          Waktu Hari · H{hud.dayCount} {hud.clockText}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => engineRef.current?.setAutoSeason(!hud.autoSeason)}
                            className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                              hud.autoSeason ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {hud.autoSeason ? 'Musim Auto' : 'Musim Manual'}
                          </button>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.setAutoTimeCycle(!hud.autoTimeCycle)}
                            className={`flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap cursor-pointer ${
                              hud.autoTimeCycle ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            <Clock className="h-3 w-3 shrink-0" />
                            {hud.autoTimeCycle ? 'Otomatis ON' : 'Otomatis'}
                          </button>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {TIMES.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => engineRef.current?.setTimeOfDay(t)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              hud.timeOfDay === t ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {TIME_LABELS[t]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2 ${CREAM_DIVIDER}`}>
                    <div>
                      <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Kondisi Laut {hud.seaStateMode === 'auto' ? `· ${SEA_STATE_LABELS[hud.activeSeaState]}` : ''}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {SEA_STATES.map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => engineRef.current?.setSeaStateMode(mode)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                              hud.seaStateMode === mode ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {SEA_STATE_LABELS[mode]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Kekuatan Ombak {hud.wavePowerMode === 'auto' ? `· ${WAVE_POWER_LABELS[hud.activeWavePower]}` : ''}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {WAVE_POWERS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => engineRef.current?.setWavePowerMode(p)}
                            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                              hud.wavePowerMode === p ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {WAVE_POWER_LABELS[p]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Cuaca &amp; Atmosfer · Angin {Math.round(hud.windStrength * 100)}% · Lembap {Math.round(hud.humidity * 100)}%
                      </span>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setAutoWeather(!hud.autoWeather)}
                        className={`flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                          hud.autoWeather ? PILL_ACTIVE : PILL_IDLE
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {hud.autoWeather ? 'Auto ON' : 'Auto'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {WEATHER_ORDER.map((wm) => (
                        <button
                          key={wm}
                          type="button"
                          onClick={() => engineRef.current?.setWeatherMode(wm)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                            hud.weatherMode === wm ? PILL_ACTIVE : PILL_IDLE
                          }`}
                        >
                          {WEATHER_LABELS[wm]}
                        </button>
                      ))}
                    </div>

                    <div className={`mt-3 border-t pt-2.5 ${CREAM_DIVIDER}`}>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                          <Bell className="h-3 w-3" />
                          Pengingat Waktu &amp; Cuaca
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => engineRef.current?.addWeatherReminder(Math.floor(hud.clockMinutes / 60), hud.clockMinutes % 60, hud.weatherMode)}
                            className={`flex items-center gap-0.5 rounded-md border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${PILL_IDLE}`}
                          >
                            <Plus className="h-3 w-3" />
                            Tambah
                          </button>
                          <button
                            type="button"
                            onClick={() => engineRef.current?.setRemindersEnabled(!hud.remindersEnabled)}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold cursor-pointer ${
                              hud.remindersEnabled ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {hud.remindersEnabled ? 'Aktif' : 'Mati'}
                          </button>
                        </div>
                      </div>
                      <div className="space-y-1 max-h-48 overflow-y-auto pr-0.5">
                        {hud.weatherReminders.map((rem) => (
                          <div key={rem.id} className="flex items-center gap-1.5 rounded-lg border border-[#2c251d]/10 bg-white/60 px-2 py-1 text-[11px]">
                            <button
                              type="button"
                              onClick={() => engineRef.current?.toggleWeatherReminder(rem.id)}
                              title={rem.enabled ? 'Nonaktifkan pengingat' : 'Aktifkan pengingat'}
                              aria-label={`${rem.enabled ? 'Nonaktifkan' : 'Aktifkan'} ${rem.label}`}
                              className={`h-4 w-4 shrink-0 rounded border flex items-center justify-center text-[9px] font-bold cursor-pointer ${
                                rem.enabled ? 'border-[#1465a4] bg-[#1b82d1] text-white' : 'border-black/20 bg-black/5 text-transparent'
                              }`}
                            >
                              ✓
                            </button>
                            <input
                              type="time"
                              aria-label={`Jam ${rem.label}`}
                              value={`${String(rem.hour).padStart(2, '0')}:${String(rem.minute).padStart(2, '0')}`}
                              onChange={(e) => {
                                const parts = e.target.value.split(':');
                                if (parts.length !== 2) return;
                                const h = Number(parts[0]);
                                const m = Number(parts[1]);
                                if (Number.isFinite(h) && Number.isFinite(m)) {
                                  engineRef.current?.updateWeatherReminder(rem.id, { hour: h, minute: m });
                                }
                              }}
                              className="rounded border border-[#2c251d]/15 bg-white px-1 py-0.5 text-[10px] font-bold tabular-nums text-[#2c251d]"
                            />
                            <span className={`flex-1 truncate font-medium ${rem.enabled ? 'text-[#2c251d]' : 'text-[#8c7e6e] line-through'}`}>{rem.label}</span>
                            <select
                              value={rem.weather}
                              aria-label={`Cuaca ${rem.label}`}
                              onChange={(e) => engineRef.current?.updateWeatherReminder(rem.id, { weather: e.target.value as typeof rem.weather })}
                              className="rounded border border-[#2c251d]/15 bg-white px-1 py-0.5 text-[10px] font-semibold text-[#2c251d]"
                            >
                              {WEATHER_ORDER.map((wm) => (
                                <option key={wm} value={wm}>{WEATHER_LABELS[wm]}</option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => engineRef.current?.removeWeatherReminder(rem.id)}
                              aria-label={`Hapus ${rem.label}`}
                              className="rounded p-0.5 text-[#6b5d4e] hover:bg-black/10 cursor-pointer"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className={`mb-1.5 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Skenario Alam
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SCENARIOS.map((sc) => {
                        const active = hud.scenario === sc;
                        const isDisaster = sc === 'tsunami' || sc === 'earthquake';
                        return (
                          <button
                            key={sc}
                            type="button"
                            onClick={() => engineRef.current?.setScenario(sc)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              active
                                ? isDisaster
                                  ? 'bg-amber-600 text-white border-amber-700'
                                  : PILL_ACTIVE
                                : PILL_IDLE
                            }`}
                          >
                            {SCENARIO_LABELS[sc]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className={`text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Posisi Matahari
                      </span>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.resetSunAuto()}
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                          !hud.sunCustom ? PILL_ACTIVE : PILL_IDLE
                        }`}
                      >
                        Auto
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex flex-1 min-w-[160px] items-center gap-2 text-xs font-bold">
                        <span className={CREAM_SUBTLE}>Arah</span>
                        <input
                          type="range"
                          min={-180}
                          max={180}
                          step={2}
                          value={Math.round(hud.sunAzimuth)}
                          onChange={(e) =>
                            engineRef.current?.setSunPosition(Number(e.target.value), hud.sunElevation)
                          }
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <span className="w-9 text-right tabular-nums">{Math.round(hud.sunAzimuth)}°</span>
                      </label>
                      <label className="flex flex-1 min-w-[160px] items-center gap-2 text-xs font-bold">
                        <span className={CREAM_SUBTLE}>Tinggi</span>
                        <input
                          type="range"
                          min={8}
                          max={82}
                          step={1}
                          value={Math.round(hud.sunElevation)}
                          onChange={(e) =>
                            engineRef.current?.setSunPosition(hud.sunAzimuth, Number(e.target.value))
                          }
                          className="sc-slider sc-slider-compact flex-1"
                        />
                        <span className="w-8 text-right tabular-nums">{Math.round(hud.sunElevation)}°</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal: Simpan & Muat Diorama */}
              {activeModal === 'save' && (
                <div className="flex flex-col gap-3.5">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Kartu Pos Tersimpan
                    </h2>
                    <p className={`text-xs tabular-nums ${CREAM_SUBTLE}`}>
                      Auto-simpan terakhir: {formatSavedTime(hud.autoSavedAt)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    {[0, 1, 2].map((idx) => {
                      const slot = slots[idx];
                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 bg-[#f2ead9]/75 ${CREAM_DIVIDER}`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold">Slot {idx + 1}</div>
                            <div className={`truncate text-[11px] tabular-nums ${CREAM_SUBTLE}`}>
                              {slot
                                ? `${
                                    slot.dioramaSize === 'custom'
                                      ? `Kustom ${slot.customCols ?? 12}×${slot.customRows ?? 8}`
                                      : DIORAMA_PRESETS[slot.dioramaSize].label
                                  } · ${slot.cells.length} blok${
                                    slot.freeProps?.length ? ` · ${slot.freeProps.length} hias` : ''
                                  }${slot.terrainOffset?.length ? ' · pasir' : ''}`
                                : 'Slot masih kosong'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                engineRef.current?.saveToSlot(idx);
                                refreshSlots();
                              }}
                              className="font-display rounded-lg bg-[#1b82d1] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1772b8] cursor-pointer"
                            >
                              Simpan
                            </button>
                            {slot && (
                              <button
                                type="button"
                                onClick={() => {
                                  engineRef.current?.loadFromSlot(idx);
                                  setActiveModal(null);
                                }}
                                className="font-display rounded-lg bg-[#141311] px-3 py-1.5 text-xs font-bold text-[#faf5e6] hover:bg-[#2a2620] cursor-pointer"
                              >
                                Muat
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className={`flex items-center justify-between border-t pt-3 ${CREAM_DIVIDER}`}>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.resetCamera()}
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${PILL_IDLE}`}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Kamera
                    </button>

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-500/20 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Reset Diorama
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            engineRef.current?.resetIsland();
                            setConfirmReset(false);
                            setActiveModal(null);
                          }}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 cursor-pointer"
                        >
                          Yakin Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${PILL_IDLE}`}
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Modal: Alat Upgrade (Mode Bertahan) */}
              {activeModal === 'tools' && !isSandbox && (
                <div className="flex flex-col gap-3.5">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Peningkatan Perkakas
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      Gunakan koin bintang untuk memperkuat pertahanan pantai
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {TOOL_UPGRADES.map((spec) => {
                      const lv = hud.tools[spec.key];
                      const maxed = lv >= spec.maxLevel;
                      const cost = getToolUpgradeCost(spec, lv);
                      const canAfford = hud.coins >= cost && !maxed;
                      return (
                        <div
                          key={spec.key}
                          className={`flex flex-col justify-between rounded-xl border bg-[#f2ead9]/75 p-3 ${CREAM_DIVIDER}`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold">{spec.name}</span>
                              <span className={`text-[11px] font-bold tabular-nums ${CREAM_SUBTLE}`}>
                                Lv.{lv}
                              </span>
                            </div>
                            <p className={`mt-0.5 text-[11px] ${CREAM_SUBTLE}`}>
                              {spec.valueLabel(lv)}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => engineRef.current?.upgradeTool(spec.key)}
                            className={`font-display mt-2.5 w-full rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                              maxed
                                ? 'bg-[#3c9d55]/15 text-[#226434]'
                                : canAfford
                                  ? 'bg-[#1b82d1] text-white hover:bg-[#1772b8]'
                                  : 'bg-[#1c1812]/10 text-[#6a5e4d]'
                            }`}
                          >
                            {maxed ? 'Maksimal' : `Tingkatkan · ${cost}`}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Modal: Pengaturan (Palet Pasir & Audio) */}
              {activeModal === 'settings' && (
                <div className="flex flex-col gap-4">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Pengaturan Diorama
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      Pilih karakter warna pasir, warna air, dan atur kenyamanan suara ombak
                    </p>
                  </div>

                  <div>
                    <div className={`mb-2 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Palet Pasir Alami
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {SAND_IDS.map((pid) => {
                        const sp = SAND_PALETTES[pid];
                        const active = hud.sandPalette === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => engineRef.current?.setSandPalette(pid)}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                              active ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-[#2c251d]/25 shrink-0 shadow-inner"
                              style={{ backgroundColor: sp.swatchHex }}
                              aria-hidden="true"
                            />
                            {sp.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Warna &amp; Kejernihan Air
                      </span>
                      <span className={`text-[11px] font-bold tabular-nums uppercase ${CREAM_SUBTLE}`}>
                        {hud.customWaterColor ? hud.customWaterColor : 'Otomatis'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setCustomWaterColor(null)}
                        className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                          hud.customWaterColor === null ? PILL_ACTIVE : PILL_IDLE
                        }`}
                      >
                        Otomatis
                      </button>

                      {WATER_COLOR_PRESETS.map((preset) => {
                        const active =
                          hud.customWaterColor !== null &&
                          hud.customWaterColor.toLowerCase() === preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => engineRef.current?.setCustomWaterColor(preset.hex)}
                            className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold cursor-pointer whitespace-nowrap ${
                              active ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-[#2c251d]/25 shrink-0 shadow-inner"
                              style={{ backgroundColor: preset.hex }}
                              aria-hidden="true"
                            />
                            {preset.label}
                          </button>
                        );
                      })}

                      <label
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold cursor-pointer whitespace-nowrap ${
                          hud.customWaterColor !== null &&
                          !WATER_COLOR_PRESETS.some(
                            (p) => p.hex.toLowerCase() === hud.customWaterColor?.toLowerCase(),
                          )
                            ? PILL_ACTIVE
                            : PILL_IDLE
                        }`}
                      >
                        <input
                          type="color"
                          value={hud.customWaterColor ?? '#38bac0'}
                          onChange={(e) => engineRef.current?.setCustomWaterColor(e.target.value)}
                          className="h-5 w-6 cursor-pointer rounded border border-[#2c251d]/20 bg-transparent p-0"
                          aria-label="Pilih warna air bebas"
                        />
                        Bebas
                      </label>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className={`mb-1 flex items-center justify-between text-[11px] font-semibold ${CREAM_SUBTLE}`}>
                          <span>Kejernihan Air</span>
                          <span className="font-bold tabular-nums">{Math.round(hud.waterClarity * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(hud.waterClarity * 100)}
                          onChange={(e) => engineRef.current?.setWaterClarity(Number(e.target.value) / 100)}
                          className="sc-slider w-full"
                        />
                      </div>
                      <div>
                        <div className={`mb-1 flex items-center justify-between text-[11px] font-semibold ${CREAM_SUBTLE}`}>
                          <span>Kontras Kedalaman</span>
                          <span className="font-bold tabular-nums">{Math.round(hud.waterDepthContrast * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={Math.round(hud.waterDepthContrast * 100)}
                          onChange={(e) => engineRef.current?.setWaterDepthContrast(Number(e.target.value) / 100)}
                          className="sc-slider w-full"
                        />
                      </div>
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className={`mb-2 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Kualitas Grafis &amp; Performa
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {GRAPHICS_PRESETS.map((preset) => {
                        const active = hud.graphics.preset === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => engineRef.current?.setGraphicsPreset(preset)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                              active ? PILL_ACTIVE : PILL_IDLE
                            }`}
                          >
                            {GRAPHICS_PRESET_LABELS[preset]}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <div className={`mb-1.5 text-[11px] font-semibold ${CREAM_SUBTLE}`}>
                          Kualitas Bayangan
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {SHADOW_QUALITIES.map((sq) => {
                            const active = hud.graphics.shadowQuality === sq;
                            return (
                              <button
                                key={sq}
                                type="button"
                                onClick={() => engineRef.current?.setGraphicsSettings({ shadowQuality: sq })}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                  active ? PILL_ACTIVE : PILL_IDLE
                                }`}
                              >
                                {SHADOW_QUALITY_LABELS[sq]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <div className={`mb-1.5 text-[11px] font-semibold ${CREAM_SUBTLE}`}>
                          Kepadatan Partikel
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PARTICLE_DENSITIES.map((pd) => {
                            const active = hud.graphics.particleDensity === pd;
                            return (
                              <button
                                key={pd}
                                type="button"
                                onClick={() => engineRef.current?.setGraphicsSettings({ particleDensity: pd })}
                                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                  active ? PILL_ACTIVE : PILL_IDLE
                                }`}
                              >
                                {PARTICLE_DENSITY_LABELS[pd]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <label className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#cbb891]/60 bg-[#f2ead4]/75 px-3 py-2 text-xs cursor-pointer">
                      <span className="font-bold text-[#1c1812]">
                        Penyesuaian FPS Otomatis
                      </span>
                      <input
                        type="checkbox"
                        checked={hud.graphics.adaptiveFps}
                        onChange={(e) => engineRef.current?.setGraphicsSettings({ adaptiveFps: e.target.checked })}
                        className="h-4 w-4 cursor-pointer accent-[#1b82d1]"
                      />
                    </label>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <div className={`text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                        Kamera Tilt-Shift &amp; Miniatur
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          engineRef.current?.setGraphicsSettings({
                            tiltShiftEnabled: true,
                            tiltShiftStrength: 1.15,
                            tiltShiftBand: 0.13,
                            tiltShiftFocusY: 0.48,
                          })
                        }
                        className="text-[11px] font-bold text-[#1b82d1] hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>

                    <label className="mb-3 flex items-center justify-between gap-3 rounded-xl border border-[#cbb891]/60 bg-[#f2ead4]/75 px-3 py-2 text-xs cursor-pointer">
                      <span className="font-bold text-[#1c1812]">
                        Aktifkan Lensa Miniatur (Tilt-Shift)
                      </span>
                      <input
                        type="checkbox"
                        checked={hud.graphics.tiltShiftEnabled}
                        onChange={(e) =>
                          engineRef.current?.setGraphicsSettings({ tiltShiftEnabled: e.target.checked })
                        }
                        className="h-4 w-4 cursor-pointer accent-[#1b82d1]"
                      />
                    </label>

                    <div
                      className={`grid grid-cols-1 gap-2.5 transition-opacity ${
                        hud.graphics.tiltShiftEnabled ? 'opacity-100' : 'opacity-45 pointer-events-none'
                      }`}
                    >
                      <label className="flex flex-col gap-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1c1812]">Kekuatan Bokeh</span>
                          <span className={`tabular-nums font-bold ${CREAM_SUBTLE}`}>
                            {Math.round(hud.graphics.tiltShiftStrength * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={20}
                          max={200}
                          step={5}
                          value={Math.round(hud.graphics.tiltShiftStrength * 100)}
                          onChange={(e) =>
                            engineRef.current?.setGraphicsSettings({
                              tiltShiftStrength: Number(e.target.value) / 100,
                            })
                          }
                          className="sc-slider w-full"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1c1812]">Lebar Area Fokus</span>
                          <span className={`tabular-nums font-bold ${CREAM_SUBTLE}`}>
                            {Math.round(hud.graphics.tiltShiftBand * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={34}
                          step={1}
                          value={Math.round(hud.graphics.tiltShiftBand * 100)}
                          onChange={(e) =>
                            engineRef.current?.setGraphicsSettings({
                              tiltShiftBand: Number(e.target.value) / 100,
                            })
                          }
                          className="sc-slider w-full"
                        />
                      </label>

                      <label className="flex flex-col gap-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#1c1812]">Posisi Garis Fokus</span>
                          <span className={`tabular-nums font-bold ${CREAM_SUBTLE}`}>
                            {Math.round(hud.graphics.tiltShiftFocusY * 100)}%
                          </span>
                        </div>
                        <input
                          type="range"
                          min={22}
                          max={78}
                          step={1}
                          value={Math.round(hud.graphics.tiltShiftFocusY * 100)}
                          onChange={(e) =>
                            engineRef.current?.setGraphicsSettings({
                              tiltShiftFocusY: Number(e.target.value) / 100,
                            })
                          }
                          className="sc-slider w-full"
                        />
                      </label>
                    </div>
                  </div>

                  <div className={`border-t pt-3 ${CREAM_DIVIDER}`}>
                    <div className={`mb-2 text-[11px] font-bold uppercase tracking-wide ${CREAM_SUBTLE}`}>
                      Audio Pantai &amp; ASMR
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setSoundEnabled(!hud.soundEnabled)}
                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold cursor-pointer ${
                          hud.soundEnabled ? PILL_ACTIVE : PILL_IDLE
                        }`}
                      >
                        {hud.soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                        {hud.soundEnabled ? 'Suara Aktif' : 'Bisukan'}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round((hud.soundEnabled ? hud.volume : 0) * 100)}
                        onChange={(e) => {
                          const val = Number(e.target.value) / 100;
                          if (val > 0 && !hud.soundEnabled) {
                            engineRef.current?.setSoundEnabled(true);
                          }
                          engineRef.current?.setVolume(val);
                        }}
                        aria-label="Volume Audio"
                        className="sc-slider flex-1 min-w-[140px]"
                      />
                      <span className={`w-10 text-right text-xs font-bold tabular-nums ${CREAM_SUBTLE}`}>
                        {hud.soundEnabled && hud.volume > 0.001
                          ? `${Math.round(hud.volume * 100)}%`
                          : '0%'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Modal: Panduan & Pintasan */}
              {activeModal === 'help' && (
                <div className="flex flex-col gap-3.5">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Panduan Bermain
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      Tips santai merancang diorama pantai &amp; istana pasir
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div className={`rounded-xl border bg-[#f2ead9]/70 p-3 ${CREAM_DIVIDER}`}>
                      <div className="font-bold text-[#2c251d]">Kamera Bebas</div>
                      <p className={`mt-1 leading-relaxed ${CREAM_SUBTLE}`}>
                        Seret klik kanan untuk memutar arah, gulir roda mouse untuk zoom halus, klik tengah untuk menggeser.
                      </p>
                    </div>
                    <div className={`rounded-xl border bg-[#f2ead9]/70 p-3 ${CREAM_DIVIDER}`}>
                      <div className="font-bold text-[#2c251d]">Bangun Menyatu</div>
                      <p className={`mt-1 leading-relaxed ${CREAM_SUBTLE}`}>
                        Gunakan mode <strong>Seret</strong> atau <strong>Kuas</strong> di bilah atas agar dinding, jembatan, dan taman menyatu alami.
                      </p>
                    </div>
                    <div className={`rounded-xl border bg-[#f2ead9]/70 p-3 ${CREAM_DIVIDER}`}>
                      <div className="font-bold text-[#2c251d]">Air &amp; Kontur Fisik</div>
                      <p className={`mt-1 leading-relaxed ${CREAM_SUBTLE}`}>
                        Gali kanal pasir dengan sekop agar air laut jernih mengalir masuk di sela batu dan bawah jembatan kayu.
                      </p>
                    </div>
                    <div className={`rounded-xl border bg-[#f2ead9]/70 p-3 ${CREAM_DIVIDER}`}>
                      <div className="font-bold text-[#2c251d]">Satwa Hidup</div>
                      <p className={`mt-1 leading-relaxed ${CREAM_SUBTLE}`}>
                        Ikan, pari, penyu, dan ubur-ubur otomatis berenang di laut, sementara kepiting dan kupu-kupu berkeliaran di pantai.
                      </p>
                    </div>
                  </div>

                  <div className={`flex flex-wrap items-center justify-center gap-2 border-t pt-3 text-[11px] font-semibold ${CREAM_DIVIDER} ${CREAM_SUBTLE}`}>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">1–4 Sekop Pasir</span>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">Q / E Putar 15°</span>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">Ctrl+Z Urungkan</span>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">H / F8 Mode Foto</span>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">Spasi Jeda</span>
                    <span className="rounded-lg bg-[#2c251d]/[0.07] px-2 py-1">Esc Tutup Alat</span>
                  </div>
                </div>
              )}

              {/* Modal: Jurnal Catatan Botol */}
              {activeModal === 'notes' && (
                <div className="flex flex-col gap-3">
                  <div className="text-center">
                    <h2 className="font-display text-lg font-bold tracking-wide uppercase">
                      Catatan Botol
                    </h2>
                    <p className={`text-xs ${CREAM_SUBTLE}`}>
                      {Math.min(hud.bottlesFound ?? 0, BOTTLE_NOTES.length)}/{BOTTLE_NOTES.length} pesan ditemukan di sepanjang pantai
                    </p>
                  </div>
                  <div className="max-h-[56vh] space-y-2 overflow-y-auto pr-1 text-xs">
                    {BOTTLE_NOTES.map((note, idx) => {
                      const unlocked = idx < (hud.bottlesFound ?? 0);
                      return (
                        <div
                          key={note.id}
                          className={`rounded-xl border p-2.5 ${CREAM_DIVIDER} ${
                            unlocked ? 'bg-[#fbf6e9]/90' : 'bg-[#2c251d]/[0.04] opacity-70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-bold text-[#2c251d]">
                            <span>#{note.id} · {unlocked ? note.title : 'Pesan Terkunci'}</span>
                          </div>
                          <p className={`mt-1 leading-relaxed ${CREAM_SUBTLE}`}>
                            {unlocked ? note.body : 'Temukan botol kaca di tepi pantai untuk membuka catatan ini.'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {recentNoteBanner && !photoMode && activeModal !== 'notes' && (
        <div className="pointer-events-auto fixed top-20 left-1/2 z-40 w-[min(92vw,360px)] -translate-x-1/2">
          <button
            type="button"
            onClick={() => {
              setRecentNoteBanner(null);
              openModal('notes');
            }}
            className={`w-full rounded-2xl border px-3.5 py-2.5 text-left transition-transform hover:scale-[1.01] cursor-pointer ${CREAM_SURFACE}`}
          >
            <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#115285]">
              <span>Botol #{recentNoteBanner.id} · {recentNoteBanner.title}</span>
              <span className="text-[10px] font-bold opacity-70">Baca</span>
            </div>
            <p className={`mt-0.5 line-clamp-2 text-[11px] leading-snug ${CREAM_SUBTLE}`}>
              {recentNoteBanner.body}
            </p>
          </button>
        </div>
      )}
      <ThreeDToChibi
        open={activeModal === 'chibi'}
        onClose={() => setActiveModal(null)}
        onApplyToBeach={(config) => {
          engineRef.current?.applyCustomExplorerCharacter(config);
          setActiveModal(null);
        }}
      />
    </div>
  );
}
