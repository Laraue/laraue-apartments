import { describe, expect, it } from 'vitest'

import { buildPageHead } from './pageHead'

const seo = {
  description: 'Flats',
  paths: { en: '/tbilisi/vake', ka: '/ka/tbilisi/vake', ru: '/ru/tbilisi/vake' },
  title: 'Vake flats',
}

describe('buildPageHead', () => {
  it('points the canonical address at the page without a query', () => {
    const head = buildPageHead('https://apartments.laraue.com/', seo, 'en')

    expect(head.canonical).toBe('https://apartments.laraue.com/tbilisi/vake')
    expect(head.meta.ogUrl).toBe(head.canonical)
  })

  it('repeats the title and the description for link previews', () => {
    const { meta } = buildPageHead(
      'https://apartments.laraue.com',
      {
        ...seo,
        image: 'https://x/1.jpg',
      },
      'en',
    )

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
    const { meta } = buildPageHead('https://apartments.laraue.com', seo, 'en')

    expect(meta.ogImage).toBe('https://apartments.laraue.com/og-image.png')
    expect(meta.twitterImage).toBe(meta.ogImage)
    expect(meta.ogImageAlt).toContain('Tbilisi flats')
    expect(meta.ogSiteName).toBe('Laraue Apartments')
  })

  it('builds the structured data with the origin', () => {
    const head = buildPageHead(
      'https://a.test',
      {
        ...seo,
        jsonLd: (origin) => [{ url: `${origin}/x` }],
      },
      'en',
    )

    expect(head.jsonLd).toEqual([{ url: 'https://a.test/x' }])
    expect(buildPageHead('https://a.test', seo, 'en').jsonLd).toEqual([])
  })

  it('lets search engines index a page unless told otherwise', () => {
    expect(buildPageHead('https://a.test', seo, 'en').meta.robots).toBe('index, follow')
    expect(buildPageHead('https://a.test', { ...seo, noindex: true }, 'en').meta.robots).toBe(
      'noindex, follow',
    )
  })

  it('is canonical in its own language and lists every language for hreflang', () => {
    const russian = buildPageHead('https://a.test', seo, 'ru')

    expect(russian.canonical).toBe('https://a.test/ru/tbilisi/vake')
    expect(russian.htmlLang).toBe('ru')
    expect(russian.alternates).toEqual([
      { href: 'https://a.test/tbilisi/vake', hreflang: 'en' },
      { href: 'https://a.test/ru/tbilisi/vake', hreflang: 'ru' },
      { href: 'https://a.test/ka/tbilisi/vake', hreflang: 'ka' },
      { href: 'https://a.test/tbilisi/vake', hreflang: 'x-default' },
    ])
    expect(russian.meta.ogLocale).toBe('ru_RU')
    expect(russian.meta.ogLocaleAlternate).toEqual(['en_US', 'ka_GE'])
    expect(russian.meta.ogImageAlt).toContain('Тбилиси')
  })
})
