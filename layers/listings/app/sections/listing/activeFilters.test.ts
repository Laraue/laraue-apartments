import { describe, expect, it } from 'vitest'

import { clearActiveFilter, clearAllFilters, getActiveFilters } from './activeFilters'
import type { FilterLabels } from './activeFilters'
import { createListingFilter } from './listingFilter'

const labels: FilterLabels = {
  area: (name) => `district ${name}`,
  price: (min, max) => `price ${min}-${max}`,
  rating: (min) => `grade ${min}+`,
  risky: () => 'with risk flags',
  rooms: (count) => `${count} rooms`,
  search: (text) => `"${text}"`,
  station: (id) => `metro ${id}`,
  tag: (name) => `tag ${name}`,
}

describe('getActiveFilters', () => {
  it('has no chips for an untouched filter', () => {
    expect(getActiveFilters(createListingFilter(), labels)).toEqual([])
  })

  it('has a chip for each thing the visitor set, rooms in order', () => {
    const filter = {
      ...createListingFilter(),
      areas: ['Vake'],
      maxPrice: '200',
      metroIds: [7],
      minPrice: '',
      minRenovationRating: 4,
      roomsCount: [3, 1],
      searchString: ' park ',
      showRisky: true,
    }

    expect(getActiveFilters(filter, labels).map((chip) => chip.label)).toEqual([
      '"park"',
      'district Vake',
      'metro 7',
      '1 rooms',
      '3 rooms',
      'grade 4+',
      'price -200',
      'with risk flags',
    ])
  })

  it('ignores a cleared number input and a blank search', () => {
    const filter = { ...createListingFilter(), maxPrice: '', minPrice: '', searchString: '  ' }

    expect(getActiveFilters(filter, labels)).toEqual([])
  })
})

describe('clearing', () => {
  it('removes one filter and leaves the others and the order', () => {
    const filter = {
      ...createListingFilter(),
      areas: ['Vake'],
      roomsCount: [1, 2],
      sortBy: 3,
    }

    clearActiveFilter(filter, 'rooms:1')
    expect(filter.roomsCount).toEqual([2])

    clearActiveFilter(filter, 'area')
    expect(filter.areas).toEqual([])
    expect(filter.sortBy).toBe(3)
  })

  it('removes the whole price range with one chip', () => {
    const filter = { ...createListingFilter(), maxPrice: '300', minPrice: '100' }

    clearActiveFilter(filter, 'price')

    expect(filter.minPrice).toBeNull()
    expect(filter.maxPrice).toBeNull()
  })

  it('has one chip for each tag, before the risk flags chip', () => {
    const filter = {
      ...createListingFilter(),
      showRisky: true,
      tags: ['owner_direct', 'urgent_sale'],
    }

    expect(getActiveFilters(filter, labels)).toEqual([
      { id: 'tag:owner_direct', label: 'tag owner_direct' },
      { id: 'tag:urgent_sale', label: 'tag urgent_sale' },
      { id: 'risky', label: 'with risk flags' },
    ])
  })

  it('removes one tag with its chip and keeps the others', () => {
    const filter = { ...createListingFilter(), tags: ['owner_direct', 'urgent_sale'] }

    clearActiveFilter(filter, 'tag:owner_direct')

    expect(filter.tags).toEqual(['urgent_sale'])
  })

  it('hides the flats with risk flags again with its chip', () => {
    const filter = { ...createListingFilter(), showRisky: true }

    clearActiveFilter(filter, 'risky')

    expect(filter.showRisky).toBe(false)
  })

  it('clears every filter but keeps the order', () => {
    const filter = {
      ...createListingFilter(),
      areas: ['Vake'],
      maxPrice: '300',
      metroIds: [2],
      minRenovationRating: 5,
      roomsCount: [2],
      searchString: 'x',
      showRisky: true,
      sortBy: 4,
      sortOrder: 1,
    }

    clearAllFilters(filter)

    expect(getActiveFilters(filter, labels)).toEqual([])
    expect(filter.sortBy).toBe(4)
    expect(filter.sortOrder).toBe(1)
  })
})
