import { fileURLToPath } from 'node:url'

import { defineNuxtConfig } from 'nuxt/config'

import {
  rankingExplanationUrl,
  siteDescription,
  siteSummary,
  siteTitle,
} from './layers/core/app/constants/site'

// Public origin of the site (override with NUXT_PUBLIC_SITE_URL): canonical and og:url are built from it.
const siteUrl = process.env.NUXT_PUBLIC_SITE_URL || 'https://apartments.laraue.com'

// https://nuxt.com/docs/api/configuration/nuxt-config
// Host config. The areas are Nuxt layers in `layers/` (core, listings), registered automatically.
export default defineNuxtConfig({
  alias: {
    '#infrastructure': fileURLToPath(new URL('./infrastructure', import.meta.url)),
  },

  app: {
    head: {
      // The app renders in the browser only (ssr: false), so this head and the noscript link are all a
      // crawler gets from the generated page (BRD-390).
      htmlAttrs: { lang: 'en' },
      link: [{ href: `${siteUrl}/`, rel: 'canonical' }],
      meta: [
        { content: siteDescription, name: 'description' },
        { content: 'website', property: 'og:type' },
        { content: siteTitle, property: 'og:title' },
        { content: siteSummary, property: 'og:description' },
        { content: `${siteUrl}/`, property: 'og:url' },
      ],
      noscript: [
        // In the body: a noscript in the head may hold only link, style and meta.
        {
          innerHTML: `<a href="${rankingExplanationUrl}">How the apartments are ranked</a>`,
          tagPosition: 'bodyOpen',
        },
      ],
      title: siteTitle,
    },
  },

  compatibilityDate: '2025-07-15',
  // Project components use file imports; Nuxt's built-ins are explicitly imported from #components.
  components: { dirs: [] },
  devtools: { enabled: true },

  gtag: {
    enabled: process.env.NODE_ENV === 'production',
    id: 'G-RGM3JHLBGL',
  },

  imports: {
    autoImport: false,
    scan: false,
  },

  modules: ['@nuxtjs/i18n', 'nuxt-gtag'],

  nitro: {
    imports: false,
  },

  runtimeConfig: {
    public: {
      apartmentsBaseAddress:
        process.env.NUXT_PUBLIC_APARTMENTS_BASE_ADDRESS ||
        'https://apartments.laraue.com/api/real-estate',
    },
  },

  ssr: false,
})
