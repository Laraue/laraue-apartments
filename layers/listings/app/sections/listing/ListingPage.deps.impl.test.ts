import { describe, expect, it } from 'vitest'

import type { AdvertisementDto } from '#infrastructure/api/apartments'

import { createListingFilter } from './listingFilter'
import { toAdvertisement, toListRequest } from './ListingPage.deps.impl'

describe('toListRequest', () => {
  it('sends prices typed in thousands as dollars', () => {
    const filter = { ...createListingFilter(), maxPrice: 150, minPrice: '50' }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.minPrice).toBe(50_000)
    expect(body.maxPrice).toBe(150_000)
  })

  it('sends no price limit for an empty or cleared field', () => {
    const filter = { ...createListingFilter(), maxPrice: '', minPrice: 0 }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.minPrice).toBeNull()
    expect(body.maxPrice).toBeNull()
  })

  it('turns the last rooms option into that many rooms or more', () => {
    const filter = { ...createListingFilter(), roomsCount: [1, 4] }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.roomsCount).toEqual([1, ...Array.from({ length: 17 }, (_, index) => 4 + index)])
    expect(body.roomsCount.at(-1)).toBe(20)
  })

  it('passes the page and its size', () => {
    expect(toListRequest(createListingFilter(), 3, 21).pagination).toEqual({ page: 3, perPage: 21 })
  })
})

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
    houseNumber: '12',
    images: [{ url: 'https://example.test/1.jpg' }],
    isDesign: false,
    link: 'https://example.test/flat/1',
    metroStations: [
      { color: '#ff0000', distanceInMinutes: '5', distanceType: 0, id: 1, name: 'Vake' },
    ],
    predictedMarketPrice: 100_000,
    publishedAt: null,
    ratingConfidence: 3,
    realSquareMeterPrice: 1500,
    renovationRating: 5,
    roomsCount: 2,
    shortDescription: 'Bright',
    sourceId: '42',
    sourceName: 'ss.ge',
    sourceType: 0,
    square: 65,
    squareMeterPrice: 1538,
    subdistrict: null,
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

  it('copies the photos and the metro stations', () => {
    const advertisement = toAdvertisement(dto)

    expect(advertisement.images).toEqual([{ url: 'https://example.test/1.jpg' }])
    expect(advertisement.metroStations[0]).toEqual(dto.metroStations[0])
    expect(advertisement.metroStations[0]).not.toBe(dto.metroStations[0])
  })
})
