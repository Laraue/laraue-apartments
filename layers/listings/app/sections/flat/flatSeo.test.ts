import { describe, expect, it } from 'vitest'

import type { JsonLdNode } from '#layers/core/app/seo/jsonLd'

import type { Advertisement } from '../../shared/advertisement'
import { RatingConfidence } from '../../shared/advertisement'
import { buildFlatHeading, buildFlatSeo } from './flatSeo'

const origin = 'https://apartments.laraue.com'

const photo = (url: string) => ({ grade: null, kind: null, url })

function createFlat(overrides: Partial<Advertisement> = {}): Advertisement {
  return {
    address: null,
    buildingStatus: null,
    cityName: 'Tbilisi',
    comparedArea: null,
    comparedFlatsCount: null,
    condition: null,
    district: 'Сабуртало',
    duplicateOfId: null,
    floorNumber: 3,
    houseNumber: null,
    id: 48_213,
    images: [photo('https://img.test/1.jpg'), photo('https://img.test/2.jpg')],
    isDesign: false,
    isTextAnalyzed: false,
    link: 'https://source.test/1',
    metroStations: [],
    otherAdvertisements: [],
    otherAdvertisementsCount: 0,
    predictedMarketPrice: 0,
    publishedAt: null,
    ratingConfidence: RatingConfidence.High,
    renovationRating: 5,
    roomsCount: 2,
    shortDescription: 'Bright flat',
    sourceId: '1',
    sourceName: 'ss.ge',
    sourceType: 0,
    square: 64.5,
    squareMeterPrice: 1800,
    subdistrict: null,
    tags: [],
    totalFloorsNumber: 9,
    totalPrice: 118_000,
    updatedAt: '2026-12-10T00:00:00Z',
    valueArea: null,
    valuePercentile: null,
    valuePoolSize: null,
    ...overrides,
  }
}

function writeJsonLd(flat: Advertisement): { breadcrumbs: JsonLdNode; product: JsonLdNode } {
  const nodes = buildFlatSeo(flat, 'en').jsonLd?.(origin, 'en') ?? []
  return { breadcrumbs: nodes[0] ?? {}, product: nodes[1] ?? {} }
}

describe('buildFlatHeading', () => {
  it('names rooms and district like the search results do', () => {
    expect(buildFlatHeading(createFlat(), 'en')).toBe(
      '2-room apartment for sale in Saburtalo, Tbilisi',
    )
  })

  it('names a studio and leaves out an unknown district', () => {
    expect(buildFlatHeading(createFlat({ district: null, roomsCount: 0 }), 'en')).toBe(
      'Studio apartment for sale in Tbilisi',
    )
  })
})

describe('buildFlatSeo', () => {
  it('puts the area and the price into the title', () => {
    expect(buildFlatSeo(createFlat(), 'en').title).toBe(
      '2-room apartment for sale in Saburtalo, Tbilisi, 64.5 m², $118,000',
    )
  })

  it('names the page of the main ad as the address of every ad of the flat', () => {
    const main = {
      district: 'Сабуртало',
      id: 100,
      link: 'https://source.test/100',
      roomsCount: 2,
      sourceName: 'ss.ge',
      square: 64,
      totalPrice: 115_000,
      updatedAt: '2026-12-10T00:00:00Z',
    }
    const other = { ...main, id: 101 }

    const duplicate = createFlat({ duplicateOfId: 100, otherAdvertisements: [main, other] })
    expect(buildFlatSeo(duplicate, 'en').paths).toMatchObject({
      en: '/flat/100-2-room-apartment-saburtalo-64m2',
      ru: '/ru/flat/100-2-room-apartment-saburtalo-64m2',
    })
    // the main ad, and an ad whose main one is not shown any more, keep their own address
    const own = '/flat/48213-2-room-apartment-saburtalo-65m2'
    expect(buildFlatSeo(createFlat({ otherAdvertisements: [other] }), 'en').paths.en).toBe(own)
    expect(
      buildFlatSeo(createFlat({ duplicateOfId: 100, otherAdvertisements: [other] }), 'en').paths.en,
    ).toBe(own)
  })

  it('shows the first photo in link previews', () => {
    expect(buildFlatSeo(createFlat(), 'en').image).toBe('https://img.test/1.jpg')
    expect(buildFlatSeo(createFlat({ images: [] }), 'en').image).toBeUndefined()
  })

  it('writes a product with an offer, absolute addresses and a way back', () => {
    const { breadcrumbs, product } = writeJsonLd(createFlat())

    expect(breadcrumbs).toMatchObject({ '@type': 'BreadcrumbList' })
    expect((breadcrumbs.itemListElement as { item: string }[]).map((item) => item.item)).toEqual([
      'https://apartments.laraue.com/tbilisi',
      'https://apartments.laraue.com/tbilisi/saburtalo',
      'https://apartments.laraue.com/flat/48213-2-room-apartment-saburtalo-65m2',
    ])
    expect(product).toMatchObject({
      '@type': 'Product',
      description: 'Bright flat',
      image: ['https://img.test/1.jpg', 'https://img.test/2.jpg'],
      name: '2-room apartment for sale in Saburtalo, Tbilisi, 64.5 m²',
      offers: {
        '@type': 'Offer',
        availability: 'https://schema.org/InStock',
        price: 118_000,
        priceCurrency: 'USD',
        url: 'https://apartments.laraue.com/flat/48213-2-room-apartment-saburtalo-65m2',
      },
      sku: '48213',
    })
  })

  it('leaves out the images of a flat without photos and falls back to the page text', () => {
    const { product } = writeJsonLd(createFlat({ images: [], shortDescription: '' }))

    expect(product).not.toHaveProperty('image')
    expect(product.description).toContain('for sale in Saburtalo, Tbilisi, 64.5 m²')
  })

  it('gives search engines five photos at most', () => {
    const images = Array.from({ length: 9 }, (_, i) => photo(`https://img.test/${i}.jpg`))
    const { product } = writeJsonLd(createFlat({ images }))

    expect(product.image).toHaveLength(5)
  })
})
