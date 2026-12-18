import { defineEventHandler, setResponseHeader } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

import { flatEntries, flatsPageCount, renderSitemapIndex } from '../utils/sitemap'
import { loadSitemapFlats, sitemapCacheControl } from '../utils/useSitemapApi'

// The index: the pages file and one file for each block of flats.
export default defineEventHandler(async (event) => {
  const flats = await loadSitemapFlats()

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', sitemapCacheControl)

  return renderSitemapIndex(useRuntimeConfig().public.siteUrl, flatsPageCount(flatEntries(flats)))
})
