import { fileURLToPath } from 'node:url'

import { defaultExclude, defineConfig } from 'vitest/config'

// Unit tests only: pure functions, request/response mapping and the lint rules. Component tests
// (Nuxt environment, browser) are not set up yet.
export default defineConfig({
  test: {
    projects: [
      {
        resolve: {
          alias: {
            '#infrastructure': fileURLToPath(new URL('./infrastructure', import.meta.url)),
            '#layers/core': fileURLToPath(new URL('./layers/core', import.meta.url)),
            '#layers/listings': fileURLToPath(new URL('./layers/listings', import.meta.url)),
          },
        },
        test: {
          exclude: [...defaultExclude],
          include: [
            'layers/**/*.test.ts',
            'infrastructure/**/*.test.ts',
            'server/**/*.test.ts',
            'tools/**/*.test.mjs',
          ],
          name: 'node',
        },
      },
    ],
  },
})
