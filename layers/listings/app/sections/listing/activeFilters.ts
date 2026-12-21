import type { ListingFilter } from './ListingPage.deps'

// The filters the visitor has set, one chip each, so they can see and remove them.
export interface ActiveFilter {
  id: string
  label: string
}

// The words of the chips; the page supplies them in its language.
export interface FilterLabels {
  area: (name: string) => string
  price: (min: string, max: string) => string
  rating: (min: number) => string
  rooms: (count: number) => string
  search: (text: string) => string
  station: (id: number) => string
  tag: (name: string) => string
  trusted: () => string
}

const isSet = (value: null | number | string | undefined): value is number | string =>
  value !== null && value !== undefined && value !== ''

export function getActiveFilters(filter: ListingFilter, labels: FilterLabels): ActiveFilter[] {
  const active: ActiveFilter[] = []

  const search = filter.searchString?.trim()
  if (search) {
    active.push({ id: 'search', label: labels.search(search) })
  }
  if (filter.areas[0]) {
    active.push({ id: 'area', label: labels.area(filter.areas[0]) })
  }
  if (filter.metroIds[0]) {
    active.push({ id: 'station', label: labels.station(filter.metroIds[0]) })
  }
  for (const rooms of filter.roomsCount.toSorted((a, b) => a - b)) {
    active.push({ id: `rooms:${rooms}`, label: labels.rooms(rooms) })
  }
  if (filter.minRenovationRating !== null) {
    active.push({ id: 'rating', label: labels.rating(filter.minRenovationRating) })
  }
  if (isSet(filter.minPrice) || isSet(filter.maxPrice)) {
    active.push({
      id: 'price',
      label: labels.price(String(filter.minPrice ?? ''), String(filter.maxPrice ?? '')),
    })
  }

  for (const name of filter.tags) {
    active.push({ id: `tag:${name}`, label: labels.tag(name) })
  }
  if (filter.trusted) {
    active.push({ id: 'trusted', label: labels.trusted() })
  }

  return active
}

// Removes one chip's filter; the order of the flats is not a filter and stays.
export function clearActiveFilter(filter: ListingFilter, id: string): void {
  if (id === 'search') {
    filter.searchString = null
  } else if (id === 'area') {
    filter.areas = []
  } else if (id === 'station') {
    filter.metroIds = []
  } else if (id.startsWith('rooms:')) {
    filter.roomsCount = filter.roomsCount.filter((rooms) => rooms !== Number(id.slice(6)))
  } else if (id === 'rating') {
    filter.minRenovationRating = null
  } else if (id === 'price') {
    filter.minPrice = null
    filter.maxPrice = null
  } else if (id.startsWith('tag:')) {
    filter.tags = filter.tags.filter((name) => name !== id.slice(4))
  } else if (id === 'trusted') {
    filter.trusted = false
  }
}

export function clearAllFilters(filter: ListingFilter): void {
  for (const { id } of getActiveFilters(filter, emptyLabels)) {
    clearActiveFilter(filter, id)
  }
}

const emptyLabels: FilterLabels = {
  area: String,
  price: (min, max) => `${min}-${max}`,
  rating: String,
  rooms: String,
  search: String,
  station: String,
  tag: String,
  trusted: () => '',
}
