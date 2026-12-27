import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
  resolve: {
    alias: [
      {
        find: '@/shared',
        replacement: path.resolve(__dirname, 'packages/shared/src'),
      },
      {
        find: '@',
        replacement: path.resolve(__dirname, 'apps/storefront/src'),
      },
    ],
  },
});
