/** Primitive color values — only this package may contain raw hex. */
export const primitiveColors = {
  neutral: {
    50: '#F6F6F6',
    100: '#EEEEEE',
    200: '#E2E2E2',
    300: '#CBCBCB',
    700: '#262626',
    900: '#000000',
  },
  star: '#000000',
  ink: '#000000',
  inkSidebar: '#0D0D0D',
  inkSidebarDeep: '#000000',
  inkSidebarMid: '#1F1F1F',
  paper: '#F6F6F6',
  paperAdmin: '#F6F6F6',
  card: '#FFFFFF',
  line: '#E2E2E2',
  inputBorder: '#CBCBCB',
  muted: '#545454',
  mutedSoft: '#6B6B6B',
  success: '#05944F',
  successBg: '#E6F4EE',
  warning: '#995400',
  warningBg: '#FFF0E0',
  danger: '#E11900',
  dangerBg: '#FDEAE7',
  dangerFg: '#AB1300',
  sosStart: '#FF5A4E',
  sosMid: '#E11900',
  sosEnd: '#AB1300',
  sosActiveStart: '#C91700',
  sosActiveEnd: '#8C1000',
  mapLand: '#F0F0F0',
  mapWater: '#D2E4F5',
  mapPark: '#DCEAD7',
  mapRoute: '#276EF1',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const typography = {
  fontFamily: {
    sans: 'Inter',
    mono: 'Inter',
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  size: {
    xs: 11,
    sm: 12,
    md: 13,
    base: 14,
    lg: 16,
    xl: 17,
    '2xl': 22,
    '3xl': 26,
    '4xl': 34,
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.4,
    relaxed: 1.5,
  },
} as const;

export const spacing = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  14: 56,
} as const;

export const radii = {
  sm: 12,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 99,
  full: 9999,
} as const;

export const shadows = {
  card: {
    shadowColor: 'rgba(0, 0, 0, 0.06)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 3,
    css: '0 6px 18px rgba(0, 0, 0, 0.06)',
  },
  raised: {
    shadowColor: 'rgba(0, 0, 0, 0.12)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 6,
    css: '0 10px 28px rgba(0, 0, 0, 0.12)',
  },
  sheet: {
    shadowColor: 'rgba(0, 0, 0, 0.12)',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
    css: '0 -8px 24px rgba(0, 0, 0, 0.12)',
  },
  sosGlowInner: {
    shadowColor: 'rgba(225, 25, 0, 0.16)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
    css: '0 0 10px rgba(225, 25, 0, 0.16)',
  },
  sosGlowOuter: {
    shadowColor: 'rgba(225, 25, 0, 0.08)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 6,
    css: '0 0 22px rgba(225, 25, 0, 0.08)',
  },
} as const;

export const motion = {
  fast: 150,
  normal: 200,
  sosHold: 3000,
  easing: 'ease-out',
  sosEasing: 'linear',
} as const;

export type SemanticColor = {
  primary: string;
  primaryMuted: string;
  primarySoft: string;
  onPrimary: string;
  ink: string;
  onInk: string;
  surface: string;
  surfaceAdmin: string;
  surfaceElevated: string;
  border: string;
  borderInput: string;
  text: string;
  textMuted: string;
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  dangerFg: string;
  star: string;
  sosGradient: readonly [string, string, string];
  sosActiveBg: readonly [string, string];
  mapLand: string;
  mapWater: string;
  mapPark: string;
  mapRoute: string;
  sidebar: string;
  sidebarDeep: string;
  sidebarMid: string;
  focusRing: string;
  overlay: string;
};

export const lightSemantic: SemanticColor = {
  primary: primitiveColors.black,
  primaryMuted: primitiveColors.neutral[700],
  primarySoft: primitiveColors.neutral[100],
  onPrimary: primitiveColors.white,
  ink: primitiveColors.ink,
  onInk: primitiveColors.white,
  surface: primitiveColors.paper,
  surfaceAdmin: primitiveColors.paperAdmin,
  surfaceElevated: primitiveColors.card,
  border: primitiveColors.line,
  borderInput: primitiveColors.inputBorder,
  text: primitiveColors.ink,
  textMuted: primitiveColors.muted,
  success: primitiveColors.success,
  successBg: primitiveColors.successBg,
  warning: primitiveColors.warning,
  warningBg: primitiveColors.warningBg,
  danger: primitiveColors.danger,
  dangerBg: primitiveColors.dangerBg,
  dangerFg: primitiveColors.dangerFg,
  star: primitiveColors.star,
  sosGradient: [
    primitiveColors.sosStart,
    primitiveColors.sosMid,
    primitiveColors.sosEnd,
  ],
  sosActiveBg: [primitiveColors.sosActiveStart, primitiveColors.sosActiveEnd],
  mapLand: primitiveColors.mapLand,
  mapWater: primitiveColors.mapWater,
  mapPark: primitiveColors.mapPark,
  mapRoute: primitiveColors.mapRoute,
  sidebar: primitiveColors.inkSidebar,
  sidebarDeep: primitiveColors.inkSidebarDeep,
  sidebarMid: primitiveColors.inkSidebarMid,
  focusRing: primitiveColors.mapRoute,
  overlay: 'rgba(0, 0, 0, 0.5)',
};

/** Placeholder for a future dark theme — mirrors light keys. */
export const darkSemantic: SemanticColor = {
  ...lightSemantic,
  primary: primitiveColors.white,
  primaryMuted: primitiveColors.neutral[200],
  primarySoft: primitiveColors.inkSidebarMid,
  onPrimary: primitiveColors.black,
  surface: primitiveColors.black,
  surfaceAdmin: primitiveColors.inkSidebarDeep,
  surfaceElevated: primitiveColors.inkSidebar,
  text: primitiveColors.white,
  onInk: primitiveColors.black,
  border: primitiveColors.inkSidebarMid,
  borderInput: primitiveColors.inkSidebarMid,
};

export const themes = {
  light: lightSemantic,
  dark: darkSemantic,
} as const;

export type ThemeName = keyof typeof themes;

export const tokens = {
  primitive: primitiveColors,
  color: lightSemantic,
  typography,
  spacing,
  radii,
  shadows,
  motion,
  themes,
} as const;

export type Tokens = typeof tokens;
