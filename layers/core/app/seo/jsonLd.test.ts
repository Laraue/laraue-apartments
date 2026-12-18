import { describe, expect, it } from 'vitest'

import { absoluteUrl, breadcrumbList, serializeJsonLd, webSite } from './jsonLd'

describe('jsonLd', () => {
  it('joins the origin and the path with one slash', () => {
    expect(absoluteUrl('https://a.test/', '/tbilisi')).toBe('https://a.test/tbilisi')
    expect(absoluteUrl('https://a.test', '/')).toBe('https://a.test/')
  })

  it('numbers the breadcrumbs from 1 with absolute addresses', () => {
    const node = breadcrumbList('https://a.test', [
      { path: '/tbilisi', title: 'Tbilisi' },
      { path: '/tbilisi/vake', title: 'Vake' },
    ])

    expect(node['@type']).toBe('BreadcrumbList')
    expect(node.itemListElement).toEqual([
      { '@type': 'ListItem', item: 'https://a.test/tbilisi', name: 'Tbilisi', position: 1 },
      { '@type': 'ListItem', item: 'https://a.test/tbilisi/vake', name: 'Vake', position: 2 },
    ])
  })

  it('describes the site', () => {
    expect(webSite('https://a.test', 'Name', 'About', 'en')).toMatchObject({
      '@type': 'WebSite',
      inLanguage: 'en',
      name: 'Name',
      url: 'https://a.test/',
    })
    expect(webSite('https://a.test', 'Name', 'О сайте', 'ru')).toMatchObject({
      inLanguage: 'ru',
      url: 'https://a.test/ru',
    })
  })

  it('keeps text from closing the script element', () => {
    const json = serializeJsonLd({ name: '</script><b>' })

    expect(json).not.toContain('<')
    expect(JSON.parse(json)).toEqual({ name: '</script><b>' })
  })
})
