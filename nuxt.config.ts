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
      // The defaults; each page sets its own title, description, canonical address and og tags
      // (`usePageSeo`).
      htmlAttrs: { lang: 'en' },
      link: [
        {
          href: '/apartments-favicon-16x16-black.png',
          media: '(prefers-color-scheme: dark)',
          rel: 'icon',
          sizes: '16x16',
          type: 'image/png',
        },
        {
          href: '/apartments-favicon-32x32-black.png',
          media: '(prefers-color-scheme: dark)',
          rel: 'icon',
          sizes: '32x32',
          type: 'image/png',
        },
        {
          href: '/apartments-favicon-16x16-transparent.png',
          media: '(prefers-color-scheme: light)',
          rel: 'icon',
          sizes: '16x16',
          type: 'image/png',
        },
        {
          href: '/apartments-favicon-32x32-transparent.png',
          media: '(prefers-color-scheme: light)',
          rel: 'icon',
          sizes: '32x32',
          type: 'image/png',
        },
        {
          href: '/apartments-apple-touch-icon-black.png',
          rel: 'apple-touch-icon',
          sizes: '180x180',
        },
        { href: '/site.webmanifest', rel: 'manifest' },
      ],
      meta: [
        { content: siteDescription, name: 'description' },
        { content: 'website', property: 'og:type' },
        { content: siteTitle, property: 'og:title' },
        { content: siteSummary, property: 'og:description' },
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
    id: 'G-58SPNXM3FJ',
  },

  // English at /..., Russian at /ru/..., Georgian at /ka/... The language comes from the address only: no redirect by
  // the browser's language, so crawlers and shared links always get the same page.
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'en',
    detectBrowserLanguage: false,
    locales: [
      { code: 'en', language: 'en-US', name: 'English' },
      { code: 'ru', language: 'ru-RU', name: 'Русский' },
      { code: 'ka', language: 'ka-GE', name: 'ქართული' },
    ],
    strategy: 'prefix_except_default',
    vueI18n: fileURLToPath(new URL('./i18n.config.ts', import.meta.url)),
  },

  imports: {
    autoImport: false,
    scan: false,
  },

  modules: ['@nuxtjs/i18n', 'nuxt-gtag'],

  nitro: {
    imports: false,
  },

  routeRules: {
    // The old address of the listing.
    '/': { redirect: { statusCode: 301, to: '/tbilisi' } },
    '/ka': { redirect: { statusCode: 301, to: '/ka/tbilisi' } },
    '/ru': { redirect: { statusCode: 301, to: '/ru/tbilisi' } },
  },

  runtimeConfig: {
    // The address of the API the server renders from, when it differs from the public one (inside
    // the Docker network). Set with NUXT_APARTMENTS_SERVER_BASE_ADDRESS.
    apartmentsServerBaseAddress: '',
    public: {
      apartmentsBaseAddress:
        process.env.NUXT_PUBLIC_APARTMENTS_BASE_ADDRESS ||
        'https://apartments.laraue.com/api/real-estate',
      siteUrl,
      // The username of the Telegram bot without @, the footer has no link to it while empty. Set
      // with NUXT_PUBLIC_TELEGRAM_BOT_USERNAME.
      telegramBotUsername: '',
    },
  },

  ssr: true,
})
