import type { TimeOfDay } from './types';

export interface CoastalTheme {
  isDark: boolean;
  /** Primary floating surface (no backdrop-blur over WebGL) */
  surfaceBg: string;
  surfaceBorder: string;
  surfaceShadow: string;
  /** Primary text / icon ink */
  ink: string;
  inkMuted: string;
  /** Subtle divider line */
  divider: string;
  /** Interactive button idle background */
  chipIdleBg: string;
  chipIdleHoverBg: string;
  /** Primary accent (warm morning terracotta / crisp coastal teal / amber sunset / lantern blue) */
  accentBg: string;
  accentText: string;
  accentSoftBg: string;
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
    surfaceBg: 'rgba(253, 246, 236, 0.90)',
    surfaceBorder: 'rgba(130, 82, 46, 0.16)',
    surfaceShadow: '0 8px 24px rgba(84, 52, 28, 0.14)',
    ink: '#3a2b20',
    inkMuted: '#7a6350',
    divider: 'rgba(130, 82, 46, 0.14)',
    chipIdleBg: 'rgba(130, 82, 46, 0.07)',
    chipIdleHoverBg: 'rgba(130, 82, 46, 0.13)',
    accentBg: '#c86c44',
    accentText: '#fffaf4',
    accentSoftBg: 'rgba(200, 108, 68, 0.16)',
    stageBg: '#e8ddd0',
    wheelBg: 'rgba(253, 246, 236, 0.88)',
    wheelHoverBg: 'rgba(200, 108, 68, 0.24)',
    wheelActiveBg: 'rgba(200, 108, 68, 0.88)',
    wheelStroke: 'rgba(130, 82, 46, 0.20)',
    wheelActiveStroke: 'rgba(200, 108, 68, 0.95)',
  },
  noon: {
    isDark: false,
    surfaceBg: 'rgba(249, 244, 233, 0.91)',
    surfaceBorder: 'rgba(44, 37, 29, 0.13)',
    surfaceShadow: '0 8px 24px rgba(24, 38, 48, 0.14)',
    ink: '#2c251d',
    inkMuted: '#6a5e4d',
    divider: 'rgba(44, 37, 29, 0.12)',
    chipIdleBg: 'rgba(44, 37, 29, 0.06)',
    chipIdleHoverBg: 'rgba(44, 37, 29, 0.12)',
    accentBg: '#276e8c',
    accentText: '#f8fcfe',
    accentSoftBg: 'rgba(39, 110, 140, 0.15)',
    stageBg: '#d8e3e6',
    wheelBg: 'rgba(249, 244, 233, 0.90)',
    wheelHoverBg: 'rgba(39, 110, 140, 0.22)',
    wheelActiveBg: 'rgba(39, 110, 140, 0.90)',
    wheelStroke: 'rgba(44, 37, 29, 0.16)',
    wheelActiveStroke: 'rgba(39, 110, 140, 0.95)',
  },
  sunset: {
    isDark: true,
    surfaceBg: 'rgba(46, 30, 38, 0.86)',
    surfaceBorder: 'rgba(255, 198, 152, 0.22)',
    surfaceShadow: '0 10px 28px rgba(18, 8, 16, 0.34)',
    ink: '#fdf1e3',
    inkMuted: '#dfc2ab',
    divider: 'rgba(255, 198, 152, 0.16)',
    chipIdleBg: 'rgba(255, 224, 196, 0.10)',
    chipIdleHoverBg: 'rgba(255, 224, 196, 0.18)',
    accentBg: '#e2844b',
    accentText: '#26140c',
    accentSoftBg: 'rgba(226, 132, 75, 0.24)',
    stageBg: '#3e2934',
    wheelBg: 'rgba(46, 30, 38, 0.86)',
    wheelHoverBg: 'rgba(226, 132, 75, 0.34)',
    wheelActiveBg: 'rgba(226, 132, 75, 0.90)',
    wheelStroke: 'rgba(255, 198, 152, 0.22)',
    wheelActiveStroke: 'rgba(255, 214, 178, 0.95)',
  },
  night: {
    isDark: true,
    surfaceBg: 'rgba(19, 28, 44, 0.88)',
    surfaceBorder: 'rgba(168, 203, 245, 0.20)',
    surfaceShadow: '0 10px 28px rgba(6, 10, 20, 0.42)',
    ink: '#eaf0f8',
    inkMuted: '#9db4d0',
    divider: 'rgba(168, 203, 245, 0.16)',
    chipIdleBg: 'rgba(168, 203, 245, 0.10)',
    chipIdleHoverBg: 'rgba(168, 203, 245, 0.19)',
    accentBg: '#67a3e3',
    accentText: '#0d192b',
    accentSoftBg: 'rgba(103, 163, 227, 0.22)',
    stageBg: '#162235',
    wheelBg: 'rgba(19, 28, 44, 0.88)',
    wheelHoverBg: 'rgba(103, 163, 227, 0.30)',
    wheelActiveBg: 'rgba(103, 163, 227, 0.90)',
    wheelStroke: 'rgba(168, 203, 245, 0.20)',
    wheelActiveStroke: 'rgba(196, 222, 250, 0.95)',
  },
};

export function getCoastalTheme(timeOfDay: TimeOfDay): CoastalTheme {
  return COASTAL_THEMES[timeOfDay] ?? COASTAL_THEMES.noon;
}
