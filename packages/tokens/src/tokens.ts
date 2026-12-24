/** Primitive color values — only this package may contain raw hex. */
export const primitiveColors = {
  neutral: {
    50: '#F0F2F5',
    100: '#E7FCEB',
    200: '#E9EDEF',
    300: '#D1D7DB',
    700: '#3B4A54',
    900: '#111B21',
  },
  whatsappGreen: '#25D366',
  whatsappPrimary: '#008069',
  whatsappPrimaryHover: '#017561',
  whatsappMint: '#D9FDD3',
  whatsappTeal: '#00A884',
  star: '#00A884',
  ink: '#111B21',
  inkSidebar: '#075E54',
  inkSidebarDeep: '#054640',
  inkSidebarMid: '#128C7E',
  paper: '#F0F2F5',
  paperAdmin: '#F0F2F5',
  card: '#FFFFFF',
  line: '#E9EDEF',
  inputBorder: '#D1D7DB',
  muted: '#54656F',
  mutedSoft: '#667781',
  success: '#00A884',
  successBg: '#E7FCEB',
  warning: '#B45309',
  warningBg: '#FFF3E0',
  danger: '#EA0038',
  dangerBg: '#FDE8ED',
  dangerFg: '#B8002C',
  sosStart: '#FF4D6D',
  sosMid: '#EA0038',
  sosEnd: '#B8002C',
  sosActiveStart: '#C90030',
  sosActiveEnd: '#8E0022',
  mapLand: '#EEF3F1',
  mapWater: '#CBE6F5',
  mapPark: '#D9FDD3',
  mapRoute: '#00A884',
  white: '#FFFFFF',
  black: '#111B21',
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
    shadowColor: 'rgba(17, 27, 33, 0.07)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 1,
    shadowRadius: 18,
    elevation: 3,
    css: '0 6px 18px rgba(17, 27, 33, 0.07)',
  },
  raised: {
    shadowColor: 'rgba(17, 27, 33, 0.14)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 6,
    css: '0 10px 28px rgba(17, 27, 33, 0.14)',
  },
  sheet: {
    shadowColor: 'rgba(17, 27, 33, 0.14)',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 8,
    css: '0 -8px 24px rgba(17, 27, 33, 0.14)',
  },
  sosGlowInner: {
    shadowColor: 'rgba(234, 0, 56, 0.18)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 4,
    css: '0 0 10px rgba(234, 0, 56, 0.18)',
  },
  sosGlowOuter: {
    shadowColor: 'rgba(234, 0, 56, 0.1)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 22,
    elevation: 6,
    css: '0 0 22px rgba(234, 0, 56, 0.1)',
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
  primary: primitiveColors.whatsappPrimary,
  primaryMuted: primitiveColors.whatsappPrimaryHover,
  primarySoft: primitiveColors.whatsappMint,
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
  focusRing: primitiveColors.whatsappTeal,
  overlay: 'rgba(17, 27, 33, 0.5)',
};

/** Placeholder for a future dark theme — mirrors light keys. */
export const darkSemantic: SemanticColor = {
  ...lightSemantic,
  primary: primitiveColors.whatsappTeal,
  primaryMuted: primitiveColors.whatsappPrimary,
  primarySoft: primitiveColors.inkSidebarDeep,
  onPrimary: primitiveColors.white,
  surface: primitiveColors.ink,
  surfaceAdmin: primitiveColors.ink,
  surfaceElevated: primitiveColors.neutral[700],
  text: primitiveColors.white,
  onInk: primitiveColors.white,
  border: primitiveColors.neutral[700],
  borderInput: primitiveColors.neutral[700],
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
