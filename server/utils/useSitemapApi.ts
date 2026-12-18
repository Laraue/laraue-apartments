import { defineCachedFunction, useRuntimeConfig } from 'nitropack/runtime'

import { createApartmentsApi } from '#infrastructure/api/apartments'
import { createApartmentsClient } from '#infrastructure/api/apartmentsClient'

function createApi() {
  const config = useRuntimeConfig()
  return createApartmentsApi(
    createApartmentsClient(
      config.apartmentsServerBaseAddress || config.public.apartmentsBaseAddress,
    ),
  )
}

// Crawlers ask rarely and the files are built from the whole list of flats: an hour old is fresh
// enough, and one request to the API serves the index and every file.
const sitemapMaxAgeSeconds = 3600

export const loadSitemapFlats = defineCachedFunction(() => createApi().listSitemapFlats(), {
  getKey: () => 'flats',
  maxAge: sitemapMaxAgeSeconds,
  name: 'sitemap',
})

export const loadSitemapAreas = defineCachedFunction(() => createApi().listAreas(), {
  getKey: () => 'areas',
  maxAge: sitemapMaxAgeSeconds,
  name: 'sitemap',
})

export const sitemapCacheControl = `public, max-age=${sitemapMaxAgeSeconds}`
