import type { AdvertisementDto, ListAdvertisementsRequestDto } from '#infrastructure/api/apartments'
import { createApartmentsApi } from '#infrastructure/api/apartments'
import type { ApartmentsClient } from '#infrastructure/api/apartmentsClient'

import { maxRoomsOption } from './listingFilter'
import type { Advertisement, ListingDeps, ListingFilter } from './ListingPage.deps'

// Rooms the API can hold: the last option stands for that many rooms or more.
const maxRooms = 20
const pricesInThousands = 1000

export function createListingDeps(client: ApartmentsClient): ListingDeps {
  const api = createApartmentsApi(client)

  return {
    loadAdvertisements: async (filter, page, perPage) => {
      const result = await api.listAdvertisements(toListRequest(filter, page, perPage))
      return result.data.map(toAdvertisement)
    },
    loadAreas: () => api.listAreas(),
    loadMetroStations: () => api.listMetroStations(),
  }
}

export function toListRequest(
  filter: ListingFilter,
  page: number,
  perPage: number,
): ListAdvertisementsRequestDto {
  return {
    filter: {
      areas: filter.areas,
      cityId: filter.cityId,
      distanceInMinutes: filter.distanceInMinutes,
      excludeFirstFloor: filter.excludeFirstFloor,
      excludeLastFloor: filter.excludeLastFloor,
      maxDate: filter.maxDate,
      maxPerSquareMeterPrice: filter.maxPerSquareMeterPrice,
      maxPrice: toPrice(filter.maxPrice),
      maxRenovationRating: filter.maxRenovationRating,
      maxSquare: filter.maxSquare,
      metroIds: filter.metroIds,
      minDate: filter.minDate,
      minPerSquareMeterPrice: filter.minPerSquareMeterPrice,
      minPrice: toPrice(filter.minPrice),
      minRenovationRating: filter.minRenovationRating,
      minSquare: filter.minSquare,
      roomsCount: filter.roomsCount.flatMap(expandRooms),
      searchString: filter.searchString,
      sortBy: filter.sortBy,
      sortOrder: filter.sortOrder,
      source: filter.source,
    },
    pagination: { page, perPage },
  }
}

// A price typed in thousands becomes dollars; empty and zero mean no limit.
function toPrice(thousands: null | number | string): null | number {
  const value = Number(thousands)
  return thousands && Number.isFinite(value) && value !== 0 ? value * pricesInThousands : null
}

function expandRooms(rooms: number): number[] {
  return rooms === maxRoomsOption
    ? Array.from({ length: maxRooms - rooms + 1 }, (_, index) => rooms + index)
    : [rooms]
}

export function toAdvertisement(dto: AdvertisementDto): Advertisement {
  return {
    address: dto.address,
    buildingStatus: dto.buildingStatus,
    cityName: dto.cityName,
    comparedArea: dto.comparedArea,
    comparedFlatsCount: dto.comparedFlatsCount,
    condition: dto.condition,
    district: dto.district,
    floorNumber: dto.floorNumber,
    houseNumber: dto.houseNumber,
    images: dto.images.map((image) => ({ url: image.url })),
    isDesign: dto.isDesign,
    link: dto.link,
    metroStations: dto.metroStations.map((station) => ({ ...station })),
    predictedMarketPrice: dto.predictedMarketPrice,
    publishedAt: dto.publishedAt,
    ratingConfidence: dto.ratingConfidence,
    renovationRating: dto.renovationRating,
    roomsCount: dto.roomsCount,
    shortDescription: dto.shortDescription,
    sourceId: dto.sourceId,
    sourceName: dto.sourceName,
    sourceType: dto.sourceType,
    square: dto.square,
    squareMeterPrice: dto.squareMeterPrice,
    subdistrict: dto.subdistrict,
    totalFloorsNumber: dto.totalFloorsNumber,
    totalPrice: dto.totalPrice,
    updatedAt: dto.updatedAt,
  }
}
