import { createError, defineEventHandler, getQuery, setResponseHeader } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'

import { flatEntries, flatsPage, renderUrlSet } from '../utils/sitemap'
import { loadSitemapFlats, sitemapCacheControl } from '../utils/useSitemapApi'

// One block of the shown flats: /sitemap-flats.xml?page=1
export default defineEventHandler(async (event) => {
  const entries = flatsPage(flatEntries(await loadSitemapFlats()), Number(getQuery(event).page))
  if (!entries) {
    throw createError({ statusCode: 404, statusMessage: 'No such sitemap' })
  }

  setResponseHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setResponseHeader(event, 'Cache-Control', sitemapCacheControl)

  return renderUrlSet(useRuntimeConfig().public.siteUrl, entries)
})
