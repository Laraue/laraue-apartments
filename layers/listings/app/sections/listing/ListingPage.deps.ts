// The contract of the listing page: what it needs from outside, and the shapes it works with.

export interface ListingDeps {
  loadAdvertisements: (
    filter: ListingFilter,
    page: number,
    perPage: number,
  ) => Promise<Advertisement[]>
  loadAreas: () => Promise<Area[]>
  loadMetroStations: () => Promise<MetroStationOption[]>
}

export enum RatingConfidence {
  None = 0,
  Low = 1,
  Medium = 2,
  High = 3,
}

export interface Advertisement {
  address: null | string
  buildingStatus: null | string
  cityName: null | string
  comparedArea: null | string
  comparedFlatsCount: null | number
  condition: null | string
  district: null | string
  floorNumber: number
  houseNumber: null | string
  images: AdvertisementImage[]
  isDesign: boolean
  link: string
  metroStations: MetroStation[]
  predictedMarketPrice: number
  publishedAt: null | string
  ratingConfidence: RatingConfidence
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

export interface AdvertisementImage {
  url: string
}

export interface MetroStation {
  color: string
  distanceInMinutes: string
  distanceType: number
  id: number
  name: string
}

export interface Area {
  count: number
  district: string
  subdistrict: null | string
}

export interface MetroStationOption {
  id: number
  name: string
}

// What the visitor chose. Prices are in thousands of dollars, as typed in the form; a number input
// that was cleared holds an empty string.
export interface ListingFilter {
  areas: string[]
  cityId: null | number
  distanceInMinutes: null | number
  excludeFirstFloor: boolean
  excludeLastFloor: boolean
  maxDate: null | string
  maxPerSquareMeterPrice: null | number
  maxPrice: null | number | string
  maxRenovationRating: null | number
  maxSquare: null | number
  metroIds: number[]
  minDate: null | string
  minPerSquareMeterPrice: null | number
  minPrice: null | number | string
  minRenovationRating: null | number
  minSquare: null | number
  roomsCount: number[]
  searchString: null | string
  sortBy: number
  sortOrder: null | number
  source: null | number
}
