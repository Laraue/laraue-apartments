import { describe, expect, it } from 'vitest'

import { applyListingQuery, createListingFilter } from './listingFilter'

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

  it('takes the first value of a repeated parameter', () => {
    expect(applyListingQuery(createListingFilter(), { minPrice: ['70', '90'] }).minPrice).toBe(70)
  })
})
