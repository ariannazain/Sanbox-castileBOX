import type { TimeOfDay } from './types';

export const TIME_OF_DAY_DEFAULT_CLOCK: Record<TimeOfDay, number> = {
  morning: 0.29, // 06:57
  noon: 0.52, // 12:28
  sunset: 0.74, // 17:45
  night: 0.92, // 22:04
};

const DAY_START_CLOCK = 5 / 24; // 05:00
const DAY_END_CLOCK = 19.5 / 24; // 19:30

function normalizeClock(clock: number): number {
  const m = clock % 1;
  return m < 0 ? m + 1 : m;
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

export function getSunArcPosition(clock: number): [number, number, number] {
  const norm = normalizeClock(clock);
  if (norm >= DAY_START_CLOCK && norm <= DAY_END_CLOCK) {
    const dayT = (norm - DAY_START_CLOCK) / (DAY_END_CLOCK - DAY_START_CLOCK);
    const elev = 0.14 + Math.sin(dayT * Math.PI) * 0.98;
    const az = -1.2 + dayT * 2.4;
    const dist = 28;
    return [
      Math.sin(az) * Math.cos(elev) * dist,
      Math.sin(elev) * dist,
      Math.cos(az) * Math.cos(elev) * dist * 0.75 + 6,
    ];
  }
  // Soft moonlight arc between 19:30 and 05:00
  const arcPhase = norm * Math.PI * 2;
  return [Math.cos(arcPhase) * 16, 17, -12 + Math.sin(arcPhase) * 6];
}
