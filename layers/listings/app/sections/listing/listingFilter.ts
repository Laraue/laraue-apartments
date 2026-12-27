import { filterableTags } from '../../shared/advertisementTags'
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
    showRisky: false,
    sortBy: bestValueSort,
    sortOrder: 0,
    source: null,
    tags: [],
  }
}

// The address can carry the price, the renovation limits, `rooms=2`, `risky=1` and
// `tags=owner_direct,urgent_sale`, so a link opens the same selection; the Telegram bot
// sends such links. Old links with `trusted=1` ask for what the list shows anyway.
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
    roomsCount: filter.roomsCount.length > 0 ? filter.roomsCount : readRooms(query.rooms),
    showRisky: readFlag(query.risky) || filter.showRisky,
    tags: [...new Set([...filter.tags, ...readTags(query.tags)])],
  }
}

// Names separated by commas; a name the site does not offer is skipped, not sent to the API.
function readTags(value: ListingQuery[string]): string[] {
  const text = Array.isArray(value) ? value[0] : value
  const known: readonly string[] = filterableTags
  return (text ?? '').split(',').filter((name) => known.includes(name))
}

// A number the filter does not offer is skipped. Rooms named by the path win over the query.
function readRooms(value: ListingQuery[string]): number[] {
  const rooms = readInteger(value)
  return rooms !== undefined && rooms >= 1 && rooms <= maxRoomsOption ? [rooms] : []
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
