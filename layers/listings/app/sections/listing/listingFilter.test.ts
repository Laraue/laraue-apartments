import { describe, expect, it } from 'vitest'

import { orderings } from './components/FilterBar/filterOptions'
import { applyListingQuery, bestValueSort, createListingFilter } from './listingFilter'

const readTags = (tags: string) => applyListingQuery(createListingFilter(), { tags }).tags

const readTrusted = (trusted: string) =>
  applyListingQuery(createListingFilter(), { trusted }).trusted

describe('createListingFilter', () => {
  it('lists the best flats for their price first, and offers that order first', () => {
    expect(createListingFilter().sortBy).toBe(bestValueSort)
    expect(orderings[0].value).toBe(bestValueSort)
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

  it('turns on the no-risk-flags filter for trusted=1 or trusted=true, nothing else', () => {
    expect(readTrusted('1')).toBe(true)
    expect(readTrusted('true')).toBe(true)
    expect(readTrusted('0')).toBe(false)
    expect(readTrusted('')).toBe(false)
  })

  it('reads the tags of the address, skipping names the site does not offer', () => {
    expect(readTags('owner_direct,urgent_sale')).toEqual(['owner_direct', 'urgent_sale'])
    expect(readTags('owner_direct,owner_direct')).toEqual(['owner_direct'])
    expect(readTags('rented_out,nonsense,furniture_included')).toEqual(['furniture_included'])
    expect(readTags('')).toEqual([])
  })

  it('keeps a filter that is already on when the address does not say', () => {
    const filter = { ...createListingFilter(), trusted: true }

    expect(applyListingQuery(filter, {}).trusted).toBe(true)
  })

  it('takes the first value of a repeated parameter', () => {
    expect(applyListingQuery(createListingFilter(), { minPrice: ['70', '90'] }).minPrice).toBe(70)
  })
})
