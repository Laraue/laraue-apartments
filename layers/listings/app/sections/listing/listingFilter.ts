import type { ListingFilter } from './ListingPage.deps'

// The last rooms option stands for that many rooms or more.
export const maxRoomsOption = 4

export const listingPageSize = 21

// The flats the grade and the price rate best come first; the API sends the flats it has not rated last.
export const bestValueSort = 6

export type ListingQuery = Record<string, (null | string)[] | null | string | undefined>

export function createListingFilter(): ListingFilter {
  return {
    areas: [],
    cityId: null,
    distanceInMinutes: null,
    excludeFirstFloor: false,
    excludeLastFloor: false,
    maxDate: null,
    maxPerSquareMeterPrice: null,
    maxPrice: null,
    maxRenovationRating: null,
    maxSquare: null,
    metroIds: [],
    minDate: null,
    minPerSquareMeterPrice: null,
    minPrice: null,
    minRenovationRating: null,
    minSquare: null,
    roomsCount: [],
    searchString: null,
    sortBy: bestValueSort,
    sortOrder: 0,
    source: null,
    trusted: false,
  }
}

// The address can carry the price, the renovation limits and `trusted=1`, so a link opens the same
// selection.
export function applyListingQuery(filter: ListingFilter, query: ListingQuery): ListingFilter {
  const minPrice = readInteger(query.minPrice)
  const maxPrice = readInteger(query.maxPrice)
  const minRenovationRating = readInteger(query.minRenovationRating)
  const maxRenovationRating = readInteger(query.maxRenovationRating)

  return {
    ...filter,
    maxPrice: maxPrice ?? filter.maxPrice,
    maxRenovationRating: maxRenovationRating ?? filter.maxRenovationRating,
    minPrice: minPrice ?? filter.minPrice,
    minRenovationRating: minRenovationRating ?? filter.minRenovationRating,
    trusted: readFlag(query.trusted) || filter.trusted,
  }
}

// `1` or `true` turns a filter on; anything else leaves it as it was.
function readFlag(value: ListingQuery[string]): boolean {
  const text = Array.isArray(value) ? value[0] : value
  return text === '1' || text === 'true'
}

function readInteger(value: ListingQuery[string]): number | undefined {
  const text = Array.isArray(value) ? value[0] : value
  if (!text) {
    return undefined
  }
  const parsed = Number.parseInt(text)
  return Number.isNaN(parsed) ? undefined : parsed
}

// The address can name a district and a number of rooms: /tbilisi/saburtalo/2-room.
export function applyListingPath(
  filter: ListingFilter,
  selection: { district: null | string; rooms: null | number },
): ListingFilter {
  return {
    ...filter,
    areas: selection.district ? [selection.district] : filter.areas,
    roomsCount: selection.rooms ? [selection.rooms] : filter.roomsCount,
  }
}
