import { defineEventHandler, setResponseHeader } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

import { pageEntries, renderUrlSet } from '../utils/sitemap'
import { loadSitemapAreas, sitemapCacheControl } from '../utils/useSitemapApi'

// The listing and the districts that have enough flats.
export default defineEventHandler(async (event) => {
  const areas = await loadSitemapAreas()

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', sitemapCacheControl)

  return renderUrlSet(useRuntimeConfig().public.siteUrl, pageEntries(areas))
})
