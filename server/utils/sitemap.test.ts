import { describe, expect, it } from 'vitest'

import { renderSitemap, sitemapPaths } from './sitemap'

describe('sitemapPaths', () => {
  it('lists the listing and the districts with enough flats, subdistricts counted together', () => {
    const paths = sitemapPaths([
      { count: 6, district: 'Сабуртало' },
      { count: 7, district: 'Сабуртало' },
      { count: 12, district: 'Ваке' },
      { count: 9, district: 'Исани' },
    ])

    expect(paths).toEqual(['/tbilisi', '/tbilisi/saburtalo', '/tbilisi/vake'])
  })

  it('has the listing even with no districts', () => {
    expect(sitemapPaths([])).toEqual(['/tbilisi'])
  })
})

describe('renderSitemap', () => {
  it('writes absolute addresses', () => {
    const xml = renderSitemap('https://apartments.laraue.com/', ['/tbilisi', '/tbilisi/vake'])

    expect(xml).toContain('<loc>https://apartments.laraue.com/tbilisi</loc>')
    expect(xml).toContain('<loc>https://apartments.laraue.com/tbilisi/vake</loc>')
    expect(xml.startsWith('<?xml')).toBe(true)
  })

  it('escapes what XML does not allow', () => {
    expect(renderSitemap('https://a.test', ['/a&b'])).toContain('/a&amp;b')
  })
})
