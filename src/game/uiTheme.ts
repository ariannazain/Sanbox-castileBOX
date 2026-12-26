import type { TimeOfDay } from './types';

export interface CoastalTheme {
  isDark: boolean;
  /** Primary floating parchment surface (no backdrop-blur over WebGL) */
  surfaceBg: string;
  surfaceBorder: string;
  surfaceShadow: string;
  /** Secondary recessed tray / item tile fill */
  tileBg: string;
  tileBorder: string;
  /** Primary text / icon ink */
  ink: string;
  inkMuted: string;
  /** Subtle divider line */
  divider: string;
  /** Interactive button idle background */
  chipIdleBg: string;
  chipIdleHoverBg: string;
  /** Primary accent — Sandcastle sky-blue (#1b82d1) in daylight, warm lantern shades at dusk/night */
  accentBg: string;
  accentText: string;
  accentSoftBg: string;
  /** Ink-black utility accent */
  darkBtnBg: string;
  /** Background fill behind the canvas mount */
  stageBg: string;
  /** Radial wheel wedge fill & stroke */
  wheelBg: string;
  wheelHoverBg: string;
  wheelActiveBg: string;
  wheelStroke: string;
  wheelActiveStroke: string;
}

export const COASTAL_THEMES: Record<TimeOfDay, CoastalTheme> = {
  morning: {
    isDark: false,
    surfaceBg: 'rgba(244, 236, 211, 0.96)',
    surfaceBorder: 'rgba(182, 164, 126, 0.72)',
    surfaceShadow: '0 4px 0 rgba(90, 72, 42, 0.14), 0 10px 24px rgba(56, 42, 22, 0.16)',
    tileBg: '#fbf6e7',
    tileBorder: '#dfd3b2',
    ink: '#1f1a13',
    inkMuted: '#5e5341',
    divider: 'rgba(110, 92, 60, 0.22)',
    chipIdleBg: 'rgba(92, 76, 48, 0.08)',
    chipIdleHoverBg: 'rgba(92, 76, 48, 0.15)',
    accentBg: '#1b82d1',
    accentText: '#ffffff',
    accentSoftBg: 'rgba(27, 130, 209, 0.16)',
    darkBtnBg: '#141311',
    stageBg: '#ebe1c8',
    wheelBg: 'rgba(244, 236, 211, 0.95)',
    wheelHoverBg: 'rgba(27, 130, 209, 0.22)',
    wheelActiveBg: 'rgba(27, 130, 209, 0.92)',
    wheelStroke: 'rgba(110, 92, 60, 0.25)',
    wheelActiveStroke: '#1b82d1',
  },
  noon: {
    isDark: false,
    surfaceBg: 'rgba(243, 235, 210, 0.96)',
    surfaceBorder: 'rgba(180, 164, 128, 0.72)',
    surfaceShadow: '0 4px 0 rgba(78, 66, 42, 0.14), 0 10px 24px rgba(32, 34, 30, 0.16)',
    tileBg: '#faf5e6',
    tileBorder: '#dfd3b2',
    ink: '#1c1812',
    inkMuted: '#5b5140',
    divider: 'rgba(96, 84, 58, 0.20)',
    chipIdleBg: 'rgba(66, 56, 38, 0.08)',
    chipIdleHoverBg: 'rgba(66, 56, 38, 0.15)',
    accentBg: '#1b82d1',
    accentText: '#ffffff',
    accentSoftBg: 'rgba(27, 130, 209, 0.15)',
    darkBtnBg: '#141311',
    stageBg: '#e2e5da',
    wheelBg: 'rgba(243, 235, 210, 0.95)',
    wheelHoverBg: 'rgba(27, 130, 209, 0.22)',
    wheelActiveBg: 'rgba(27, 130, 209, 0.92)',
    wheelStroke: 'rgba(96, 84, 58, 0.22)',
    wheelActiveStroke: '#1b82d1',
  },
  sunset: {
    isDark: true,
    surfaceBg: 'rgba(44, 32, 34, 0.94)',
    surfaceBorder: 'rgba(240, 206, 164, 0.28)',
    surfaceShadow: '0 4px 0 rgba(18, 10, 12, 0.32), 0 12px 26px rgba(14, 8, 10, 0.36)',
    tileBg: 'rgba(62, 46, 44, 0.92)',
    tileBorder: 'rgba(240, 206, 164, 0.24)',
    ink: '#fcf3e5',
    inkMuted: '#dfcab2',
    divider: 'rgba(240, 206, 164, 0.20)',
    chipIdleBg: 'rgba(255, 232, 204, 0.10)',
    chipIdleHoverBg: 'rgba(255, 232, 204, 0.18)',
    accentBg: '#e57a44',
    accentText: '#1e120c',
    accentSoftBg: 'rgba(229, 122, 68, 0.24)',
    darkBtnBg: '#141311',
    stageBg: '#3e2934',
    wheelBg: 'rgba(44, 32, 34, 0.92)',
    wheelHoverBg: 'rgba(229, 122, 68, 0.32)',
    wheelActiveBg: 'rgba(229, 122, 68, 0.92)',
    wheelStroke: 'rgba(240, 206, 164, 0.24)',
    wheelActiveStroke: '#f3aa7e',
  },
  night: {
    isDark: true,
    surfaceBg: 'rgba(24, 30, 42, 0.94)',
    surfaceBorder: 'rgba(190, 212, 240, 0.24)',
    surfaceShadow: '0 4px 0 rgba(8, 12, 20, 0.42), 0 12px 28px rgba(6, 10, 18, 0.46)',
    tileBg: 'rgba(34, 42, 58, 0.92)',
    tileBorder: 'rgba(190, 212, 240, 0.20)',
    ink: '#f1f5fb',
    inkMuted: '#b0c3dc',
    divider: 'rgba(190, 212, 240, 0.18)',
    chipIdleBg: 'rgba(190, 212, 240, 0.10)',
    chipIdleHoverBg: 'rgba(190, 212, 240, 0.19)',
    accentBg: '#3b9be8',
    accentText: '#0a1626',
    accentSoftBg: 'rgba(59, 155, 232, 0.24)',
    darkBtnBg: '#111316',
    stageBg: '#162235',
    wheelBg: 'rgba(24, 30, 42, 0.93)',
    wheelHoverBg: 'rgba(59, 155, 232, 0.30)',
    wheelActiveBg: 'rgba(59, 155, 232, 0.92)',
    wheelStroke: 'rgba(190, 212, 240, 0.22)',
    wheelActiveStroke: '#88c4f4',
  },
};

export function getCoastalTheme(timeOfDay: TimeOfDay): CoastalTheme {
  return COASTAL_THEMES[timeOfDay] ?? COASTAL_THEMES.noon;
}
