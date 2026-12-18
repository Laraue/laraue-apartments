import { fileURLToPath } from 'node:url'

import { defineNuxtConfig } from 'nuxt/config'

// What every page shares: the design tokens and the base page styles, the viewport and the fonts.
export default defineNuxtConfig({
  app: {
    head: {
      link: [
        {
          href: 'https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=Spectral:ital,wght@0,300;0,500;1,300&display=swap',
          rel: 'stylesheet',
        },
      ],
      meta: [
        {
          content:
            'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
          name: 'viewport',
        },
      ],
    },
  },
  css: [fileURLToPath(new URL('./app/assets/css/main.css', import.meta.url))],
})
