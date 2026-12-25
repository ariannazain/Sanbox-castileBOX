import {
  Coins,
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
import modeSandboxIcon from '../assets/images/icon_mode_sandbox_1798232095510.jpg';
import modeDefenseIcon from '../assets/images/icon_mode_defense_1798232097841.jpg';
import { TIME_LABELS, type HudSnapshot, type TimeOfDay } from '../game/types';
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
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 sm:px-4 sm:pt-3.5"
    >
      {/* Top-Left: Quiet Mode Switch & Compact Counter */}
      <div
        className="pointer-events-auto flex h-10 items-center gap-1.5 rounded-2xl border px-1.5 transition-colors duration-300"
        style={surfaceStyle}
      >
        <div
          className="flex items-center gap-0.5 rounded-xl p-0.5"
          style={{ backgroundColor: theme.chipIdleBg }}
        >
          <button
            type="button"
            onClick={() => onSetMode('sandbox')}
            title="Mode Sandbox"
            aria-label="Mode Sandbox"
            className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg p-[1px] transition-all cursor-pointer"
            style={
              isSandbox
                ? {
                    backgroundColor: theme.accentBg,
                    boxShadow: `0 0 0 1.5px ${theme.accentBg}`,
                  }
                : { opacity: 0.62 }
            }
          >
            <img
              src={modeSandboxIcon}
              alt="Mode Sandbox"
              draggable={false}
              className="h-full w-full rounded-[6px] object-cover"
            />
          </button>
          <button
            type="button"
            onClick={() => onSetMode('defense')}
            title="Mode Bertahan"
            aria-label="Mode Bertahan"
            className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-lg p-[1px] transition-all cursor-pointer"
            style={
              !isSandbox
                ? {
                    backgroundColor: theme.accentBg,
                    boxShadow: `0 0 0 1.5px ${theme.accentBg}`,
                  }
                : { opacity: 0.62 }
            }
          >
            <img
              src={modeDefenseIcon}
              alt="Mode Bertahan"
              draggable={false}
              className="h-full w-full rounded-[6px] object-cover"
            />
          </button>
        </div>

        <span className="h-4 w-px" style={{ backgroundColor: theme.divider }} />

        {isSandbox ? (
          <span
            title={`${hud.builtCount} objek terpasang`}
            className="flex items-center gap-1 pr-1.5 text-xs font-semibold tabular-nums"
            style={{ color: theme.ink }}
          >
            {hud.builtCount}
          </span>
        ) : (
          <div className="flex items-center gap-2 pr-1.5 text-xs font-semibold tabular-nums">
            <span className="flex items-center gap-1" title={`Ketahanan ${hud.keepHp}`}>
              <Shield className="h-3.5 w-3.5" style={{ color: '#3b9a72' }} />
              {hud.keepHp}
            </span>
            <span className="flex items-center gap-1" title={`Koin ${hud.coins}`}>
              <Coins className="h-3.5 w-3.5" style={{ color: '#d4942e' }} />
              {hud.coins}
            </span>
            <span className="flex items-center gap-1" title={`Gelombang ${hud.wave}`}>
              <Waves className="h-3.5 w-3.5" style={{ color: theme.isDark ? '#7cc4fa' : '#2c7a99' }} />
              {hud.wave}
            </span>
          </div>
        )}
      </div>

      {/* Top-Right: Time Clock + Speed Toggle + Minimal Action Icons */}
      <div
        className="pointer-events-auto flex h-10 items-center gap-1 rounded-2xl border px-1.5 transition-colors duration-300"
        style={surfaceStyle}
      >
        <button
          type="button"
          onClick={() => onOpenModal('mood')}
          title={`${TIME_LABELS[hud.timeOfDay]} · ${hud.clockText} (Atur Cahaya & Cuaca)`}
          aria-label={`Atur waktu dan cahaya (${hud.clockText})`}
          className="flex h-7 items-center gap-1.5 rounded-xl px-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer"
          style={{
            backgroundColor: activeModal === 'mood' ? theme.accentSoftBg : 'transparent',
            color: theme.ink,
          }}
        >
          <TimeIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="whitespace-nowrap">{hud.clockText}</span>
        </button>

        <div
          className="hidden items-center gap-0.5 rounded-xl p-0.5 sm:flex"
          style={{ backgroundColor: theme.chipIdleBg }}
        >
          <button
            type="button"
            onClick={() => onSetTimeSpeed(0)}
            title="Jeda Waktu"
            aria-label="Jeda Waktu"
            className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors cursor-pointer"
            style={
              hud.timeSpeed === 0 || !hud.autoTimeCycle
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            <Pause className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => onSetTimeSpeed(1)}
            title="Waktu 1×"
            aria-label="Waktu 1x"
            className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors cursor-pointer"
            style={
              hud.autoTimeCycle && hud.timeSpeed === 1
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            <Play className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => onSetTimeSpeed(3)}
            title="Waktu 3×"
            aria-label="Waktu 3x"
            className="flex h-6 w-6 items-center justify-center rounded-lg transition-colors cursor-pointer"
            style={
              hud.autoTimeCycle && hud.timeSpeed === 3
                ? { backgroundColor: theme.accentBg, color: theme.accentText }
                : { color: theme.inkMuted }
            }
          >
            <FastForward className="h-3 w-3" />
          </button>
        </div>

        {(hud.debrisCount > 0 || (isSandbox ? hasDamageOrErosion : true)) && (
          <span className="h-4 w-px" style={{ backgroundColor: theme.divider }} />
        )}

        {hud.debrisCount > 0 && (
          <button
            type="button"
            onClick={onClearTrash}
            title={`Bersihkan ${hud.debrisCount} puing`}
            aria-label={`Bersihkan ${hud.debrisCount} puing`}
            className="flex h-7 items-center gap-1 rounded-xl bg-amber-600 px-2 text-[11px] font-semibold text-white transition-colors hover:bg-amber-500 cursor-pointer"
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
              title="Pulihkan Bangunan & Pasir"
              aria-label="Pulihkan"
              className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-600 text-white transition-colors hover:bg-emerald-500 cursor-pointer"
            >
              <Wrench className="h-3.5 w-3.5" />
            </button>
          )
        ) : hud.phase === 'prep' ? (
          <button
            type="button"
            onClick={onStartWave}
            title="Mulai Gelombang"
            aria-label="Mulai Gelombang"
            className="flex h-7 w-7 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{ backgroundColor: theme.accentBg, color: theme.accentText }}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onTogglePause}
            title={hud.phase === 'paused' ? 'Lanjut' : 'Jeda'}
            aria-label={hud.phase === 'paused' ? 'Lanjut' : 'Jeda'}
            className="flex h-7 w-7 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{ backgroundColor: theme.chipIdleBg, color: theme.ink }}
          >
            {hud.phase === 'paused' ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
        )}

        {!isSandbox && (
          <button
            type="button"
            onClick={() => onOpenModal('tools')}
            title="Tingkatkan Alat"
            aria-label="Tingkatkan Alat"
            className="flex h-7 w-7 items-center justify-center rounded-xl transition-colors cursor-pointer"
            style={{
              backgroundColor: activeModal === 'tools' ? theme.accentSoftBg : 'transparent',
              color: theme.ink,
            }}
          >
            <Hammer className="h-3.5 w-3.5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenModal('save')}
          title="Simpan & Muat"
          aria-label="Simpan"
          className="flex h-7 w-7 items-center justify-center rounded-xl transition-colors cursor-pointer"
          style={{
            backgroundColor: activeModal === 'save' ? theme.accentSoftBg : 'transparent',
            color: theme.ink,
          }}
        >
          <Save className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => onOpenModal('settings')}
          title="Pengaturan"
          aria-label="Pengaturan"
          className="flex h-7 w-7 items-center justify-center rounded-xl transition-colors cursor-pointer"
          style={{
            backgroundColor: activeModal === 'settings' ? theme.accentSoftBg : 'transparent',
            color: theme.ink,
          }}
        >
          <Settings className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
