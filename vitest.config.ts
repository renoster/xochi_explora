// Unit and content tests (npm test). The browser tests are separate: tests/e2e (npm run test:e2e).
import { defineConfig } from 'vitest/config';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [svelte()],
  define: { __APP_VERSION__: JSON.stringify('test') },
  resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined,
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['tests/unit/setup.ts'],
    reporters: ['default'],
    coverage: {
      provider: 'v8',
      include: ['src/core/**', 'src/games/puzzle.ts', 'src/games/fossils.ts', 'src/species/painted.ts'],
      reporter: ['text-summary', 'json-summary']
    }
  }
});
