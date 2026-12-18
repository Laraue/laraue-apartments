import { defineEventHandler, setResponseHeader } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

import { createApartmentsApi } from '#infrastructure/api/apartments'
import { createApartmentsClient } from '#infrastructure/api/apartmentsClient'

import { renderSitemap, sitemapPaths } from '../utils/sitemap'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const client = createApartmentsClient(
    config.apartmentsServerBaseAddress || config.public.apartmentsBaseAddress,
  )
  const areas = await createApartmentsApi(client).listAreas()

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  // Crawlers ask rarely; an hour old is fresh enough.
  setResponseHeader(event, 'Cache-Control', 'public, max-age=3600')

  return renderSitemap(config.public.siteUrl, sitemapPaths(areas))
})
