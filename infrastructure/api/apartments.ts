import type { ApartmentsClient } from './apartmentsClient'

// The shapes of the apartments API. They are written by hand for now; the filter is what
// `POST advertisements/list` reads (see AdvertisementsController in Laraue.Apps.RealEstate).

export interface AdvertisementDto {
  address: null | string
  buildingStatus: null | string
  cityName: null | string
  comparedArea: null | string
  comparedFlatsCount: null | number
  condition: null | string
  crawledAt: string
  district: null | string
  firstTimeCrawledAt: string
  floorNumber: number
  houseNumber: null | string
  id: number
  images: AdvertisementImageDto[]
  isDesign: boolean
  link: string
  metroStations: MetroStationDto[]
  predictedMarketPrice: number
  publishedAt: null | string
  ratingConfidence: number
  realSquareMeterPrice: number
  renovationRating: null | number
  roomsCount: number
  shortDescription: string
  sourceId: string
  sourceName: string
  sourceType: number
  square: number
  squareMeterPrice: number
  subdistrict: null | string
  totalFloorsNumber: number
  totalPrice: number
  updatedAt: string
}

export interface AdvertisementImageDto {
  url: string
}

export interface MetroStationDto {
  color: string
  distanceInMinutes: string
  distanceType: number
  id: number
  name: string
}

export interface AdvertisementFilterDto {
  areas: string[]
  cityId: null | number
  distanceInMinutes: null | number
  excludeFirstFloor: boolean
  excludeLastFloor: boolean
  maxDate: null | string
  maxPerSquareMeterPrice: null | number
  maxPrice: null | number
  maxRenovationRating: null | number
  maxSquare: null | number
  metroIds: number[]
  minDate: null | string
  minPerSquareMeterPrice: null | number
  minPrice: null | number
  minRenovationRating: null | number
  minSquare: null | number
  roomsCount: number[]
  searchString: null | string
  sortBy: number
  sortOrder: null | number
  source: null | number
}

export interface ListAdvertisementsRequestDto {
  filter: AdvertisementFilterDto
  pagination: { page: number; perPage: number }
}

export interface PaginatedDto<T> {
  data: T[]
  hasNextPage: boolean
  hasPreviousPage: boolean
  page: number
  perPage: number
}

export interface AreaDto {
  count: number
  district: string
  subdistrict: null | string
}

// One flat in the list of pages for the sitemap.
export interface SitemapFlatDto {
  district: null | string
  id: number
  roomsCount: number
  square: number
  updatedAt: string
}

// What the API says about one flat: shown, removed (410) or not there (204, 404).
export type AdvertisementLookupDto =
  | { advertisement: AdvertisementDto; status: 'found' }
  | { status: 'gone' }
  | { status: 'missing' }

export interface MetroStationOptionDto {
  id: number
  name: string
}

export function createApartmentsApi(client: ApartmentsClient) {
  return {
    // 200 with the flat; 410 for a flat that was removed; 204 (no body) or 404 for an id it does
    // not show. Any other status is a failure.
    getAdvertisement: async (id: number): Promise<AdvertisementLookupDto> => {
      const response = await client.getWithStatus<AdvertisementDto>(`advertisements/${id}`)
      if (response.status === 410) {
        return { status: 'gone' }
      }
      if (response.status >= 200 && response.status < 300 && response.data) {
        return { advertisement: response.data, status: 'found' }
      }
      if (response.status === 204 || response.status === 404 || response.status === 200) {
        return { status: 'missing' }
      }
      throw new Error(`The apartments API answered ${response.status} for flat ${id}`)
    },
    listAdvertisements: (request: ListAdvertisementsRequestDto) =>
      client.post<PaginatedDto<AdvertisementDto>>('advertisements/list', request),
    listAreas: () => client.get<AreaDto[]>('advertisements/areas'),
    listMetroStations: () => client.get<MetroStationOptionDto[]>('metro-stations'),
    listSitemapFlats: () => client.get<SitemapFlatDto[]>('advertisements/sitemap'),
  }
}
