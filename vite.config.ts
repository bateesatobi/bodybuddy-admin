import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@boda/tokens': path.resolve(__dirname, './packages/tokens/src'),
      '@boda/assets': path.resolve(__dirname, './packages/assets/src'),
      '@boda/types': path.resolve(__dirname, './packages/types/src'),
      '@boda/mock': path.resolve(__dirname, './packages/mock/src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/v1': {
        target: 'https://bodybuddy-wdsy.onrender.com',
        changeOrigin: true,
        secure: true,
      },
    },
  },
});

