import { primitiveColors } from '@boda/tokens';

export const chartColors = {
  primary: primitiveColors.ink,
  ink: primitiveColors.ink,
  muted: primitiveColors.mutedSoft,
  success: primitiveColors.success,
  warning: primitiveColors.warning,
  danger: primitiveColors.danger,
  route: primitiveColors.mapRoute,
  segments: [
    primitiveColors.ink,
    primitiveColors.mapRoute,
    primitiveColors.success,
    primitiveColors.warning,
    primitiveColors.danger,
  ],
};
