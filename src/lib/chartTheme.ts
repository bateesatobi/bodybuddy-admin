import { primitiveColors } from '@boda/tokens';

export const chartColors = {
  primary: primitiveColors.yellow[400],
  ink: primitiveColors.ink,
  muted: primitiveColors.mutedSoft,
  success: primitiveColors.success,
  warning: primitiveColors.warning,
  danger: primitiveColors.danger,
  route: primitiveColors.mapRoute,
  segments: [
    primitiveColors.yellow[400],
    primitiveColors.success,
    primitiveColors.mapRoute,
    primitiveColors.warning,
    primitiveColors.danger,
  ],
};
