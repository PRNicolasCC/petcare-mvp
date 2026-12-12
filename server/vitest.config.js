import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./test/setup.js'],
    pool: 'forks',
    fileParallelism: false,
    testTimeout: 15000,
  },
});
