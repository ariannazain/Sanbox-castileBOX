import {
  Activity,
  Anchor,
  ArrowDown,
  ArrowUp,
  Bell,
  CloudFog,
  CloudLightning,
  CloudRain,
  Coins,
  FastForward,
  Flower2,
  Hammer,
  Leaf,
  Mountain,
  Pause,
  Play,
  Save,
  Settings,
  Shield,
  Snowflake,
  Star,
  Sun,
  SunMedium,
  Trash2,
  Waves,
  Wind,
  Wrench,
} from 'lucide-react';
import {
  SCENARIO_LABELS,
  SEA_STATE_LABELS,
  SEASON_LABELS,
  WAVE_POWER_LABELS,
  WEATHER_LABELS,
  type ActiveSeaState,
  type ActiveWavePower,
  type EnvironmentScenario,
  type HudSnapshot,
  type Season,
  type WeatherMode,
} from '../game/types';

interface FrostpunkHudProps {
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

const SEASON_ICON: Record<Season, typeof Sun> = {
  spring: Flower2,
  summer: Sun,
  autumn: Leaf,
  winter: Snowflake,
};

const WEATHER_ICON: Record<WeatherMode, typeof Sun> = {
  clear: SunMedium,
  windy: Wind,
  fog: CloudFog,
  rain: CloudRain,
  storm: CloudLightning,
};

const SEA_LEVEL_PCT: Record<ActiveSeaState, number> = {
  calm: 30,
  moderate: 62,
  high: 94,
};

const WAVE_LEVEL_TICKS: Record<ActiveWavePower, number> = {
  gentle: 1,
  normal: 2,
  strong: 3,
  storm: 4,
};

const SCENARIO_STYLE: Record<EnvironmentScenario, string> = {
  normal: 'text-sky-200/90',
  low_tide: 'text-amber-300',
  high_tide: 'text-cyan-300',
  flood: 'text-sky-300',
  tsunami: 'text-rose-300',
  earthquake: 'text-orange-300',
};

function FiligreeCorner({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 46 38"
      className={`pointer-events-none hidden h-9 w-11 shrink-0 text-slate-200/45 lg:block ${flip ? '-scale-x-100' : ''}`}
      fill="none"
    >
      <path d="M2 2C18 2 22 18 38 18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M2 8C14 8 15 26 30 28C36 29 41 24 44 19" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      <path d="M10 4C12 10 8 14 4 15" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="38" cy="18" r="1.4" fill="currentColor" />
      <circle cx="29" cy="27.5" r="1.2" fill="currentColor" />
    </svg>
  );
}

export default function FrostpunkHud({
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
}: FrostpunkHudProps) {
  const SeasonIcon = SEASON_ICON[hud.season];
  const WeatherIcon = WEATHER_ICON[hud.weatherMode];
  const temp = hud.ambientTempC;
  const isCold = temp <= 10;
  const isHot = temp >= 28;
  const tempColor = isCold
    ? 'text-sky-200'
    : isHot
      ? 'text-amber-100'
      : 'text-slate-50';
  const dialGlow = isCold
    ? 'from-sky-400/25 via-slate-800/85 to-slate-950/95 ring-sky-300/40'
    : isHot
      ? 'from-amber-400/20 via-slate-800/85 to-slate-950/95 ring-amber-200/35'
      : 'from-cyan-300/18 via-slate-800/85 to-slate-950/95 ring-slate-200/35';
  const clockPct = (hud.clockMinutes % 1440) / 1440;
  const ringDash = 188.5;
  const seaPct = SEA_LEVEL_PCT[hud.activeSeaState];
  const waveTicks = WAVE_LEVEL_TICKS[hud.activeWavePower];
  const windPct = Math.round(Math.min(100, Math.max(0, hud.windStrength * 100)));
  const humPct = Math.round(Math.min(100, Math.max(0, hud.humidity * 100)));
  const TideArrow = hud.tidePhase === 'falling' ? ArrowDown : hud.tidePhase === 'rising' ? ArrowUp : null;

  return (
    <header
      aria-label="Panel Atmosfer dan Status"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col items-center px-2 pt-2"
    >
      <div className="pointer-events-auto relative flex max-w-full items-center justify-center">
        <FiligreeCorner />

        {/* Left Steel Wing: Mode, Resource, Musim, Waktu Hari */}
        <div className="flex h-[48px] sm:h-[54px] items-center gap-1 sm:gap-1.5 rounded-l-2xl border border-r-0 border-slate-300/28 bg-gradient-to-b from-[#1f2933]/92 via-[#151c24]/92 to-[#0f151b]/95 px-1.5 pr-3 sm:px-2.5 sm:pr-4 shadow-[0_8px_24px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md">
          {/* Compact Mode Toggle (Icon-First) */}
          <div className="flex items-center rounded-lg border border-slate-400/25 bg-black/35 p-0.5">
            <button
              type="button"
              onClick={() => onSetMode('sandbox')}
              title="Mode Sandbox Bebas"
              aria-label="Mode Sandbox"
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                isSandbox
                  ? 'bg-sky-600/90 text-white shadow-inner'
                  : 'text-slate-300/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Star className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSetMode('defense')}
              title="Mode Bertahan"
              aria-label="Mode Bertahan"
              className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                !isSandbox
                  ? 'bg-amber-600/90 text-white shadow-inner'
                  : 'text-slate-300/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Built count or defense resources */}
          <div
            className="hidden h-8 items-center gap-2 rounded-lg border border-slate-400/20 bg-black/30 px-2 text-xs font-bold tabular-nums text-slate-100 sm:flex"
            title={
              isSandbox
                ? `${hud.builtCount} bangunan & hiasan terpasang`
                : `Kastil ${hud.keepHp} · Koin ${hud.coins} · Gelombang ${hud.wave}`
            }
          >
            {isSandbox ? (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-300" />
                {hud.builtCount}
              </span>
            ) : (
              <>
                <span className="flex items-center gap-0.5 text-emerald-300">
                  <Shield className="h-3 w-3" />
                  {hud.keepHp}
                </span>
                <span className="flex items-center gap-0.5 text-amber-300">
                  <Coins className="h-3 w-3" />
                  {hud.coins}
                </span>
                <span className="flex items-center gap-0.5 text-sky-300">
                  <Waves className="h-3 w-3" />
                  {hud.wave}
                </span>
              </>
            )}
          </div>

          <div className="hidden h-7 w-px bg-slate-300/18 sm:block" />

          {/* Musim Gauge */}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`Musim: ${SEASON_LABELS[hud.season]} (klik untuk ubah)`}
            aria-label={`Musim ${SEASON_LABELS[hud.season]}`}
            className="hidden h-9 flex-col items-center justify-center rounded-lg px-2 transition-colors hover:bg-white/10 sm:flex cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-100">
              <SeasonIcon className={`h-3.5 w-3.5 ${hud.season === 'winter' ? 'text-sky-300' : hud.season === 'summer' ? 'text-amber-300' : hud.season === 'autumn' ? 'text-orange-300' : 'text-pink-300'}`} />
              <span>{SEASON_LABELS[hud.season]}</span>
            </div>
            <div className="mt-1 h-[2.5px] w-11 overflow-hidden rounded-full bg-slate-700/90">
              <div
                className={`h-full rounded-full ${hud.season === 'winter' ? 'bg-sky-300' : hud.season === 'summer' ? 'bg-amber-300' : hud.season === 'autumn' ? 'bg-orange-400' : 'bg-pink-300'}`}
                style={{ width: hud.season === 'summer' ? '92%' : hud.season === 'spring' ? '64%' : hud.season === 'autumn' ? '44%' : '22%' }}
              />
            </div>
          </button>

          {/* Waktu Hari + Speed Controls (Frostpunk || > >>) */}
          <div className="flex items-center gap-1 rounded-lg border border-slate-400/20 bg-black/30 px-1.5 py-1">
            <div className="hidden items-center gap-0.5 md:flex">
              <button
                type="button"
                onClick={() => onSetTimeSpeed(0)}
                title="Jeda Waktu"
                aria-label="Jeda Waktu"
                className={`flex h-6 w-6 items-center justify-center rounded cursor-pointer ${
                  hud.timeSpeed === 0 || !hud.autoTimeCycle
                    ? 'bg-slate-200 text-slate-900'
                    : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Pause className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onSetTimeSpeed(1)}
                title="Kecepatan Normal (1x)"
                aria-label="Waktu 1x"
                className={`flex h-6 w-6 items-center justify-center rounded cursor-pointer ${
                  hud.autoTimeCycle && hud.timeSpeed === 1
                    ? 'bg-slate-200 text-slate-900'
                    : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Play className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => onSetTimeSpeed(3)}
                title="Percepat Waktu (3x)"
                aria-label="Waktu 3x"
                className={`flex h-6 w-6 items-center justify-center rounded cursor-pointer ${
                  hud.autoTimeCycle && hud.timeSpeed === 3
                    ? 'bg-sky-300 text-slate-950'
                    : 'text-slate-300/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <FastForward className="h-3 w-3" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onOpenModal('mood')}
              title={`Hari ${hud.dayCount} · Jam ${hud.clockText}`}
              aria-label={`H${hud.dayCount} ${hud.clockText}`}
              className="flex items-center gap-1 rounded px-1.5 text-[11px] font-bold tracking-wide text-slate-100 tabular-nums hover:bg-white/10 cursor-pointer"
            >
              <span className="text-[10px] font-semibold text-sky-200/80">H{hud.dayCount}</span>
              <span>{hud.clockText}</span>
            </button>
          </div>
        </div>

        {/* Center Circular Frostpunk Temperature Dial */}
        <button
          type="button"
          onClick={() => onOpenModal('mood')}
          title={`Suhu ${temp}°C · ${SEASON_LABELS[hud.season]} · ${WEATHER_LABELS[hud.weatherMode]} · ${hud.clockText} (klik untuk Suasana)`}
          aria-label={`Suhu ${temp} derajat, buka Suasana`}
          className={`relative z-10 -mx-2 sm:-mx-2.5 flex h-[56px] w-[56px] sm:h-[68px] sm:w-[68px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b ring-2 shadow-[0_6px_22px_rgba(0,0,0,0.55),inset_0_0_16px_rgba(186,230,253,0.18)] transition-transform hover:scale-105 cursor-pointer ${dialGlow}`}
        >
          <svg viewBox="0 0 68 68" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
            <circle cx="34" cy="34" r="30" fill="none" stroke="rgba(226,232,240,0.18)" strokeWidth="2.2" />
            <circle
              cx="34"
              cy="34"
              r="30"
              fill="none"
              stroke={isCold ? '#7dd3fc' : isHot ? '#fcd34d' : '#bae6fd'}
              strokeWidth="2.4"
              strokeDasharray={ringDash}
              strokeDashoffset={ringDash * (1 - clockPct)}
              strokeLinecap="round"
            />
          </svg>
          <div className="flex flex-col items-center leading-none">
            <span className={`font-display text-[18px] sm:text-[22px] font-bold tracking-tight tabular-nums ${tempColor}`}>
              {temp}°
            </span>
            <span className="mt-0.5 flex items-center gap-0.5 text-[9px] font-semibold uppercase tracking-widest text-slate-300/80">
              <WeatherIcon className="h-2.5 w-2.5" />
            </span>
          </div>
        </button>

        {/* Right Steel Wing: Kondisi Laut, Kekuatan Ombak, Cuaca, Kondisi Alam + Utility Icons */}
        <div className="flex h-[48px] sm:h-[54px] items-center gap-1 sm:gap-1.5 rounded-r-2xl border border-l-0 border-slate-300/28 bg-gradient-to-b from-[#1f2933]/92 via-[#151c24]/92 to-[#0f151b]/95 px-1.5 pl-3 sm:px-2.5 sm:pl-4 shadow-[0_8px_24px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md">
          {/* Kondisi Laut Gauge */}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`Kondisi Laut: ${SEA_STATE_LABELS[hud.activeSeaState]}${hud.tidePhase !== 'slack' ? ` (${hud.tidePhase === 'falling' ? 'Surut' : 'Pasang'})` : ''}`}
            aria-label={`Laut ${SEA_STATE_LABELS[hud.activeSeaState]}`}
            className="hidden h-9 flex-col items-center justify-center rounded-lg px-1.5 transition-colors hover:bg-white/10 md:flex cursor-pointer"
          >
            <div className="flex items-center gap-0.5 text-cyan-200">
              <Anchor className="h-3.5 w-3.5" />
              {TideArrow && <TideArrow className={`h-3 w-3 ${hud.tidePhase === 'falling' ? 'text-amber-300' : 'text-cyan-300'}`} />}
            </div>
            <div className="mt-1 h-[2.5px] w-9 overflow-hidden rounded-full bg-slate-700/90">
              <div className="h-full rounded-full bg-cyan-300" style={{ width: `${seaPct}%` }} />
            </div>
          </button>

          {/* Kekuatan Ombak Gauge */}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`Kekuatan Ombak: ${WAVE_POWER_LABELS[hud.activeWavePower]}`}
            aria-label={`Ombak ${WAVE_POWER_LABELS[hud.activeWavePower]}`}
            className="hidden h-9 flex-col items-center justify-center rounded-lg px-1.5 transition-colors hover:bg-white/10 md:flex cursor-pointer"
          >
            <Waves className="h-3.5 w-3.5 text-sky-200" />
            <div className="mt-1 flex items-end gap-[2px]">
              {[1, 2, 3, 4].map((t) => (
                <span
                  key={t}
                  className={`w-[5px] rounded-[1px] ${t <= waveTicks ? (waveTicks >= 4 ? 'bg-rose-300' : 'bg-sky-300') : 'bg-slate-700/90'}`}
                  style={{ height: `${2.5 + t * 1.1}px` }}
                />
              ))}
            </div>
          </button>

          {/* Cuaca Atmosfer Gauge */}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`Cuaca: ${WEATHER_LABELS[hud.weatherMode]} · Angin ${windPct}% · Lembap ${humPct}%`}
            aria-label={`Cuaca ${WEATHER_LABELS[hud.weatherMode]}`}
            className="hidden h-9 flex-col items-center justify-center rounded-lg px-1.5 transition-colors hover:bg-white/10 sm:flex cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[10px] font-bold text-slate-100 tabular-nums">
              <WeatherIcon className="h-3.5 w-3.5 text-sky-200" />
              <span>{windPct}%</span>
            </div>
            <div className="mt-1 h-[2.5px] w-9 overflow-hidden rounded-full bg-slate-700/90">
              <div className="h-full rounded-full bg-teal-300" style={{ width: `${humPct}%` }} />
            </div>
          </button>

          {/* Kondisi Alam (Scenario) Icon */}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title={`Kondisi Alam: ${SCENARIO_LABELS[hud.scenario]}`}
            aria-label={`Kondisi Alam ${SCENARIO_LABELS[hud.scenario]}`}
            className={`hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-black/30 transition-colors hover:bg-white/10 lg:flex cursor-pointer ${SCENARIO_STYLE[hud.scenario]}`}
          >
            {hud.scenario === 'earthquake' ? (
              <Activity className="h-3.5 w-3.5" />
            ) : (
              <Mountain className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="hidden h-7 w-px bg-slate-300/18 sm:block" />

          {/* Contextual Actions (Icon-first with crisp tooltips) */}
          {hud.debrisCount > 0 && (
            <button
              type="button"
              onClick={onClearTrash}
              title={`Bersihkan ${hud.debrisCount} sampah & puing`}
              aria-label={`Bersihkan sampah ${hud.debrisCount}`}
              className="flex h-8 items-center gap-1 rounded-lg bg-amber-600/90 px-2 text-[11px] font-bold text-white shadow hover:bg-amber-500 cursor-pointer"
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
                title="Pulihkan semua bangunan & pasir"
                aria-label="Pulihkan"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/90 text-white shadow hover:bg-emerald-500 cursor-pointer"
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
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white shadow hover:bg-sky-500 cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onTogglePause}
              title={hud.phase === 'paused' ? 'Lanjutkan' : 'Jeda'}
              aria-label={hud.phase === 'paused' ? 'Lanjut' : 'Jeda'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300/25 bg-black/35 text-slate-100 hover:bg-white/10 cursor-pointer"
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
              className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-black/30 text-slate-200 transition-colors hover:bg-white/15 cursor-pointer ${
                activeModal === 'tools' ? 'ring-2 ring-sky-400 text-white' : ''
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onOpenModal('mood')}
            title="Suasana, Cuaca, Laut & Matahari"
            aria-label="Suasana"
            className={`hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-black/30 text-slate-200 transition-colors hover:bg-white/15 sm:flex cursor-pointer ${
              activeModal === 'mood' ? 'ring-2 ring-sky-400 text-white' : ''
            }`}
          >
            <SunMedium className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('save')}
            title="Simpan & Muat Diorama"
            aria-label="Simpan"
            className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-black/30 text-slate-200 transition-colors hover:bg-white/15 cursor-pointer ${
              activeModal === 'save' ? 'ring-2 ring-sky-400 text-white' : ''
            }`}
          >
            <Save className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('settings')}
            title="Pengaturan & Grafis"
            aria-label="Pengaturan"
            className={`flex h-8 w-8 items-center justify-center rounded-lg border border-slate-400/20 bg-black/30 text-slate-200 transition-colors hover:bg-white/15 cursor-pointer ${
              activeModal === 'settings' ? 'ring-2 ring-sky-400 text-white' : ''
            }`}
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>

        <FiligreeCorner flip />
      </div>

      {/* Subtle Active Weather Reminder Banner below Frostpunk bar */}
      {hud.activeReminderLabel && (
        <div
          title="Pengingat Waktu & Cuaca"
          className="pointer-events-auto mt-1.5 flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-[#19212b]/90 px-3 py-1 text-[11px] font-semibold text-amber-200 shadow-md backdrop-blur-md"
        >
          <Bell className="h-3 w-3 text-amber-300" />
          <span>{hud.activeReminderLabel}</span>
        </div>
      )}
    </header>
  );
}
