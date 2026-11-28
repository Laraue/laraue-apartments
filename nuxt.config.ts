// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxtjs/i18n', '@vueuse/nuxt', 'nuxt-gtag'],
  ssr: false,
  gtag: {
    enabled: process.env.NODE_ENV === 'production',
    id: 'G-RGM3JHLBGL'
  },

  css: [
    '~/assets/css/main.css'
  ],

  app: {
    head: {
      viewport: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover",
      // The app renders in the browser only (ssr: false), so this head and the noscript link are all a crawler
      // gets from the generated page (BRD-390). The project's own page is laraue.com/crawled-apartments.
      htmlAttrs: { lang: 'en' },
      title: "AI-Ranked Saint Petersburg Apartments",
      meta: [
        { name: 'description', content: 'Cian and Avito apartment listings in Saint Petersburg, ranked by AI photo quality. Filter by rooms, renovation rating and price.' },
        { property: 'og:type', content: 'website' },
        { property: 'og:title', content: 'AI-Ranked Saint Petersburg Apartments' },
        { property: 'og:description', content: 'Cian and Avito apartment listings in Saint Petersburg, ranked by AI photo quality.' },
        { property: 'og:url', content: 'https://apartments.laraue.com/' },
      ],
      link: [
        { rel: 'canonical', href: 'https://apartments.laraue.com/' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600&family=Spectral:ital,wght@0,300;0,500;1,300&display=swap'
        }
      ],
      noscript: [
        // In the body: a noscript in the head may hold only link, style and meta.
        { tagPosition: 'bodyOpen', innerHTML: '<a href="https://laraue.com/crawled-apartments">How the apartments are ranked</a>' },
      ],
    }
  },

  runtimeConfig: {
    public: {
      apartmentsBaseAddress: process.env.NUXT_PUBLIC_APARTMENTS_BASE_ADDRESS || 'https://apartments.laraue.com/api/real-estate'
    },
  },
})