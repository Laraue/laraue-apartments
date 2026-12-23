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
  loadStats: () => Promise<AnalysisStats>
}

// How much the models have looked at, for the numbers under the list.
export interface AnalysisStats {
  descriptionsRead: number
  flats: number
  // The flats the list hides until the visitor asks for them.
  flatsWithRiskFlags: number
  photosAnalyzed: number
}

// What the route loaded before the page is shown, on the server for the first visit.
export interface ListingInitialData {
  advertisements: Advertisement[]
  areas: Area[]
  metroStations: MetroStationOption[]
  // null when the API could not say: the numbers are left out, the list still works.
  stats: AnalysisStats | null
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
  // Flats with a risk flag, or with a description not read yet, are hidden unless this is on.
  showRisky: boolean
  sortBy: number
  sortOrder: null | number
  source: null | number
  // Only flats that have all of these description tags (names of `filterableTags`).
  tags: string[]
  // Hides flats not checked yet and the ones whose description says something risky.
}
