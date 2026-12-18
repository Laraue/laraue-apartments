import { describe, expect, it } from 'vitest'

import { buildPageHead } from './pageHead'

const seo = { description: 'Flats', path: '/tbilisi/vake', title: 'Vake flats' }

describe('buildPageHead', () => {
  it('points the canonical address at the page without a query', () => {
    const head = buildPageHead('https://apartments.laraue.com/', seo)

    expect(head.canonical).toBe('https://apartments.laraue.com/tbilisi/vake')
    expect(head.meta.ogUrl).toBe(head.canonical)
  })

  it('repeats the title and the description for link previews', () => {
    const { meta } = buildPageHead('https://apartments.laraue.com', {
      ...seo,
      image: 'https://x/1.jpg',
    })

    expect(meta).toMatchObject({
      description: 'Flats',
      ogDescription: 'Flats',
      ogImage: 'https://x/1.jpg',
      ogImageAlt: 'Vake flats',
      ogTitle: 'Vake flats',
      title: 'Vake flats',
      twitterCard: 'summary_large_image',
      twitterDescription: 'Flats',
      twitterImage: 'https://x/1.jpg',
      twitterTitle: 'Vake flats',
    })
  })

  it('shows the picture of the site when the page has none', () => {
    const { meta } = buildPageHead('https://apartments.laraue.com', seo)

    expect(meta.ogImage).toBe('https://apartments.laraue.com/og-image.png')
    expect(meta.twitterImage).toBe(meta.ogImage)
    expect(meta.ogImageAlt).toContain('Tbilisi flats')
    expect(meta.ogSiteName).toBe('Laraue Apartments')
  })

  it('builds the structured data with the origin', () => {
    const head = buildPageHead('https://a.test', {
      ...seo,
      jsonLd: (origin) => [{ url: `${origin}/x` }],
    })

    expect(head.jsonLd).toEqual([{ url: 'https://a.test/x' }])
    expect(buildPageHead('https://a.test', seo).jsonLd).toEqual([])
  })

  it('lets search engines index a page unless told otherwise', () => {
    expect(buildPageHead('https://a.test', seo).meta.robots).toBe('index, follow')
    expect(buildPageHead('https://a.test', { ...seo, noindex: true }).meta.robots).toBe(
      'noindex, follow',
    )
  })
})
