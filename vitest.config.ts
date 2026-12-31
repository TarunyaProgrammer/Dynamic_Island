import { configDefaults, defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, 'shared'),
      '@core': path.resolve(__dirname, 'packages/core'),
      '@database': path.resolve(__dirname, 'packages/database'),
      '@renderer': path.resolve(__dirname, 'apps/renderer/src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    // The website is a separate package with its own jsdom test setup.
    exclude: [...configDefaults.exclude, 'apps/web/**'],
  },
});
