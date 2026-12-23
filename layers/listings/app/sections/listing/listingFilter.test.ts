import { describe, expect, it } from 'vitest'

import { orderings } from './components/FilterBar/filterOptions'
import { applyListingQuery, bestValueSort, createListingFilter } from './listingFilter'

const readTags = (tags: string) => applyListingQuery(createListingFilter(), { tags }).tags

const readRisky = (risky: string) => applyListingQuery(createListingFilter(), { risky }).showRisky

describe('createListingFilter', () => {
  it('lists the best flats for their price first, and offers that order first', () => {
    expect(createListingFilter().sortBy).toBe(bestValueSort)
    expect(orderings[0].value).toBe(bestValueSort)
  })

  it('hides the flats with risk flags', () => {
    expect(createListingFilter().showRisky).toBe(false)
  })

  it('asks for the best flat first', () => {
    // the API sorts descending for 0
    expect(createListingFilter().sortOrder).toBe(0)
  })
})

describe('applyListingQuery', () => {
  it('reads the price and renovation limits from the address', () => {
    const filter = applyListingQuery(createListingFilter(), {
      maxPrice: '150',
      maxRenovationRating: '5',
      minPrice: '50',
      minRenovationRating: '3',
    })

    expect(filter).toMatchObject({
      maxPrice: 150,
      maxRenovationRating: 5,
      minPrice: 50,
      minRenovationRating: 3,
    })
  })

  it('keeps the defaults for what the address does not carry or cannot be read', () => {
    const filter = applyListingQuery(createListingFilter(), { maxPrice: '', minPrice: 'cheap' })

    expect(filter).toEqual(createListingFilter())
  })

  it('shows the flats with risk flags for risky=1 or risky=true, nothing else', () => {
    expect(readRisky('1')).toBe(true)
    expect(readRisky('true')).toBe(true)
    expect(readRisky('0')).toBe(false)
    expect(readRisky('')).toBe(false)
  })

  it('opens an old link with trusted=1 as the usual list', () => {
    expect(applyListingQuery(createListingFilter(), { trusted: '1' })).toEqual(
      createListingFilter(),
    )
  })

  it('reads the tags of the address, skipping names the site does not offer', () => {
    expect(readTags('owner_direct,urgent_sale')).toEqual(['owner_direct', 'urgent_sale'])
    expect(readTags('owner_direct,owner_direct')).toEqual(['owner_direct'])
    expect(readTags('rented_out,nonsense,furniture_included')).toEqual(['furniture_included'])
    expect(readTags('')).toEqual([])
  })

  it('keeps a filter that is already on when the address does not say', () => {
    const filter = { ...createListingFilter(), showRisky: true }

    expect(applyListingQuery(filter, {}).showRisky).toBe(true)
  })

  it('takes the first value of a repeated parameter', () => {
    expect(applyListingQuery(createListingFilter(), { minPrice: ['70', '90'] }).minPrice).toBe(70)
  })
})
