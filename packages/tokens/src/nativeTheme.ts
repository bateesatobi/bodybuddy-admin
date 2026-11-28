import { radii, shadows, spacing, themes, typography, motion } from './tokens';

export const nativeTheme = {
  colors: themes.light,
  spacing,
  radii,
  shadows,
  typography,
  motion,
  touchTarget: 48,
} as const;

export type NativeTheme = typeof nativeTheme;
