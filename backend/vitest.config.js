import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.js'],
    setupFiles: ['./vitest.setup.js'],
    pool: 'forks',
    poolOptions: {
      forks: {
        maxPoolSize: 1,
        minPoolSize: 1,
      },
    },
    sequence: {
      concurrent: false,
    },
    isolate: true,
  },
});
