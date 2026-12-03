import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.js'],
    setupFiles: ['./vitest.setup.js'],
    pool: 'threads',
    poolOptions: {
      threads: {
        maxPoolSize: 1,
      },
    },
    sequence: {
      concurrent: false,
    },
    isolate: true,
  },
});
