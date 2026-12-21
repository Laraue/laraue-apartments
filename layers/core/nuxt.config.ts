import { fileURLToPath } from 'node:url'

import { defineNuxtConfig } from 'nuxt/config'

// What every page shares: the design tokens and the base page styles, the viewport and the fonts.
export default defineNuxtConfig({
  app: {
    head: {
      link: [
        {
          href: 'https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=Spectral:wght@500;600&family=Noto+Sans+Georgian:wght@400;500;600&family=Noto+Serif+Georgian:wght@500;600&display=swap',
          rel: 'stylesheet',
        },
      ],
      meta: [
        {
          // The visitor can zoom: a fixed scale fails the accessibility checks.
          content: 'width=device-width, initial-scale=1.0, viewport-fit=cover',
          name: 'viewport',
        },
      ],
    },
  },
  css: [fileURLToPath(new URL('./app/assets/css/main.css', import.meta.url))],
})
