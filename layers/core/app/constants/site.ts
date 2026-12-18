// The words about the site. nuxt.config.ts puts them into the static head, which is all a crawler
// gets while the app renders in the browser only.
export const siteTitle = 'AI-Ranked Tbilisi Apartments'

export const siteDescription =
  'Tbilisi flats for sale, ranked by the finish seen on their photos. Filter by rooms, renovation rating and price.'

export const siteSummary = 'Tbilisi flats for sale, ranked by the finish seen on their photos.'

// Shown in link previews when a page has no picture of its own (public/og-image.png, 1200x630).
export const siteName = 'Laraue Apartments'

export const defaultImagePath = '/og-image.png'

export const defaultImageAlt =
  'Laraue Apartments: Tbilisi flats for sale, ranked by the finish seen on their photos'

export const rankingExplanationUrl = 'https://laraue.com/crawled-apartments'
