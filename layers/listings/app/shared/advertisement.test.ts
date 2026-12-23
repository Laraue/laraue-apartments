import { describe, expect, it } from 'vitest'

import type { AdvertisementDto } from '#infrastructure/api/apartments'

import { toAdvertisement } from './advertisement'

describe('toAdvertisement', () => {
  const dto: AdvertisementDto = {
    address: 'Kostava',
    buildingStatus: 'Old building',
    cityName: 'Tbilisi',
    comparedArea: 'Vake',
    comparedFlatsCount: 12,
    condition: 'Newly renovated',
    crawledAt: '2026-12-01T00:00:00Z',
    district: 'Vake',
    firstTimeCrawledAt: '2026-11-01T00:00:00Z',
    floorNumber: 3,
    houseId: null,
    houseNumber: '12',
    id: 42,
    images: [{ url: 'https://example.test/1.jpg' }],
    isDesign: false,
    isTextAnalyzed: true,
    link: 'https://example.test/flat/1',
    metroStations: [
      { color: '#ff0000', distanceInMinutes: 5, distanceType: 0, id: 1, name: 'Vake' },
    ],
    predictedMarketPrice: 100_000,
    publishedAt: null,
    ratingConfidence: 3,
    renovationRating: 5,
    roomsCount: 2,
    shortDescription: 'Bright',
    sourceId: '42',
    sourceName: 'ss.ge',
    sourceType: 0,
    square: 65,
    squareMeterPrice: 1538,
    subdistrict: null,
    tags: ['rented_out'],
    totalFloorsNumber: 9,
    totalPrice: 100_000,
    updatedAt: '2026-12-02T00:00:00Z',
    valueArea: 'Vake',
    valuePercentile: 0.9,
    valuePoolSize: 25,
  }

  it('keeps what the page shows and drops what it does not', () => {
    const advertisement = toAdvertisement(dto)

    expect(advertisement).toMatchObject({
      renovationRating: 5,
      sourceName: 'ss.ge',
      totalPrice: 100_000,
    })
    expect(advertisement).not.toHaveProperty('crawledAt')
    expect(advertisement).not.toHaveProperty('realSquareMeterPrice')
  })

  it('keeps the tags and whether the description was analyzed; no tags become an empty list', () => {
    expect(toAdvertisement(dto)).toMatchObject({ isTextAnalyzed: true, tags: ['rented_out'] })
    expect(toAdvertisement({ ...dto, tags: null }).tags).toEqual([])
    expect(toAdvertisement({ ...dto, tags: undefined }).tags).toEqual([])
  })

  it('keeps the position among similar flats; a flat that is not ranked has none', () => {
    expect(toAdvertisement(dto)).toMatchObject({
      valueArea: 'Vake',
      valuePercentile: 0.9,
      valuePoolSize: 25,
    })
    expect(
      toAdvertisement({ ...dto, valueArea: null, valuePercentile: null, valuePoolSize: null }),
    ).toMatchObject({ valueArea: null, valuePercentile: null, valuePoolSize: null })
    expect(
      toAdvertisement({
        ...dto,
        valueArea: undefined,
        valuePercentile: undefined,
        valuePoolSize: undefined,
      }),
    ).toMatchObject({ valueArea: null, valuePercentile: null, valuePoolSize: null })
  })

  it('keeps the other ads of the flat; an answer without them has none', () => {
    const other = {
      district: 'Vake',
      id: 43,
      link: 'https://example.test/flat/43',
      roomsCount: 2,
      sourceName: 'ss.ge',
      square: 65,
      totalPrice: 98_000,
      updatedAt: '2026-12-03T00:00:00Z',
    }

    expect(
      toAdvertisement({ ...dto, duplicateOfId: 43, otherAdvertisements: [other] }),
    ).toMatchObject({ duplicateOfId: 43, otherAdvertisements: [other] })
    expect(toAdvertisement({ ...dto, otherAdvertisementsCount: 2 }).otherAdvertisementsCount).toBe(
      2,
    )
    expect(toAdvertisement(dto)).toMatchObject({
      duplicateOfId: null,
      otherAdvertisements: [],
      otherAdvertisementsCount: 0,
    })
  })

  it('copies the photos and the metro stations', () => {
    const advertisement = toAdvertisement(dto)

    expect(advertisement.images).toEqual([
      { grade: null, kind: null, url: 'https://example.test/1.jpg' },
    ])
    expect(advertisement.metroStations[0]).toEqual(dto.metroStations[0])
    expect(advertisement.metroStations[0]).not.toBe(dto.metroStations[0])
  })

  it('reads what the model saw on a photo of the flat endpoint', () => {
    const advertisement = toAdvertisement({
      ...dto,
      images: [
        { grade: 5, type: 4, url: 'https://example.test/kitchen.jpg' },
        { type: 1, url: 'https://example.test/plan.jpg' },
        { grade: null, type: null, url: 'https://example.test/new.jpg' },
        { type: 99, url: 'https://example.test/unknown.jpg' },
      ],
    })

    expect(advertisement.images.map((image) => [image.kind, image.grade])).toEqual([
      ['kitchen', 5],
      ['floorPlan', null],
      [null, null],
      [null, null],
    ])
  })
})
