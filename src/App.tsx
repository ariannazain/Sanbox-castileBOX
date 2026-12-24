/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Coins,
  Eraser,
  Hammer,
  Pause,
  Play,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  SunMedium,
  Trash2,
  Volume2,
  VolumeX,
  Waves,
  Wrench,
} from 'lucide-react';
import { SandcastleEngine } from './game/engine';
import { formatSavedTime, listSlotSnapshots } from './game/storage';
import {
  BUILD_CATALOG,
  DIORAMA_PRESETS,
  MAX_CUSTOM_COLS,
  MAX_CUSTOM_ROWS,
  MIN_CUSTOM_COLS,
  MIN_CUSTOM_ROWS,
  SAND_PALETTES,
  SEA_STATE_LABELS,
  SEASON_LABELS,
  TIME_LABELS,
  TIME_PALETTES,
  TOOL_UPGRADES,
  WAVE_POWER_LABELS,
  getEffectiveCost,
  getToolUpgradeCost,
  type BuildableKind,
  type DioramaSize,
  type DockTab,
  type HudSnapshot,
  type Lushness,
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

const BUILD_ITEMS: BuildableKind[] = ['wall', 'breakwater', 'tower', 'turret'];
const DECOR_ITEMS: BuildableKind[] = [
  'grass',
  'driftwood',
  'rockprop',
  'flag',
  'shell',
  'starfish',
  'lantern',
];
const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const TIMES: TimeOfDay[] = ['morning', 'noon', 'sunset', 'night'];
const SEA_STATES: SeaStateMode[] = ['auto', 'calm', 'moderate', 'high'];
const WAVE_POWERS: WavePowerMode[] = ['auto', 'gentle', 'normal', 'strong', 'storm'];
const SIZES: DioramaSize[] = ['mini', 'medium', 'large', 'custom'];
const SAND_IDS: SandPaletteId[] = ['tropical', 'coral', 'pebble', 'golden'];

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<SandcastleEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [hasSave, setHasSave] = useState(false);
  const [dockTab, setDockTab] = useState<DockTab>('build');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [slots, setSlots] = useState<Array<SaveSnapshot | null>>([null, null, null]);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftCols, setDraftCols] = useState(12);
  const [draftRows, setDraftRows] = useState(8);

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
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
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
      setDockTab('build');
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

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#a7d4ec]">
      {/* Dedicated WebGL Mount Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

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

      {/* Top HUD Bar */}
      {hud.phase !== 'idle' && (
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

      {/* Subtle Toast Banner */}
      {hud.waveClearToast && hud.phase !== 'idle' && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-20 flex justify-center px-4">
          <div className={`rounded-xl border px-4 py-1.5 text-sm font-semibold shadow-sm ${surfaceClass}`}>
            {hud.waveClearToast}
          </div>
        </div>
      )}

      {/* Subtle Building Hint */}
      {hud.phase === 'prep' && !hud.waveClearToast && !dockCollapsed && (
        <div className="pointer-events-none absolute inset-x-0 top-16 z-10 hidden sm:flex justify-center px-4">
          <span className={`rounded-lg border px-3 py-1 text-xs font-medium ${surfaceClass}`}>
            {isSandbox
              ? 'Dinding & pemecah menahan laju ombak · kastil pasir basah, mengering perlahan, dan runtuh setelah 3–5 ombak'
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
      {hud.phase !== 'idle' && hud.phase !== 'gameover' && (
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
            className={`dock-panel pointer-events-auto w-full max-w-[980px] rounded-2xl border shadow-lg ${surfaceClass} ${
              dockCollapsed
                ? 'translate-y-[120%] opacity-0 pointer-events-none h-0 overflow-hidden border-0'
                : 'translate-y-0 opacity-100'
            }`}
          >
            {/* Tab Header Strip */}
            <div className={`flex items-center justify-between gap-2 border-b px-3 py-2 ${dividerClass}`}>
              <div className="flex items-center gap-1 overflow-x-auto dock-scroll">
                {(
                  [
                    { id: 'build', label: 'Bangun', Icon: Shield },
                    { id: 'decor', label: 'Alam & Hias', Icon: Sparkles },
                    { id: 'diorama', label: 'Diorama', Icon: Box },
                    ...(!isSandbox ? [{ id: 'tools', label: 'Alat', Icon: Hammer }] : []),
                    { id: 'mood', label: 'Suasana', Icon: SunMedium },
                    { id: 'save', label: 'Simpan', Icon: Save },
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
                      className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active ? activeBtnClass : inactiveBtnClass
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <div className="hidden sm:flex items-center gap-1 shrink-0">
                {!isSandbox && (
                  <button
                    type="button"
                    onClick={() => engineRef.current?.setTool('repair')}
                    className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      hud.selectedTool === 'repair' ? activeBtnClass : inactiveBtnClass
                    }`}
                  >
                    <Wrench className="h-3.5 w-3.5" />
                    Perbaiki
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => engineRef.current?.setTool('remove')}
                  className={`flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                    hud.selectedTool === 'remove' ? activeBtnClass : inactiveBtnClass
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </div>
            </div>

            {/* Active Tab Body */}
            <div className="px-3 py-2.5">
              {/* Tab: Bangun */}
              {dockTab === 'build' && (
                <div className="flex items-stretch gap-2 overflow-x-auto dock-scroll pb-0.5">
                  {BUILD_ITEMS.map((kind) => {
                    const spec = BUILD_CATALOG[kind];
                    const cost = isSandbox ? 0 : getEffectiveCost(spec.cost, hud.tools.bucket);
                    const selected = hud.selectedTool === kind;
                    const canAfford = isSandbox || hud.coins >= cost;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => engineRef.current?.setTool(kind)}
                        className={`flex min-w-[168px] flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors shrink-0 cursor-pointer ${
                          selected ? activeBtnClass : inactiveBtnClass
                        } ${!canAfford && !selected ? 'opacity-65' : ''}`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-bold whitespace-nowrap">{spec.name}</span>
                          <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
                            {isSandbox ? 'Gratis' : `${cost} koin`}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 text-[11px] leading-snug ${
                            selected ? 'text-white/90' : subtleText
                          }`}
                        >
                          {spec.shortDesc}
                        </span>
                      </button>
                    );
                  })}

                  {!isSandbox && repairAllCost > 0 && (
                    <button
                      type="button"
                      disabled={hud.coins < repairAllCost}
                      onClick={() => engineRef.current?.repairAll()}
                      className={`flex min-w-[140px] flex-col items-start justify-center rounded-xl border px-3 py-2 text-left transition-colors shrink-0 cursor-pointer disabled:opacity-50 ${inactiveBtnClass}`}
                    >
                      <span className="text-xs font-bold whitespace-nowrap">Perbaiki Semua</span>
                      <span className={`mt-0.5 text-[11px] font-semibold tabular-nums ${subtleText}`}>
                        {repairAllCost} koin
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => engineRef.current?.setTool('remove')}
                    className={`flex sm:hidden min-w-[92px] items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold shrink-0 cursor-pointer ${
                      hud.selectedTool === 'remove' ? activeBtnClass : inactiveBtnClass
                    }`}
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              )}

              {/* Tab: Alam & Hias */}
              {dockTab === 'decor' && (
                <div className="flex items-stretch gap-2 overflow-x-auto dock-scroll pb-0.5">
                  {DECOR_ITEMS.map((kind) => {
                    const spec = BUILD_CATALOG[kind];
                    const cost = isSandbox ? 0 : getEffectiveCost(spec.cost, hud.tools.bucket);
                    const selected = hud.selectedTool === kind;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => engineRef.current?.setTool(kind)}
                        className={`flex min-w-[156px] flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors shrink-0 cursor-pointer ${
                          selected ? activeBtnClass : inactiveBtnClass
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="text-xs font-bold whitespace-nowrap">{spec.name}</span>
                          <span className="text-xs font-semibold tabular-nums whitespace-nowrap">
                            {isSandbox ? 'Gratis' : `${cost}`}
                          </span>
                        </div>
                        <span
                          className={`mt-0.5 text-[11px] leading-snug ${
                            selected ? 'text-white/90' : subtleText
                          }`}
                        >
                          {spec.shortDesc}
                        </span>
                      </button>
                    );
                  })}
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
                                  } · ${slot.cells.length} blok`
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
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
