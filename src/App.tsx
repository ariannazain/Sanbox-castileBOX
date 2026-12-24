/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Anchor,
  Bird,
  Box,
  BrickWall,
  Bug,
  Building2,
  Camera,
  Castle,
  ChevronDown,
  ChevronUp,
  Church,
  Coins,
  Columns3,
  Compass,
  Crosshair,
  DoorOpen,
  Eraser,
  EyeOff,
  Fish,
  Flag,
  Flame,
  Flower2,
  Footprints,
  Gem,
  Hammer,
  Home,
  Lamp,
  Landmark,
  Layers,
  Leaf,
  LifeBuoy,
  Minus,
  Mountain,
  MousePointer2,
  Paintbrush,
  Palmtree,
  Pause,
  Pencil,
  Play,
  Pyramid,
  Redo2,
  RotateCcw,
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
  Umbrella,
  Undo2,
  Volume2,
  VolumeX,
  Wand2,
  Waves,
  Wrench,
} from 'lucide-react';
import { SandcastleEngine } from './game/engine';
import { formatSavedTime, listSlotSnapshots } from './game/storage';
import {
  BUILD_CATALOG,
  DIORAMA_PRESETS,
  LANDSCAPE_PRESETS,
  MAX_CUSTOM_COLS,
  MAX_CUSTOM_ROWS,
  MIN_CUSTOM_COLS,
  MIN_CUSTOM_ROWS,
  SAND_PALETTES,
  SCENARIO_LABELS,
  SEA_STATE_LABELS,
  SEASON_LABELS,
  TIME_LABELS,
  TIME_PALETTES,
  TOOL_UPGRADES,
  WAVE_POWER_LABELS,
  getEffectiveCost,
  getToolUpgradeCost,
  type BuildBrushMode,
  type BuildableKind,
  type CatalogCategory,
  type DioramaSize,
  type DockTab,
  type EnvironmentScenario,
  type HudSnapshot,
  type LandscapePreset,
  type Lushness,
  type PlacementMode,
  type SandPaletteId,
  type SaveSnapshot,
  type SeaStateMode,
  type Season,
  type TimeOfDay,
  type WavePowerMode,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  mode: 'sandbox',
  dioramaSize: 'medium',
  customCols: 12,
  customRows: 8,
  lushness: 'lush',
  sandPalette: 'tropical',
  landscape: 'beach',
  scenario: 'normal',
  quakeActive: false,
  tsunamiPhase: 'none',
  placementMode: 'grid',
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
};

const CATALOG_TABS: Array<{ id: CatalogCategory; label: string; Icon: typeof Shield }> = [
  { id: 'kastil', label: 'Kastil', Icon: Castle },
  { id: 'pesisir', label: 'Pesisir', Icon: Anchor },
  { id: 'alam', label: 'Alam', Icon: Trees },
  { id: 'pantai', label: 'Pantai', Icon: Umbrella },
  { id: 'satwa', label: 'Satwa', Icon: Fish },
];
const CATALOG_CATEGORY_SET = new Set<string>(['kastil', 'pesisir', 'alam', 'pantai', 'satwa']);
const ALL_CATALOG_KINDS = Object.keys(BUILD_CATALOG) as BuildableKind[];
const ITEMS_BY_CATEGORY: Record<CatalogCategory, BuildableKind[]> = {
  kastil: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'kastil'),
  pesisir: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'pesisir'),
  alam: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'alam'),
  pantai: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'pantai'),
  satwa: ALL_CATALOG_KINDS.filter((k) => BUILD_CATALOG[k].category === 'satwa'),
};
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const TIMES: TimeOfDay[] = ['morning', 'noon', 'sunset', 'night'];
const SEA_STATES: SeaStateMode[] = ['auto', 'calm', 'moderate', 'high'];
const WAVE_POWERS: WavePowerMode[] = ['auto', 'gentle', 'normal', 'strong', 'storm'];
const SIZES: DioramaSize[] = ['mini', 'medium', 'large', 'custom'];
const SAND_IDS: SandPaletteId[] = ['tropical', 'coral', 'pebble', 'golden', 'volcanic'];
const LANDSCAPES: LandscapePreset[] = ['beach', 'cape', 'bay', 'pier', 'trench', 'blank'];

