import type { Advertisement } from '../../shared/advertisement'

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

// What the route loaded before the page is shown, on the server for the first visit.
export interface ListingInitialData {
  advertisements: Advertisement[]
  areas: Area[]
  metroStations: MetroStationOption[]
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
  // Only flats that have all of these description tags (names of `filterableTags`).
  tags: string[]
  // Hides flats not checked yet and the ones whose description says something risky.
  trusted: boolean
}
