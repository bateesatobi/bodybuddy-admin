/** Primitive color values — only this package may contain raw hex. */
export const primitiveColors = {
  yellow: {
    100: '#FFF3C4',
    200: '#FFE27A',
    400: '#FFD43B',
    500: '#FFC107',
  },
  star: '#F2A900',
  ink: '#14161A',
  inkSidebar: '#1B1D22',
  inkSidebarDeep: '#101216',
  inkSidebarMid: '#23262D',
  paper: '#FBF8EE',
  paperAdmin: '#F4F1E6',
  card: '#FFFFFF',
  line: '#EEE8D6',
  inputBorder: '#E2DCC8',
  muted: '#5E5E5E',
  mutedSoft: '#6F7280',
  success: '#17794A',
  successBg: '#E6F4EA',
  warning: '#7A5A00',
  warningBg: '#FFF3C4',
  danger: '#E5322D',
  dangerBg: '#FDE8E6',
  dangerFg: '#B3201C',
  sosStart: '#FF7A70',
  sosMid: '#E5322D',
  sosEnd: '#B8201C',
  sosActiveStart: '#C42621',
  sosActiveEnd: '#8F1612',
  mapLand: '#EAEFE4',
  mapWater: '#BFE0F2',
  mapPark: '#D5E8C8',
  mapRoute: '#2F6BFF',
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
    shadowColor: 'rgba(20, 22, 26, 0.06)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 3,
    css: '0 6px 18px rgba(20, 22, 26, 0.06)',
  },
  raised: {
    shadowColor: 'rgba(20, 22, 26, 0.10)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 6,
    css: '0 10px 28px rgba(20, 22, 26, 0.10)',
  },
  sheet: {
    shadowColor: 'rgba(0, 0, 0, 0.10)',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
    css: '0 -8px 24px rgba(0, 0, 0, 0.10)',
  },
  sosGlowInner: {
    shadowColor: 'rgba(229, 50, 45, 0.14)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
    css: '0 0 10px rgba(229, 50, 45, 0.14)',
  },
  sosGlowOuter: {
    shadowColor: 'rgba(229, 50, 45, 0.07)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 6,
    css: '0 0 22px rgba(229, 50, 45, 0.07)',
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
  primary: primitiveColors.yellow[400],
  primaryMuted: primitiveColors.yellow[500],
  primarySoft: primitiveColors.yellow[200],
  onPrimary: primitiveColors.ink,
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
  focusRing: primitiveColors.yellow[500],
  overlay: 'rgba(20, 22, 26, 0.45)',
};

/** Placeholder for a future dark theme — mirrors light keys. */
export const darkSemantic: SemanticColor = {
  ...lightSemantic,
  surface: primitiveColors.ink,
  surfaceAdmin: primitiveColors.inkSidebarDeep,
  surfaceElevated: primitiveColors.inkSidebar,
  text: primitiveColors.paper,
  onInk: primitiveColors.ink,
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
