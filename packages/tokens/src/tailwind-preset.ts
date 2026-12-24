import type { Config } from 'tailwindcss';
import {
  lightSemantic,
  motion,
  primitiveColors,
  radii,
  shadows,
  spacing,
  typography,
} from './tokens';

const spacingScale = Object.fromEntries(
  Object.entries(spacing).map(([k, v]) => [k, `${v}px`]),
);

const radiusScale = {
  sm: `${radii.sm}px`,
  md: `${radii.md}px`,
  lg: `${radii.lg}px`,
  xl: `${radii.xl}px`,
  pill: `${radii.pill}px`,
  full: `${radii.full}px`,
};

const fontSizeScale = Object.fromEntries(
  Object.entries(typography.size).map(([k, v]) => [k, [`${v}px`, { lineHeight: '1.4' }] as [string, { lineHeight: string }]]),
) as Record<string, [string, { lineHeight: string }]>;

export const bodaTailwindPreset = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: lightSemantic.primary,
          muted: lightSemantic.primaryMuted,
          soft: lightSemantic.primarySoft,
        },
        onPrimary: lightSemantic.onPrimary,
        ink: {
          DEFAULT: lightSemantic.ink,
          sidebar: lightSemantic.sidebar,
          deep: lightSemantic.sidebarDeep,
          mid: lightSemantic.sidebarMid,
        },
        surface: {
          DEFAULT: lightSemantic.surface,
          admin: lightSemantic.surfaceAdmin,
          elevated: lightSemantic.surfaceElevated,
        },
        border: {
          DEFAULT: lightSemantic.border,
          input: lightSemantic.borderInput,
        },
        text: {
          DEFAULT: lightSemantic.text,
          muted: lightSemantic.textMuted,
        },
        success: {
          DEFAULT: lightSemantic.success,
          bg: lightSemantic.successBg,
        },
        warning: {
          DEFAULT: lightSemantic.warning,
          bg: lightSemantic.warningBg,
        },
        danger: {
          DEFAULT: lightSemantic.danger,
          bg: lightSemantic.dangerBg,
          fg: lightSemantic.dangerFg,
        },
        star: lightSemantic.star,
        map: {
          land: lightSemantic.mapLand,
          water: lightSemantic.mapWater,
          park: lightSemantic.mapPark,
          route: lightSemantic.mapRoute,
        },
        neutral: primitiveColors.neutral,
        paper: primitiveColors.paper,
        paperAdmin: primitiveColors.paperAdmin,
      },
      fontFamily: {
        sans: [typography.fontFamily.sans, 'system-ui', 'sans-serif'],
      },
      fontSize: fontSizeScale,
      spacing: spacingScale,
      borderRadius: radiusScale,
      boxShadow: {
        card: shadows.card.css,
        raised: shadows.raised.css,
        sheet: shadows.sheet.css,
        'sos-inner': shadows.sosGlowInner.css,
        'sos-outer': shadows.sosGlowOuter.css,
      },
      transitionDuration: {
        fast: `${motion.fast}ms`,
        normal: `${motion.normal}ms`,
        sos: `${motion.sosHold}ms`,
      },
      transitionTimingFunction: {
        brand: motion.easing,
        sos: motion.sosEasing,
      },
      minHeight: {
        touch: '40px',
      },
      minWidth: {
        touch: '40px',
      },
    },
  },
} satisfies { theme: Config['theme'] };

export default bodaTailwindPreset;
