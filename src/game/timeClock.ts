import type { Season, TimeOfDay } from './types';

export const TIME_OF_DAY_DEFAULT_CLOCK: Record<TimeOfDay, number> = {
  morning: 0.29, // 06:57
  noon: 0.52, // 12:28
  sunset: 0.74, // 17:45
  night: 0.92, // 22:04
};

const SEASON_DAYLIGHT: Record<Season, { start: number; end: number; peakElev: number }> = {
  spring: { start: 5.75 / 24, end: 18.25 / 24, peakElev: 0.74 }, // ~12.5h, ~42° peak
  summer: { start: 5.25 / 24, end: 18.85 / 24, peakElev: 0.785 }, // ~13.6h, ~45° peak
  autumn: { start: 6.0 / 24, end: 18.0 / 24, peakElev: 0.68 }, // 12.0h, ~39° peak
  winter: { start: 6.3 / 24, end: 17.85 / 24, peakElev: 0.61 }, // ~11.55h, ~35° peak
};

function normalizeClock(clock: number): number {
  const m = clock % 1;
  return m < 0 ? m + 1 : m;
}

export function getDaylightWindow(season: Season = 'summer'): { start: number; end: number; peakElev: number } {
  return SEASON_DAYLIGHT[season] ?? SEASON_DAYLIGHT.summer;
}

export function clockForTimeOfDay(time: TimeOfDay): number {
  return TIME_OF_DAY_DEFAULT_CLOCK[time];
}

export function getTimeOfDayFromClock(clock: number): TimeOfDay {
  const hour = normalizeClock(clock) * 24;
  if (hour >= 5 && hour < 10.5) return 'morning';
  if (hour >= 10.5 && hour < 16.5) return 'noon';
  if (hour >= 16.5 && hour < 19.5) return 'sunset';
  return 'night';
}

export function formatClockText(clock: number): string {
  const norm = normalizeClock(clock);
  const totalMinutes = Math.floor(norm * 1440) % 1440;
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Normalized solar heating intensity (0 at night/horizon, 1 at peak summer noon) for evaporation & drying. */
export function getSolarHeatFactor(clock: number, season: Season = 'summer'): number {
  const norm = normalizeClock(clock);
  const w = getDaylightWindow(season);
  if (norm <= w.start || norm >= w.end) return 0;
  const dayT = (norm - w.start) / (w.end - w.start);
  const elev = Math.sin(dayT * Math.PI) * w.peakElev;
  return Math.max(0, Math.min(1, Math.sin(elev)));
}

/** True rising/setting Moon arc over a ~24h 50m lunar day (shifts ~50.47 min later per calendar day). */
export function getMoonArcPosition(clock: number, dayCount = 1): [number, number, number] {
  const norm = normalizeClock(clock);
  const dailyLag = (Math.max(1, dayCount) - 1) * (50.47 / 1440);
  // Shift midnight (norm=0) to local transit zenith; moon rises at -0.25 and sets at +0.25 around transit
  const lunarHour = normalizeClock(norm - dailyLag);
  const distFromMidnight = lunarHour > 0.5 ? lunarHour - 1 : lunarHour; // -0.5..+0.5
  const arcT = Math.max(-1, Math.min(1, distFromMidnight / 0.28));
  const elev = Math.cos(arcT * Math.PI * 0.5) * 0.92; // 0 at rise/set horizon -> ~53° peak
  const az = arcT * 1.15;
  const dist = 24;
  return [
    Math.sin(az) * Math.cos(elev) * dist,
    Math.max(0.4, Math.sin(elev) * dist),
    -Math.cos(az) * Math.cos(elev) * dist * 0.52 - 2.5,
  ];
}

export function getSunArcPosition(
  clock: number,
  season: Season = 'summer',
  dayCount = 1,
): [number, number, number] {
  const norm = normalizeClock(clock);
  const w = getDaylightWindow(season);
  if (norm >= w.start && norm <= w.end) {
    const dayT = (norm - w.start) / (w.end - w.start);
    // True horizon touch at sunrise/sunset (elev = 0 -> peakElev -> 0)
    const elev = Math.sin(dayT * Math.PI) * w.peakElev;
    const az = -1.28 + dayT * 2.56;
    const dist = 28;
    return [
      Math.sin(az) * Math.cos(elev) * dist,
      Math.sin(elev) * dist,
      Math.cos(az) * Math.cos(elev) * dist * 0.75 + 6,
    ];
  }
  // Rising/setting moonlight arc aligned with lunar transit behind the diorama (negative Z)
  return getMoonArcPosition(norm, dayCount);
}