const ASSET_ICONS: Record<BuildableKind, { Icon: typeof Shield; tint: string }> = {
  wall: { Icon: Shield, tint: 'bg-amber-600/15 text-amber-800' },
  breakwater: { Icon: Layers, tint: 'bg-slate-600/15 text-slate-700' },
  tower: { Icon: Landmark, tint: 'bg-orange-600/15 text-orange-800' },
  turret: { Icon: Crosshair, tint: 'bg-rose-600/15 text-rose-700' },
  castle_gate: { Icon: DoorOpen, tint: 'bg-amber-700/15 text-amber-900' },
  castle_bridge: { Icon: Compass, tint: 'bg-yellow-600/15 text-yellow-800' },
  castle_fort: { Icon: Castle, tint: 'bg-amber-600/20 text-amber-900' },
  pier_deck: { Icon: Anchor, tint: 'bg-amber-800/15 text-amber-900' },
  grass: { Icon: Leaf, tint: 'bg-emerald-600/15 text-emerald-700' },
  bush: { Icon: Trees, tint: 'bg-green-700/15 text-green-800' },
  tree: { Icon: Palmtree, tint: 'bg-emerald-700/15 text-emerald-800' },
  coral: { Icon: Flower2, tint: 'bg-rose-500/15 text-rose-600' },
  reef_rock: { Icon: Mountain, tint: 'bg-stone-600/15 text-stone-700' },
  driftwood: { Icon: Minus, tint: 'bg-amber-900/15 text-amber-900' },
  rockprop: { Icon: Gem, tint: 'bg-slate-500/15 text-slate-700' },
  beach_towel: { Icon: Box, tint: 'bg-cyan-600/15 text-cyan-700' },
  umbrella: { Icon: Umbrella, tint: 'bg-sky-600/15 text-sky-700' },
  boat: { Icon: Sailboat, tint: 'bg-amber-700/15 text-amber-800' },
  fishing_boat: { Icon: Ship, tint: 'bg-blue-700/15 text-blue-800' },
  bird: { Icon: Bird, tint: 'bg-sky-500/15 text-sky-700' },
  fish_prop: { Icon: Fish, tint: 'bg-orange-500/15 text-orange-600' },
  sea_turtle: { Icon: Shield, tint: 'bg-emerald-700/15 text-emerald-800' },
  hermit_crab: { Icon: Shell, tint: 'bg-rose-600/15 text-rose-700' },
  butterfly: { Icon: Bug, tint: 'bg-amber-500/15 text-amber-700' },
  jellyfish: { Icon: Sparkles, tint: 'bg-violet-500/15 text-violet-700' },
  manta_ray: { Icon: Waves, tint: 'bg-cyan-700/15 text-cyan-800' },
  living_clam: { Icon: Activity, tint: 'bg-pink-600/15 text-pink-700' },
  flag: { Icon: Flag, tint: 'bg-red-500/15 text-red-600' },
  shell: { Icon: Shell, tint: 'bg-pink-500/15 text-pink-700' },
  starfish: { Icon: Star, tint: 'bg-orange-500/15 text-orange-700' },
  lantern: { Icon: Lamp, tint: 'bg-yellow-500/20 text-yellow-700' },
  // 25 new architectural, coastal, nature & beach assets
  sand_dome: { Icon: Landmark, tint: 'bg-amber-500/15 text-amber-800' },
  sand_pyramid: { Icon: Pyramid, tint: 'bg-yellow-600/15 text-amber-800' },
  sand_arch: { Icon: DoorOpen, tint: 'bg-orange-500/15 text-amber-900' },
  brick_wall: { Icon: BrickWall, tint: 'bg-red-700/15 text-red-800' },
  brick_house: { Icon: Home, tint: 'bg-orange-700/15 text-orange-900' },
  stone_wall: { Icon: Shield, tint: 'bg-stone-600/15 text-stone-800' },
  stone_chapel: { Icon: Church, tint: 'bg-slate-600/15 text-slate-800' },
  wood_wall: { Icon: Layers, tint: 'bg-amber-900/15 text-amber-900' },
  wood_cabin: { Icon: Building2, tint: 'bg-amber-800/15 text-amber-900' },
  earth_house: { Icon: Home, tint: 'bg-amber-700/15 text-amber-900' },
  ruin_column: { Icon: Columns3, tint: 'bg-stone-500/15 text-stone-700' },
  boardwalk: { Icon: Minus, tint: 'bg-amber-700/15 text-amber-800' },
  stepping_path: { Icon: Footprints, tint: 'bg-stone-500/15 text-stone-700' },
  mini_lighthouse: { Icon: Lamp, tint: 'bg-red-600/15 text-red-700' },
  lifeguard_tower: { Icon: Building2, tint: 'bg-orange-500/15 text-orange-700' },
  dock_bollard: { Icon: Anchor, tint: 'bg-amber-900/15 text-amber-900' },
  boulder_cluster: { Icon: Mountain, tint: 'bg-slate-600/15 text-slate-800' },
  coastal_pine: { Icon: Trees, tint: 'bg-emerald-800/15 text-emerald-900' },
  mossy_arch: { Icon: Mountain, tint: 'bg-emerald-700/15 text-emerald-800' },
  kelp_cluster: { Icon: Leaf, tint: 'bg-teal-600/15 text-teal-800' },
  campfire: { Icon: Flame, tint: 'bg-orange-600/15 text-orange-700' },
  beach_chair: { Icon: Box, tint: 'bg-sky-500/15 text-sky-700' },
  surfboard: { Icon: Waves, tint: 'bg-teal-500/15 text-teal-700' },
  crates_barrels: { Icon: Box, tint: 'bg-amber-800/15 text-amber-900' },
  lifebuoy: { Icon: LifeBuoy, tint: 'bg-red-500/15 text-red-600' },
};
const SCENARIOS: EnvironmentScenario[] = [
  'normal',
  'low_tide',
  'high_tide',
  'flood',
  'tsunami',
  'earthquake',
];

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SandcastleEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [hasSave, setHasSave] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab>('kastil');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [slots, setSlots] = useState<Array<SaveSnapshot | null>>([null, null, null]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftCols, setDraftCols] = useState(12);
  const [draftRows, setDraftRows] = useState(8);
  const [photoMode, setPhotoMode] = useState(false);
  const [shutterFlash, setShutterFlash] = useState(false);

  const hudRef = useRef<HudSnapshot>(INITIAL_HUD);
  const photoModeRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  useEffect(() => {
    hudRef.current = hud;
  }, [hud]);

  useEffect(() => {
    photoModeRef.current = photoMode;
  }, [photoMode]);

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
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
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
      if (e.key === 'Escape' && photoModeRef.current) {
        setPhotoMode(false);
        return;
      }
      if (key === 'h') {
        if (photoModeRef.current) {
          setPhotoMode(false);
        } else {
          setDockCollapsed((prev) => !prev);
        }
      } else if (key === 'q') {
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
  const isSandbox = hud.mode === 'sandbox';

  useEffect(() => {
    if (isSandbox && dockTab === 'tools') {
      setDockTab('kastil');
    }
  }, [isSandbox, dockTab]);

  useEffect(() => {
    setDraftCols(hud.customCols);
    setDraftRows(hud.customRows);
  }, [hud.customCols, hud.customRows]);

  const surfaceClass = isLightUi
    ? 'bg-[#faf6ee]/93 text-stone-900 border-stone-900/12'
    : 'bg-[#182233]/93 text-stone-100 border-white/15';
  const subtleText = isLightUi ? 'text-stone-600' : 'text-stone-300';
  const dividerClass = isLightUi ? 'border-stone-900/10' : 'border-white/12';
  const inactiveBtnClass = isLightUi
    ? 'bg-stone-900/[0.05] text-stone-800 hover:bg-stone-900/[0.1] border-transparent'
    : 'bg-white/[0.07] text-stone-200 hover:bg-white/[0.14] border-transparent';
  const activeBtnClass = isLightUi
    ? 'bg-sky-700 text-white border-sky-800'
    : 'bg-amber-500 text-stone-950 border-amber-400';

  const repairAllCost = useMemo(() => {
    if (!engineRef.current || isSandbox) return 0;
    return engineRef.current.getRepairAllCost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hud.keepHp, hud.builtCount, hud.erodedCount, hud.collapsedCount, hud.coins, hud.wave, hud.phase, isSandbox]);

  const refreshSlots = () => {
    setSlots(listSlotSnapshots());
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

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#a7d4ec]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* Camera Shutter Flash Feedback */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-40 bg-white transition-opacity duration-200 ${
          shutterFlash ? 'opacity-75' : 'opacity-0'
        }`}
      />

      {/* WebGL Error Fallback */}
      {hud.webglError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#efe6d6] p-6">
          <div className="max-w-md border border-stone-300 bg-white p-6 text-center rounded-xl shadow-sm">
            <h2 className="font-display text-xl font-bold text-stone-900">
              Grafis 3D Tidak Tersedia
            </h2>
            <p className="mt-2 text-sm text-stone-600">{hud.webglError}</p>
          </div>
        </div>
      )}

      {/* Floating 3D-Projected Reward / Damage Callouts */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {hud.floatingCallouts.map((c) => (
          <span
            key={c.id}
            style={{
              left: `${c.x}px`,
              top: `${c.y}px`,
              color: c.color,
              opacity: c.opacity,
              transform: 'translate(-50%, -50%)',
              textShadow: '0 1px 4px rgba(0,0,0,0.65)',
            }}
            className="absolute text-sm font-bold tabular-nums whitespace-nowrap"
          >
            {c.text}
          </span>
        ))}
      </div>

      {/* Minimal Floating Photo Mode Bar */}
      {photoMode && hud.phase !== 'idle' && hud.phase !== 'gameover' && (
        <div className="pointer-events-auto absolute top-4 right-4 z-30 flex items-center gap-2">
          <button
            type="button"
            onClick={triggerScreenshot}
            className="flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white shadow-md transition-colors hover:bg-sky-800 whitespace-nowrap cursor-pointer"
          >
            <Camera className="h-4 w-4" />
            Simpan PNG
          </button>
          <button
            type="button"
            onClick={() => setPhotoMode(false)}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold shadow-md transition-colors whitespace-nowrap cursor-pointer ${surfaceClass}`}
          >
            <EyeOff className="h-4 w-4" />
            Keluar (H)
          </button>
        </div>
      )}

      {/* Top HUD Bar */}
      {hud.phase !== 'idle' && !photoMode && (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 px-4 pt-3.5 sm:px-6 sm:pt-4">
          {/* Left: Clean Stats Readout + Sandbox/Defense Segmented Toggle */}
          <div
            className={`pointer-events-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border px-3.5 py-2 text-sm shadow-sm ${surfaceClass}`}
          >
            <span className="font-display font-bold tracking-tight whitespace-nowrap shrink-0">
              Benteng Pasir
            </span>

            {/* Instant Mode Toggle */}
            <div className={`flex items-center rounded-lg p-0.5 border ${dividerClass}`}>
              <button
                type="button"
                onClick={() => engineRef.current?.setMode('sandbox')}
                className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isSandbox ? activeBtnClass : subtleText
                }`}
              >
                Sandbox
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.setMode('defense')}
                className={`rounded-md px-2.5 py-0.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  !isSandbox ? activeBtnClass : subtleText
                }`}
              >
                Bertahan
              </button>
            </div>

            {isSandbox ? (
              <span className={`text-xs font-medium whitespace-nowrap ${subtleText}`}>
                Semua item bebas ·{' '}
                {hud.dioramaSize === 'custom'
                  ? `Kustom ${hud.customCols}×${hud.customRows}`
                  : DIORAMA_PRESETS[hud.dioramaSize].label}
                {hud.sandErosionPercent > 4 ? ` · Pasir terkikis ${hud.sandErosionPercent}%` : ''}
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5 font-semibold tabular-nums whitespace-nowrap shrink-0">
                  <Shield className="h-3.5 w-3.5 text-emerald-600" />
                  {hud.keepHp}/{hud.maxKeepHp}
                </span>
                <span className={subtleText} aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5 font-semibold tabular-nums whitespace-nowrap shrink-0">
                  <Coins className="h-3.5 w-3.5 text-amber-500" />
                  {hud.coins}
                </span>
                <span className={subtleText} aria-hidden="true">·</span>
                <span className="flex items-center gap-1.5 font-medium tabular-nums whitespace-nowrap shrink-0">
                  <Waves className="h-3.5 w-3.5 text-sky-600" />
                  Gel {hud.wave}
                </span>
                {hud.phase === 'wave' && (
                  <>
                    <span className={subtleText} aria-hidden="true">·</span>
                    <span className={`text-xs font-medium tabular-nums whitespace-nowrap ${subtleText}`}>
                      {hud.crabsRemaining} kepiting · {hud.wavesRemaining} ombak
                    </span>
                  </>
                )}
              </>
            )}
          </div>

          {/* Right: Wave / Test Wave Action & Utility Controls */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2 shrink-0">
            {isSandbox ? (
              <>
                {(hud.erodedCount > 0 ||
                  hud.displacedCount > 0 ||
                  hud.damagedCount > 0 ||
                  hud.puddleCount > 0 ||
                  hud.sandErosionPercent > 4) && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.repairAll()}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Wrench className="h-4 w-4" />
                    {hud.collapsedCount > 0
                      ? `Pulihkan (${hud.collapsedCount} runtuh)`
                      : hud.displacedCount > 0
                        ? `Pulihkan (${hud.displacedCount} geser)`
                        : hud.damagedCount > 0
                          ? `Pulihkan (${hud.damagedCount} rusak)`
                          : hud.erodedCount > 0
                            ? `Pulihkan (${hud.erodedCount})`
                            : hud.sandErosionPercent > 4
                              ? `Pulihkan Pasir (${hud.sandErosionPercent}%)`
                              : 'Pulihkan'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.sendTestWave(false)}
                  className="flex items-center gap-1.5 rounded-xl bg-sky-700 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Waves className="h-4 w-4" />
                  Ombak Uji
                </button>
                <button
                  type="button"
                  onClick={() => engineRef.current?.sendTestWave(true)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${surfaceClass}`}
                >
                  Ombak Besar
                </button>
              </>
            ) : hud.phase === 'prep' ? (
              <button
                type="button"
                onClick={() => engineRef.current?.startWave()}
                className="flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Mulai Gelombang
              </button>
            ) : (
              <button
                type="button"
                onClick={() => engineRef.current?.togglePause()}
                className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${surfaceClass}`}
              >
                {hud.phase === 'paused' ? (
                  <>
                    <Play className="h-4 w-4" />
                    Lanjut
                  </>
                ) : (
                  <>
                    <Pause className="h-4 w-4" />
                    Jeda
                  </>
                )}
              </button>
            )}
            <div className={`flex items-center rounded-xl border p-0.5 shadow-sm ${surfaceClass}`}>
              <button
                type="button"
                disabled={!hud.canUndo}
                onClick={() => engineRef.current?.undo()}
                title="Urungkan (Ctrl+Z)"
                aria-label="Urungkan"
                className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-stone-500/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Undo2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={!hud.canRedo}
                onClick={() => engineRef.current?.redo()}
                title="Ulangi (Ctrl+Y)"
                aria-label="Ulangi"
                className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-stone-500/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Redo2 className="h-4 w-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={triggerScreenshot}
              title="Simpan Foto Diorama (PNG)"
              aria-label="Simpan Foto Diorama"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm transition-colors cursor-pointer ${surfaceClass}`}
            >
              <Camera className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setPhotoMode(true)}
              title="Mode Foto — Sembunyikan HUD"
              aria-label="Mode Foto"
              className={`flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold shadow-sm transition-colors whitespace-nowrap cursor-pointer ${surfaceClass}`}
            >
              <EyeOff className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Foto</span>
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.resetCamera()}
              title="Reset Kamera"
              className={`flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm transition-colors cursor-pointer ${surfaceClass}`}
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.setSoundEnabled(!hud.soundEnabled)}
              title={hud.soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border shadow-sm transition-colors cursor-pointer ${surfaceClass}`}
            >
              {hud.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
          </div>
        </header>
      )}

      {/* Active Disaster Warning Banner (Static, no pulse dots) */}
      {hud.phase !== 'idle' && !photoMode && (hud.quakeActive || hud.tsunamiPhase !== 'none') && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-30 flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-xl border border-amber-700/40 bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white shadow-md">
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

      {/* Subtle Toast Banner */}
      {hud.waveClearToast && hud.phase !== 'idle' && !photoMode && !hud.quakeActive && hud.tsunamiPhase === 'none' && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-4">
          <div className={`rounded-xl border px-4 py-1.5 text-sm font-semibold shadow-sm ${surfaceClass}`}>
            {hud.waveClearToast}
          </div>
        </div>
      )}

      {/* Subtle Building Hint */}
      {hud.phase === 'prep' && !photoMode && !hud.waveClearToast && !dockCollapsed && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-10 hidden sm:flex justify-center px-4">
          <span className={`rounded-lg border px-3 py-1 text-xs font-medium ${surfaceClass}`}>
            {isSandbox
              ? '1-4 Sekop · Q/E Putar · Ctrl+Z Urungkan · Dinding & pemecah menahan laju ombak'
              : hud.activeCollectibles > 0
                ? `Klik item berkilau di pantai untuk tambahan koin (${hud.activeCollectibles}) · dinding bersebelahan otomatis menyatu`
                : 'Dinding bersebelahan otomatis menyatu · klik ulang dinding/menara untuk menumpuk tingkat'}
          </span>
        </div>
      )}

      {/* Idle Title Screen over Live Volumetric Diorama */}
      {hud.phase === 'idle' && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between py-12 px-6">
          <div className="text-center">
            <h1
              className="font-display text-5xl font-bold tracking-tight text-white sm:text-6xl"
              style={{ textShadow: '0 4px 20px rgba(15, 23, 42, 0.38)', textWrap: 'balance' }}
            >
              Benteng Pasir
            </h1>
            <p
              className="mt-2.5 max-w-md text-sm font-medium text-white/95 sm:text-base"
              style={{ textShadow: '0 2px 10px rgba(15, 23, 42, 0.45)' }}
            >
              Diorama pantai 3D bervolume dengan laut kaca hidup, dinding menyatu bertingkat, dan kebebasan berkreasi lintas musim.
            </p>
          </div>

          <div className="pointer-events-auto flex flex-col items-center gap-3 sm:flex-row">
            {hasSave && (
              <button
                type="button"
                onClick={() => engineRef.current?.startGame(hud.mode, true)}
                className="flex items-center gap-2 rounded-xl bg-sky-700 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-sky-800 whitespace-nowrap cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Lanjutkan Diorama
              </button>
            )}
            <button
              type="button"
              onClick={() => engineRef.current?.startGame('sandbox', false)}
              className={`flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-lg transition-colors whitespace-nowrap cursor-pointer ${
                hasSave
                  ? 'bg-[#faf6ee]/95 text-stone-900 hover:bg-white'
                  : 'bg-sky-700 text-white hover:bg-sky-800'
              }`}
            >
              Mode Sandbox Bebas
            </button>
            <button
              type="button"
              onClick={() => engineRef.current?.startGame('defense', false)}
              className="flex items-center gap-2 rounded-xl bg-[#faf6ee]/95 px-6 py-3 text-sm font-semibold text-stone-900 shadow-lg transition-colors hover:bg-white whitespace-nowrap cursor-pointer"
            >
              Mode Bertahan
            </button>
          </div>
        </div>
      )}

      {/* Game Over Overlay (Defense Mode only) */}
      {hud.phase === 'gameover' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/35 px-4">
          <div className={`w-full max-w-sm rounded-2xl border p-6 text-center shadow-xl ${surfaceClass}`}>
            <h2 className="font-display text-2xl font-bold">Istana Tergerus Ombak</h2>
            <p className={`mt-2 text-sm tabular-nums ${subtleText}`}>
              Bertahan sampai Gelombang {hud.wave} · Rekor Terbaik {hud.bestWave}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => engineRef.current?.retryCurrentWave()}
                className="rounded-xl bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 whitespace-nowrap cursor-pointer"
              >
                Ulangi Gelombang
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.setMode('sandbox')}
                className={`rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer ${inactiveBtnClass}`}
              >
                Pindah ke Sandbox
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      {hud.phase !== 'idle' && hud.phase !== 'gameover' && !photoMode && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center pb-3.5 px-3 sm:pb-5">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className={`pointer-events-auto mb-1.5 flex items-center gap-1.5 rounded-t-lg rounded-b-sm border px-3 py-1 text-xs font-medium shadow-sm transition-colors whitespace-nowrap cursor-pointer ${surfaceClass}`}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                Tampilkan Panel (H)
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                Mode Kamera (H)
              </>
            )}
          </button>

          <div
            className={`dock-panel pointer-events-auto w-full max-w-[1000px] rounded-2xl border shadow-xl ${surfaceClass} ${
              dockCollapsed
                ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden border-0'
                : 'translate-y-0 opacity-100'
            }`}
          >
            {/* Sandcastle-style Icon Tab Strip + Quick Actions */}
            <div className={`flex items-center justify-between gap-2 border-b px-2.5 py-1.5 ${dividerClass}`}>
              <div className="flex items-center gap-1 overflow-x-auto dock-scroll">
                {(
                  [
                    ...CATALOG_TABS,
                    { id: 'terrain', label: 'Medan', Icon: Mountain },
                    { id: 'diorama', label: 'Diorama', Icon: Box },
                    ...(!isSandbox ? [{ id: 'tools', label: 'Alat', Icon: Hammer }] : []),
                    { id: 'mood', label: 'Suasana', Icon: SunMedium },
                    { id: 'save', label: 'Simpan', Icon: Save },
                    { id: 'settings', label: 'Pengaturan', Icon: Settings },
                  ] as Array<{ id: DockTab; label: string; Icon: typeof Shield }>
                ).map(({ id, label, Icon }) => {
                  const active = dockTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setDockTab(id);
                        if (id === 'save') refreshSlots();
                      }}
                      title={label}
                      className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? activeBtnClass : inactiveBtnClass
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={!hud.canUndo}
                  onClick={() => engineRef.current?.undo()}
                  title="Urungkan (Ctrl+Z)"
                  aria-label="Urungkan"
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${inactiveBtnClass}`}
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={!hud.canRedo}
                  onClick={() => engineRef.current?.redo()}
                  title="Ulangi (Ctrl+Y)"
                  aria-label="Ulangi"
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${inactiveBtnClass}`}
                >
                  <Redo2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={triggerScreenshot}
                  title="Ambil Foto PNG"
                  aria-label="Ambil Foto PNG"
                  className={`hidden md:flex h-7 w-7 items-center justify-center rounded-lg border transition-colors cursor-pointer ${inactiveBtnClass}`}
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
                {!isSandbox && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.setTool('repair')}
                    title="Perbaiki Bangunan"
                    className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      hud.selectedTool === 'repair' ? activeBtnClass : inactiveBtnClass
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    <span className="hidden lg:inline">Perbaiki</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.setTool('remove')}
                  title="Hapus Aset"
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    hud.selectedTool === 'remove' ? activeBtnClass : inactiveBtnClass
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span className="hidden lg:inline">Hapus</span>
                </button>
              </div>
            </div>

            {/* Active Tab Body */}
            <div className="px-2.5 py-2">
              {/* Categorized Asset Catalog Tabs: Kastil, Pesisir, Alam, Pantai, Satwa */}
              {CATALOG_CATEGORY_SET.has(dockTab) && (
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Placement Mode: Grid | Bebas */}
                      <div className="flex items-center gap-1">
                        {(['grid', 'free'] as PlacementMode[]).map((pm) => (
                          <button
                            key={pm}
                            type="button"
                            onClick={() => engineRef.current?.setPlacementMode(pm)}
                            className={`rounded-lg border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              hud.placementMode === pm ? activeBtnClass : inactiveBtnClass
                            }`}
                          >
                            {pm === 'grid' ? 'Grid' : 'Bebas'}
                          </button>
                        ))}
                      </div>

                      {/* Build Brush Mode: Klik | Seret | Kuas */}
                      <div className={`flex items-center gap-1 border-l pl-2 ${dividerClass}`}>
                        {(
                          [
                            { id: 'click', label: 'Klik', Icon: MousePointer2 },
                            { id: 'draw', label: 'Seret', Icon: Pencil },
                            { id: 'scatter', label: 'Kuas', Icon: Paintbrush },
                          ] as Array<{ id: BuildBrushMode; label: string; Icon: typeof Shield }>
                        ).map(({ id, label, Icon }) => (
                          <button
                            key={id}
                            type="button"
                            title={
                              id === 'click'
                                ? 'Klik satu per satu'
                                : id === 'draw'
                                  ? 'Seret untuk menggambar barisan/dinding'
                                  : 'Kuas tabur acak otomatis'
                            }
                            onClick={() => engineRef.current?.setBuildBrushMode(id)}
                            className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                              hud.buildBrushMode === id ? activeBtnClass : inactiveBtnClass
                            }`}
                          >
                            <Icon className="h-3 w-3" />
                            <span>{label}</span>
                          </button>
                        ))}
                      </div>

                      {/* Contextual Sliders */}
                      {hud.buildBrushMode === 'draw' && hud.placementMode === 'free' && (
                        <label className={`flex items-center gap-1.5 border-l pl-2 text-xs font-semibold whitespace-nowrap ${dividerClass}`}>
                          <span className={subtleText}>Jarak:</span>
                          <input
                            type="range"
                            min={0.9}
                            max={3.2}
                            step={0.1}
                            value={hud.drawSpacing}
                            onChange={(e) => engineRef.current?.setDrawSpacing(Number(e.target.value))}
                            className="h-1.5 w-16 cursor-pointer accent-sky-700"
                          />
                          <span className="w-7 text-right tabular-nums">{hud.drawSpacing.toFixed(1)}</span>
                        </label>
                      )}
                      {hud.buildBrushMode === 'scatter' && (
                        <label className={`flex items-center gap-1.5 border-l pl-2 text-xs font-semibold whitespace-nowrap ${dividerClass}`}>
                          <span className={subtleText}>Radius:</span>
                          <input
                            type="range"
                            min={0.8}
                            max={4.0}
                            step={0.2}
                            value={hud.brushRadius}
                            onChange={(e) => engineRef.current?.setBrushRadius(Number(e.target.value))}
                            className="h-1.5 w-16 cursor-pointer accent-sky-700"
                          />
                          <span className="w-7 text-right tabular-nums">{hud.brushRadius.toFixed(1)}</span>
                        </label>
                      )}
                      {hud.placementMode === 'free' && (
                        <div className={`flex flex-wrap items-center gap-2 border-l pl-2 ${dividerClass}`}>
                          <label className="flex items-center gap-1 text-xs font-semibold whitespace-nowrap">
                            <span className={subtleText}>Rot:</span>
                            <input
                              type="range"
                              min={0}
                              max={360}
                              step={15}
                              value={Math.round(hud.placeRotation)}
                              onChange={(e) => engineRef.current?.setPlaceRotation(Number(e.target.value))}
                              className="h-1.5 w-14 cursor-pointer accent-sky-700"
                            />
                            <span className="w-7 text-right tabular-nums">{Math.round(hud.placeRotation)}°</span>
                          </label>
                          <label className="flex items-center gap-1 text-xs font-semibold whitespace-nowrap">
                            <span className={subtleText}>Skala:</span>
                            <input
                              type="range"
                              min={0.6}
                              max={1.6}
                              step={0.1}
                              value={hud.placeScale}
                              onChange={(e) => engineRef.current?.setPlaceScale(Number(e.target.value))}
                              className="h-1.5 w-14 cursor-pointer accent-sky-700"
                            />
                            <span className="w-7 text-right tabular-nums">{hud.placeScale.toFixed(1)}×</span>
                          </label>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!isSandbox && repairAllCost > 0 && (
                        <button
                          type="button"
                          disabled={hud.coins < repairAllCost}
                          onClick={() => engineRef.current?.repairAll()}
                          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50 ${inactiveBtnClass}`}
                        >
                          <Wrench className="h-3 w-3 text-emerald-600" />
                          <span>Perbaiki ({repairAllCost})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => engineRef.current?.autoRandomPlacement()}
                        className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${inactiveBtnClass}`}
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        <span>Acak</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-stretch gap-1.5 overflow-x-auto dock-scroll pb-0.5">
                    {ITEMS_BY_CATEGORY[dockTab as CatalogCategory].map((kind) => {
                      const spec = BUILD_CATALOG[kind];
                      const { Icon, tint } = ASSET_ICONS[kind];
                      const cost = isSandbox ? 0 : getEffectiveCost(spec.cost, hud.tools.bucket);
                      const selected = hud.selectedTool === kind;
                      const canAfford = isSandbox || hud.coins >= cost;
                      return (
                        <button
                          key={kind}
                          type="button"
                          title={spec.shortDesc}
                          onClick={() => engineRef.current?.setTool(kind)}
                          className={`relative flex min-w-[78px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-center transition-all shrink-0 cursor-pointer ${
                            selected
                              ? `${activeBtnClass} -translate-y-0.5 shadow-md`
                              : `${inactiveBtnClass} hover:-translate-y-0.5`
                          } ${!canAfford && !selected ? 'opacity-60' : ''}`}
                        >
                          {spec.drawable && (
                            <span
                              className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${
                                selected ? 'bg-amber-200' : 'bg-sky-500/70'
                              }`}
                              title="Mendukung Seret/Draw"
                            />
                          )}
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                              selected ? 'bg-white/20 text-white' : tint
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="text-[11px] font-bold leading-tight whitespace-nowrap">
                            {spec.name}
                          </span>
                          <span
                            className={`text-[10px] font-semibold tabular-nums leading-none ${
                              selected ? 'text-white/90' : subtleText
                            }`}
                          >
                            {isSandbox ? 'Gratis' : `${cost}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab: Medan, Bentuk Landscape & Sekop Pasir */}
              {dockTab === 'terrain' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 overflow-x-auto dock-scroll pb-0.5">
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Mulai:
                    </span>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.setLandscapePreset(hud.landscape === 'blank' ? 'beach' : hud.landscape)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        hud.landscape !== 'blank' ? activeBtnClass : inactiveBtnClass
                      }`}
                    >
                      Dari Preset
                    </button>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.setLandscapePreset('blank')}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        hud.landscape === 'blank' ? activeBtnClass : inactiveBtnClass
                      }`}
                    >
                      Kanvas Kosong
                    </button>
                    <span className={`mx-1 h-4 w-px shrink-0 ${dividerClass} border-l`} />
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Bentuk Lahan:
                    </span>
                    {LANDSCAPES.map((lp) => {
                      const preset = LANDSCAPE_PRESETS[lp];
                      const active = hud.landscape === lp;
                      return (
                        <button
                          key={lp}
                          type="button"
                          onClick={() => engineRef.current?.setLandscapePreset(lp)}
                          className={`flex min-w-[132px] flex-col items-start rounded-xl border px-3 py-1.5 text-left transition-colors shrink-0 cursor-pointer ${
                            active ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          <span className="text-xs font-bold whitespace-nowrap">{preset.label}</span>
                          <span
                            className={`text-[10px] leading-tight ${
                              active ? 'text-white/90' : subtleText
                            }`}
                          >
                            {preset.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className={`flex flex-wrap items-center justify-between gap-2.5 border-t pt-2 ${dividerClass}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold whitespace-nowrap ${subtleText}`}>
                        Sekop Pasir:
                      </span>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setTool('dig')}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          hud.selectedTool === 'dig' ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Shovel className="h-3.5 w-3.5" />
                        Gali Pasir
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setTool('raise')}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          hud.selectedTool === 'raise' ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Mountain className="h-3.5 w-3.5" />
                        Tumpuk Pasir
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setTool('flatten')}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          hud.selectedTool === 'flatten' ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                        Ratakan
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setTool('smooth')}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          hud.selectedTool === 'smooth' ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <Wand2 className="h-3.5 w-3.5" />
                        Haluskan
                      </button>
                      <label className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ml-1">
                        <span className={subtleText}>Kuas:</span>
                        <input
                          type="range"
                          min={0.8}
                          max={4.0}
                          step={0.2}
                          value={hud.brushRadius}
                          onChange={(e) => engineRef.current?.setBrushRadius(Number(e.target.value))}
                          className="h-1.5 w-20 cursor-pointer accent-sky-700"
                        />
                        <span className="w-7 tabular-nums">{hud.brushRadius.toFixed(1)}</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                        <span className={subtleText}>Kekuatan:</span>
                        <input
                          type="range"
                          min={0.2}
                          max={1.5}
                          step={0.1}
                          value={hud.brushStrength}
                          onChange={(e) => engineRef.current?.setBrushStrength(Number(e.target.value))}
                          className="h-1.5 w-20 cursor-pointer accent-sky-700"
                        />
                        <span className="w-7 tabular-nums">{hud.brushStrength.toFixed(1)}</span>
                      </label>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.clearAllBuilds()}
                        className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-500/20 whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Kosongkan
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.resetTerrain()}
                        className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${inactiveBtnClass}`}
                      >
                        Reset Pasir
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.autoRandomPlacement()}
                        className="flex items-center gap-1.5 rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sky-800 whitespace-nowrap cursor-pointer"
                      >
                        <Shuffle className="h-3.5 w-3.5" />
                        Acak Aset
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab: Diorama (Ukuran Kotak, Alam & Warna Pasir) */}
              {dockTab === 'diorama' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold whitespace-nowrap ${subtleText}`}>
                        Ukuran Kotak:
                      </span>
                      {SIZES.map((sz) => {
                        const p = DIORAMA_PRESETS[sz];
                        const active = hud.dioramaSize === sz;
                        const sub =
                          sz === 'custom'
                            ? `${hud.customCols}×${hud.customRows} petak`
                            : p.desc;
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
                            className={`flex flex-col items-start rounded-xl border px-3.5 py-1.5 text-left transition-colors cursor-pointer ${
                              active ? activeBtnClass : inactiveBtnClass
                            }`}
                          >
                            <span className="text-xs font-bold whitespace-nowrap">{p.label}</span>
                            <span
                              className={`text-[10px] tabular-nums whitespace-nowrap ${
                                active ? 'text-white/90' : subtleText
                              }`}
                            >
                              {sub}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-xs font-semibold whitespace-nowrap ${subtleText}`}>
                        Alam:
                      </span>
                      {(['tidy', 'lush'] as Lushness[]).map((l) => (
                        <button
                          key={l}
                          type="button"
                          onClick={() => engineRef.current?.setLushness(l)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                            hud.lushness === l ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          {l === 'tidy' ? 'Rapi' : 'Rindang'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {hud.dioramaSize === 'custom' && (
                    <div className={`flex flex-wrap items-center gap-3 border-t pt-2 ${dividerClass}`}>
                      <label className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                        <span className={subtleText}>Lebar:</span>
                        <input
                          type="range"
                          min={MIN_CUSTOM_COLS}
                          max={MAX_CUSTOM_COLS}
                          value={draftCols}
                          onChange={(e) => setDraftCols(Number(e.target.value))}
                          className="h-1.5 w-28 cursor-pointer accent-sky-700"
                        />
                        <span className="w-6 text-right tabular-nums">{draftCols}</span>
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                        <span className={subtleText}>Panjang:</span>
                        <input
                          type="range"
                          min={MIN_CUSTOM_ROWS}
                          max={MAX_CUSTOM_ROWS}
                          value={draftRows}
                          onChange={(e) => setDraftRows(Number(e.target.value))}
                          className="h-1.5 w-28 cursor-pointer accent-sky-700"
                        />
                        <span className="w-6 text-right tabular-nums">{draftRows}</span>
                      </label>
                      <span className={`text-xs font-medium tabular-nums ${subtleText}`}>
                        {draftCols}×{draftRows} petak
                      </span>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setCustomDioramaSize(draftCols, draftRows)}
                        className="rounded-lg bg-sky-700 px-3 py-1 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap cursor-pointer"
                      >
                        Terapkan
                      </button>
                    </div>
                  )}

                  <div className={`flex items-center gap-2 overflow-x-auto dock-scroll border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Warna Pasir:
                    </span>
                    {SAND_IDS.map((pid) => {
                      const sp = SAND_PALETTES[pid];
                      const active = hud.sandPalette === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => engineRef.current?.setSandPalette(pid)}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-stone-900/25 shrink-0"
                            style={{ backgroundColor: sp.swatchHex }}
                            aria-hidden="true"
                          />
                          {sp.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Tab: Alat Upgrade (Defense mode) */}
              {dockTab === 'tools' && !isSandbox && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TOOL_UPGRADES.map((spec) => {
                    const lv = hud.tools[spec.key];
                    const maxed = lv >= spec.maxLevel;
                    const cost = getToolUpgradeCost(spec, lv);
                    const canAfford = hud.coins >= cost && !maxed;
                    return (
                      <div
                        key={spec.key}
                        className={`flex flex-col justify-between rounded-xl border px-3 py-2 ${inactiveBtnClass}`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xs font-bold truncate">{spec.name}</span>
                            <span className={`text-[11px] font-semibold tabular-nums ${subtleText}`}>
                              Lv.{lv}
                            </span>
                          </div>
                          <p className={`mt-0.5 text-[11px] leading-tight ${subtleText}`}>
                            {spec.valueLabel(lv)}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => engineRef.current?.upgradeTool(spec.key)}
                          className={`mt-2 w-full rounded-lg px-2 py-1 text-[11px] font-semibold tabular-nums transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            maxed
                              ? 'bg-emerald-600/20 text-emerald-700'
                              : canAfford
                                ? 'bg-sky-700 text-white hover:bg-sky-800'
                                : 'bg-stone-500/20'
                          }`}
                        >
                          {maxed ? 'Maksimal' : `Tingkatkan · ${cost}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab: Musim, Mode Waktu & Volume Suara */}
              {dockTab === 'mood' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 overflow-x-auto dock-scroll">
                      <span className={`text-xs font-semibold whitespace-nowrap ${subtleText}`}>
                        Musim:
                      </span>
                      {SEASONS.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => engineRef.current?.setSeason(s)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            hud.season === s ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          {SEASON_LABELS[s]}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2 overflow-x-auto dock-scroll">
                      <span className={`text-xs font-semibold whitespace-nowrap ${subtleText}`}>
                        Waktu:
                      </span>
                      {TIMES.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => engineRef.current?.setTimeOfDay(t)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            hud.timeOfDay === t ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          {TIME_LABELS[t]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={`flex flex-wrap items-center gap-2 border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Laut:
                    </span>
                    {SEA_STATES.map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => engineRef.current?.setSeaStateMode(mode)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          hud.seaStateMode === mode ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        {SEA_STATE_LABELS[mode]}
                      </button>
                    ))}
                    {hud.seaStateMode === 'auto' && (
                      <span className={`ml-1 text-xs font-medium whitespace-nowrap ${subtleText}`}>
                        · {SEA_STATE_LABELS[hud.activeSeaState]}
                      </span>
                    )}
                  </div>
                  <div className={`flex flex-wrap items-center gap-2 border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Ombak:
                    </span>
                    {WAVE_POWERS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => engineRef.current?.setWavePowerMode(p)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          hud.wavePowerMode === p ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        {WAVE_POWER_LABELS[p]}
                      </button>
                    ))}
                    {hud.wavePowerMode === 'auto' && (
                      <span className={`ml-1 text-xs font-medium whitespace-nowrap ${subtleText}`}>
                        · {WAVE_POWER_LABELS[hud.activeWavePower]}
                      </span>
                    )}
                  </div>
                  <div className={`flex flex-wrap items-center gap-2 border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Skenario:
                    </span>
                    {SCENARIOS.map((sc) => {
                      const active = hud.scenario === sc;
                      const isDisaster = sc === 'tsunami' || sc === 'earthquake';
                      return (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => engineRef.current?.setScenario(sc)}
                          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? isDisaster
                                ? 'bg-amber-600 text-white border-amber-700'
                                : activeBtnClass
                              : inactiveBtnClass
                          }`}
                        >
                          {SCENARIO_LABELS[sc]}
                        </button>
                      );
                    })}
                  </div>
                  <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Matahari:
                    </span>
                    <label className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                      <span className={subtleText}>Arah</span>
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={2}
                        value={Math.round(hud.sunAzimuth)}
                        onChange={(e) =>
                          engineRef.current?.setSunPosition(Number(e.target.value), hud.sunElevation)
                        }
                        aria-label="Arah Matahari"
                        className="h-1.5 w-28 cursor-pointer accent-amber-500"
                      />
                      <span className="w-9 text-right tabular-nums">{Math.round(hud.sunAzimuth)}°</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold whitespace-nowrap">
                      <span className={subtleText}>Tinggi</span>
                      <input
                        type="range"
                        min={8}
                        max={82}
                        step={1}
                        value={Math.round(hud.sunElevation)}
                        onChange={(e) =>
                          engineRef.current?.setSunPosition(hud.sunAzimuth, Number(e.target.value))
                        }
                        aria-label="Ketinggian Matahari"
                        className="h-1.5 w-28 cursor-pointer accent-amber-500"
                      />
                      <span className="w-8 text-right tabular-nums">{Math.round(hud.sunElevation)}°</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => engineRef.current?.resetSunAuto()}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        !hud.sunCustom ? activeBtnClass : inactiveBtnClass
                      }`}
                    >
                      Auto
                    </button>
                  </div>
                  <div className={`flex items-center gap-3 border-t pt-2 ${dividerClass}`}>
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Volume Ombak & Efek:
                    </span>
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
                      aria-label="Volume Ombak dan Efek"
                      className="h-1.5 w-40 cursor-pointer accent-sky-700"
                    />
                    <span className={`text-xs font-semibold tabular-nums whitespace-nowrap ${subtleText}`}>
                      {hud.soundEnabled && hud.volume > 0.001
                        ? `${Math.round(hud.volume * 100)}%`
                        : 'Bisukan'}
                    </span>
                  </div>
                </div>
              )}

              {/* Tab: Simpan & Muat Ulang */}
              {dockTab === 'save' && (
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
                    {[0, 1, 2].map((idx) => {
                      const slot = slots[idx];
                      return (
                        <div
                          key={idx}
                          className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${inactiveBtnClass}`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-bold">Slot {idx + 1}</div>
                            <div className={`truncate text-[11px] tabular-nums ${subtleText}`}>
                              {slot
                                ? `${
                                    slot.dioramaSize === 'custom'
                                      ? `Kustom ${slot.customCols ?? 12}×${slot.customRows ?? 8}`
                                      : DIORAMA_PRESETS[slot.dioramaSize].label
                                  } · ${slot.cells.length} blok${
                                    slot.freeProps?.length ? ` · ${slot.freeProps.length} hias` : ''
                                  }${slot.terrainOffset?.length ? ' · pasir' : ''}`
                                : 'Kosong'}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                engineRef.current?.saveToSlot(idx);
                                refreshSlots();
                              }}
                              className="rounded-md bg-sky-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-sky-800 cursor-pointer"
                            >
                              Simpan
                            </button>
                            {slot && (
                              <button
                                type="button"
                                onClick={() => engineRef.current?.loadFromSlot(idx)}
                                className="rounded-md bg-emerald-700 px-2 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                              >
                                Muat
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end shrink-0">
                    <span className={`text-[11px] tabular-nums whitespace-nowrap ${subtleText}`}>
                      Auto: {formatSavedTime(hud.autoSavedAt)}
                    </span>
                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-500/20 whitespace-nowrap cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        Reset Diorama
                      </button>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            engineRef.current?.resetIsland();
                            setConfirmReset(false);
                          }}
                          className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700 whitespace-nowrap cursor-pointer"
                        >
                          Yakin Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className={`rounded-lg px-2 py-1 text-[11px] font-medium cursor-pointer ${inactiveBtnClass}`}
                        >
                          Batal
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Tab: Pengaturan (Palet Pasir, Audio, Pintasan) */}
              {dockTab === 'settings' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 overflow-x-auto dock-scroll pb-0.5">
                    <span className={`text-xs font-semibold whitespace-nowrap shrink-0 ${subtleText}`}>
                      Palet Pasir:
                    </span>
                    {SAND_IDS.map((pid) => {
                      const sp = SAND_PALETTES[pid];
                      const active = hud.sandPalette === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => engineRef.current?.setSandPalette(pid)}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? activeBtnClass : inactiveBtnClass
                          }`}
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-stone-900/25 shrink-0 shadow-inner"
                            style={{ backgroundColor: sp.swatchHex }}
                            aria-hidden="true"
                          />
                          {sp.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className={`flex flex-wrap items-center justify-between gap-3 border-t pt-2 ${dividerClass}`}>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.setSoundEnabled(!hud.soundEnabled)}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                          hud.soundEnabled ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        {hud.soundEnabled ? (
                          <Volume2 className="h-3.5 w-3.5" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" />
                        )}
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
                        className="h-1.5 w-32 cursor-pointer accent-sky-700"
                      />
                      <span className={`text-xs font-semibold tabular-nums whitespace-nowrap ${subtleText}`}>
                        {hud.soundEnabled && hud.volume > 0.001
                          ? `${Math.round(hud.volume * 100)}%`
                          : '0%'}
                      </span>
                    </div>

                    <div className={`flex flex-wrap items-center gap-2 text-[11px] font-medium ${subtleText}`}>
                      <span className="rounded border border-current/20 px-1.5 py-0.5 whitespace-nowrap">
                        1-4 Sekop
                      </span>
                      <span className="rounded border border-current/20 px-1.5 py-0.5 whitespace-nowrap">
                        Q/E Putar
                      </span>
                      <span className="rounded border border-current/20 px-1.5 py-0.5 whitespace-nowrap">
                        Spasi Jeda
                      </span>
                      <span className="rounded border border-current/20 px-1.5 py-0.5 whitespace-nowrap">
                        H Mode Foto
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
