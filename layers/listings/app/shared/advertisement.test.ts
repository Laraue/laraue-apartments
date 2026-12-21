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

  it('copies the photos and the metro stations', () => {
    const advertisement = toAdvertisement(dto)

    expect(advertisement.images).toEqual([{ url: 'https://example.test/1.jpg' }])
    expect(advertisement.metroStations[0]).toEqual(dto.metroStations[0])
    expect(advertisement.metroStations[0]).not.toBe(dto.metroStations[0])
  })
})
