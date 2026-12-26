import {
  FastForward,
  Moon,
  Pause,
  Play,
  Save,
  Settings,
  Shield,
  Sun,
  Sunrise,
  Sunset,
  Trash2,
  Waves,
  Wrench,
  Hammer,
} from 'lucide-react';
import { IconStarfish } from './SandcastleIcons';
import { TIME_LABELS, WEATHER_LABELS, type HudSnapshot, type TimeOfDay } from '../game/types';
import { getCoastalTheme } from '../game/uiTheme';

interface CoastalHudProps {
  hud: HudSnapshot;
  isSandbox: boolean;
  hasDamageOrErosion: boolean;
  activeModal: string | null;
  onSetMode: (mode: 'sandbox' | 'defense') => void;
  onSetTimeSpeed: (speed: 0 | 1 | 3) => void;
  onOpenModal: (modal: 'mood' | 'save' | 'settings' | 'tools') => void;
  onRepairAll: () => void;
  onClearTrash: () => void;
  onStartWave: () => void;
  onTogglePause: () => void;
}

const TIME_ICON: Record<TimeOfDay, typeof Sun> = {
  morning: Sunrise,
  noon: Sun,
  sunset: Sunset,
  night: Moon,
};

export default function CoastalHud({
  hud,
  isSandbox,
  hasDamageOrErosion,
  activeModal,
  onSetMode,
  onSetTimeSpeed,
  onOpenModal,
  onRepairAll,
  onClearTrash,
  onStartWave,
  onTogglePause,
}: CoastalHudProps) {
  const theme = getCoastalTheme(hud.timeOfDay);
  const TimeIcon = TIME_ICON[hud.timeOfDay];

  const surfaceStyle = {
    backgroundColor: theme.surfaceBg,
    borderColor: theme.surfaceBorder,
    boxShadow: theme.surfaceShadow,
    color: theme.ink,
  };

  return (
    <header
      aria-label="Kontrol Atas"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3.5 pt-3.5 sm:px-4"
    >
      {/* Top-Left: Signature Sandcastle Starfish Counter + Clean Mode Switch */}
      <div className="pointer-events-auto flex items-center gap-2">
        <div
          className="flex h-10 items-center gap-1.5 rounded-xl border-[1.5px] px-3 transition-colors duration-300"
          style={surfaceStyle}
          title={
            isSandbox
              ? `${hud.builtCount} objek terpasang di pantai`
              : `${hud.coins} koin bintang · HP Kastil ${hud.keepHp}`
          }
        >
          <span className="font-display text-[17px] font-bold leading-none tabular-nums">
            {isSandbox ? hud.builtCount : hud.coins}
          </span>
          <IconStarfish className="h-5 w-5 shrink-0" />
          {!isSandbox && (
            <>
              <span className="mx-1 h-4 w-px" style={{ backgroundColor: theme.divider }} />
              <span
                className="flex items-center gap-1 text-xs font-extrabold tabular-nums"
                title={`Ketahanan Kastil ${hud.keepHp}`}
              >
                <Shield className="h-3.5 w-3.5" style={{ color: '#3b9a66' }} />
                {hud.keepHp}
              </span>
              <span
                className="flex items-center gap-1 text-xs font-extrabold tabular-nums"
                title={`Gelombang ${hud.wave}`}
              >
                <Waves className="h-3.5 w-3.5" style={{ color: theme.accentBg }} />
                {hud.wave}
              </span>
            </>
          )}
        </div>

        {/* Clean Tactile Mode Switcher */}
        <div
          className="flex h-10 items-center gap-0.5 rounded-xl border-[1.5px] p-1 transition-colors duration-300"
          style={surfaceStyle}
          role="group"
          aria-label="Mode permainan"
        >
          <button
            type="button"
            onClick={() => onSetMode('sandbox')}
            title="Mode Sandbox Bebas"
            className="flex h-full items-center rounded-lg px-2.5 font-display text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={
              isSandbox
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            Sandbox
          </button>
          <button
            type="button"
            onClick={() => onSetMode('defense')}
            title="Mode Bertahan dari Ombak & Kepiting"
            className="flex h-full items-center rounded-lg px-2.5 font-display text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            style={
              !isSandbox
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            Bertahan
          </button>
        </div>
      </div>

      {/* Top-Right: Parchment Clock/Weather Readout + Crisp Ink-Black Utility Buttons */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <div
          className="flex h-10 items-center gap-1 rounded-xl border-[1.5px] px-1.5 transition-colors duration-300"
          style={surfaceStyle}
        >
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`H${hud.dayCount} · ${hud.clockText} · ${TIME_LABELS[hud.timeOfDay]} · ${WEATHER_LABELS[hud.weatherMode]} (Atur Cuaca & Waktu)`}
            aria-label={`Atur waktu dan cuaca (${hud.clockText})`}
            className="flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-extrabold tabular-nums transition-colors cursor-pointer"
            style={{
              backgroundColor: activeModal === 'mood' ? theme.accentSoftBg : 'transparent',
              color: theme.ink,
            }}
          >
            <TimeIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">
              H{hud.dayCount} · {hud.clockText}
            </span>
            <span className="hidden text-[11px] font-bold sm:inline" style={{ color: theme.inkMuted }}>
              · {WEATHER_LABELS[hud.weatherMode]}
            </span>
          </button>

          <div
            className="hidden items-center gap-0.5 rounded-lg p-0.5 sm:flex"
            style={{ backgroundColor: theme.chipIdleBg }}
          >
            <button
              type="button"
              onClick={() => onSetTimeSpeed(0)}
              title="Jeda Waktu"
              aria-label="Jeda Waktu"
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer"
              style={
                hud.timeSpeed === 0 || !hud.autoTimeCycle
                  ? { backgroundColor: '#141311', color: '#faf6eb' }
                  : { color: theme.inkMuted }
              }
            >
              <Pause className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onSetTimeSpeed(1)}
              title="Kecepatan 1×"
              aria-label="Waktu 1x"
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer"
              style={
                hud.autoTimeCycle && hud.timeSpeed === 1
                  ? { backgroundColor: '#141311', color: '#faf6eb' }
                  : { color: theme.inkMuted }
              }
            >
              <Play className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onSetTimeSpeed(3)}
              title="Kecepatan 3×"
              aria-label="Waktu 3x"
              className="flex h-6 w-6 items-center justify-center rounded-md transition-colors cursor-pointer"
              style={
                hud.autoTimeCycle && hud.timeSpeed === 3
                  ? { backgroundColor: '#141311', color: '#faf6eb' }
                  : { color: theme.inkMuted }
              }
            >
              <FastForward className="h-3 w-3" />
            </button>
          </div>
        </div>

        {hud.debrisCount > 0 && (
          <button
            type="button"
            onClick={onClearTrash}
            title={`Bersihkan ${hud.debrisCount} puing pantai`}
            aria-label={`Bersihkan ${hud.debrisCount} puing`}
            className="flex h-10 items-center gap-1.5 rounded-xl border-[1.5px] border-[#141311]/15 bg-[#e26735] px-3 font-display text-xs font-semibold text-white shadow-[0_3px_0_rgba(120,42,16,0.3)] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span className="tabular-nums">{hud.debrisCount}</span>
          </button>
        )}

        {isSandbox ? (
          hasDamageOrErosion && (
            <button
              type="button"
              onClick={onRepairAll}
              title="Pulihkan seluruh bangunan & pasir"
              aria-label="Pulihkan"
              className="flex h-10 items-center gap-1.5 rounded-xl border-[1.5px] border-[#faf6eb]/25 bg-[#1b82d1] px-3 font-display text-xs font-semibold text-white shadow-[0_3px_0_rgba(18,86,142,0.35)] transition-transform hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
            >
              <Wrench className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Pulihkan</span>
            </button>
          )
        ) : hud.phase === 'prep' ? (
          <button
            type="button"
            onClick={onStartWave}
            title="Mulai Gelombang Ombak"
            aria-label="Mulai Gelombang"
            className="flex h-10 items-center gap-1.5 rounded-xl border-[1.5px] border-[#faf6eb]/25 bg-[#1b82d1] px-3 font-display text-xs font-semibold text-white shadow-[0_3px_0_rgba(18,86,142,0.35)] transition-transform hover:-translate-y-0.5 whitespace-nowrap cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Mulai</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onTogglePause}
            title={hud.phase === 'paused' ? 'Lanjutkan' : 'Jeda Permainan'}
            aria-label={hud.phase === 'paused' ? 'Lanjut' : 'Jeda'}
            className="sc-dark-btn"
          >
            {hud.phase === 'paused' ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        )}

        {!isSandbox && (
          <button
            type="button"
            onClick={() => onOpenModal('tools')}
            title="Tingkatkan Perkakas"
            aria-label="Tingkatkan Alat"
            className={`sc-dark-btn ${activeModal === 'tools' ? 'sc-dark-btn-active' : ''}`}
          >
            <Hammer className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenModal('save')}
          title="Simpan & Muat Kartu Pos"
          aria-label="Simpan"
          className={`sc-dark-btn ${activeModal === 'save' ? 'sc-dark-btn-active' : ''}`}
        >
          <Save className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('settings')}
          title="Pengaturan Diorama & Audio"
          aria-label="Pengaturan"
          className={`sc-dark-btn ${activeModal === 'settings' ? 'sc-dark-btn-active' : ''}`}
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
