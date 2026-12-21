import { describe, expect, it } from 'vitest'

import {
  flatEntries,
  flatsPage,
  flatsPageCount,
  maxUrlsPerSitemap,
  pageEntries,
  renderSitemapIndex,
  renderUrlSet,
} from './sitemap'

const flat = (id: number) => ({
  district: 'Ваке',
  id,
  roomsCount: 2,
  square: 64.5,
  updatedAt: '2026-12-10T08:30:00Z',
})

describe('pageEntries', () => {
  it('lists the listing and the districts with enough flats, subdistricts counted together', () => {
    const entries = pageEntries([
      { count: 6, district: 'Сабуртало' },
      { count: 7, district: 'Сабуртало' },
      { count: 12, district: 'Ваке' },
      { count: 9, district: 'Исани' },
    ])

    expect(entries.map((entry) => entry.path)).toEqual([
      '/tbilisi',
      '/tbilisi/saburtalo',
      '/tbilisi/vake',
    ])
  })

  it('has the listing even with no districts', () => {
    expect(pageEntries([]).map((entry) => entry.path)).toEqual(['/tbilisi'])
  })
})

describe('flatEntries', () => {
  it('uses the address the flat page has and the date the flat changed', () => {
    expect(flatEntries([flat(48_213)])).toEqual([
      {
        lastModified: '2026-12-10T08:30:00Z',
        path: '/flat/48213-2-room-apartment-vake-65m2',
      },
    ])
  })
})

describe('flatsPage', () => {
  const entries = Array.from({ length: maxUrlsPerSitemap + 5 }, (_, i) => ({ path: `/flat/${i}` }))

  it('splits the flats into blocks that keep the order', () => {
    expect(flatsPageCount(entries)).toBe(2)
    expect(flatsPage(entries, 1)).toHaveLength(maxUrlsPerSitemap)
    expect(flatsPage(entries, 2)?.map((entry) => entry.path)).toEqual([
      `/flat/${maxUrlsPerSitemap}`,
      `/flat/${maxUrlsPerSitemap + 1}`,
      `/flat/${maxUrlsPerSitemap + 2}`,
      `/flat/${maxUrlsPerSitemap + 3}`,
      `/flat/${maxUrlsPerSitemap + 4}`,
    ])
  })

  it('has no block beyond the last, before the first or that is not a whole number', () => {
    expect(flatsPage(entries, 3)).toBeUndefined()
    expect(flatsPage(entries, 0)).toBeUndefined()
    expect(flatsPage(entries, Number.NaN)).toBeUndefined()
    expect(flatsPage(entries, 1.5)).toBeUndefined()
    expect(flatsPage([], 1)).toBeUndefined()
    expect(flatsPageCount([])).toBe(0)
  })
})

describe('renderUrlSet', () => {
  it('writes absolute addresses and the date of the last change', () => {
    const xml = renderUrlSet('https://apartments.laraue.com/', [
      { path: '/tbilisi' },
      { lastModified: '2026-12-10T08:30:00Z', path: '/flat/1-studio-30m2' },
    ])

    expect(xml.startsWith('<?xml')).toBe(true)
    expect(xml).toContain('<url><loc>https://apartments.laraue.com/tbilisi</loc><xhtml:link')
    expect(xml).toContain(
      '<loc>https://apartments.laraue.com/flat/1-studio-30m2</loc><lastmod>2026-12-10T08:30:00.000Z</lastmod>',
    )
  })

  it('lists each page in every language, each with links to the whole group', () => {
    const xml = renderUrlSet('https://a.test', [{ path: '/tbilisi/vake' }])
    const group = [
      '<xhtml:link rel="alternate" hreflang="en" href="https://a.test/tbilisi/vake"/>',
      '<xhtml:link rel="alternate" hreflang="ru" href="https://a.test/ru/tbilisi/vake"/>',
      '<xhtml:link rel="alternate" hreflang="ka" href="https://a.test/ka/tbilisi/vake"/>',
      '<xhtml:link rel="alternate" hreflang="x-default" href="https://a.test/tbilisi/vake"/>',
    ].join('')

    expect(xml).toContain(`<url><loc>https://a.test/tbilisi/vake</loc>${group}</url>`)
    expect(xml).toContain(`<url><loc>https://a.test/ru/tbilisi/vake</loc>${group}</url>`)
    expect(xml).toContain(`<url><loc>https://a.test/ka/tbilisi/vake</loc>${group}</url>`)
    expect(xml).toContain('xmlns:xhtml="http://www.w3.org/1999/xhtml"')
    expect(xml.match(/<url>/g)).toHaveLength(3)
  })

  it('keeps the date of the change on every language', () => {
    const xml = renderUrlSet('https://a.test', [
      { lastModified: '2026-12-10T08:30:00Z', path: '/flat/1-studio-30m2' },
    ])

    expect(xml.match(/<lastmod>2026-12-10T08:30:00.000Z<\/lastmod>/g)).toHaveLength(3)
  })

  it('escapes what XML does not allow', () => {
    expect(renderUrlSet('https://a.test', [{ path: '/a&b' }])).toContain('/a&amp;b')
  })
})

describe('renderSitemapIndex', () => {
  it('points to the pages and to each block of flats', () => {
    const xml = renderSitemapIndex('https://a.test', 2)

    expect(xml).toContain('<sitemapindex')
    expect(xml).toContain('<loc>https://a.test/sitemap-pages.xml</loc>')
    expect(xml).toContain('<loc>https://a.test/sitemap-flats.xml?page=1</loc>')
    expect(xml).toContain('<loc>https://a.test/sitemap-flats.xml?page=2</loc>')
  })

  it('has only the pages when there are no flats', () => {
    expect(renderSitemapIndex('https://a.test', 0)).not.toContain('sitemap-flats')
  })
})
