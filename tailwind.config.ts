import type { Config } from 'tailwindcss';
import { bodaTailwindPreset } from './packages/tokens/src/tailwind-preset';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  presets: [bodaTailwindPreset as Config],
  theme: {
    extend: {},
  },
  plugins: [],
} satisfies Config;
