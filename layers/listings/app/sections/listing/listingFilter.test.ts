import { describe, expect, it } from 'vitest'

import { applyListingQuery, createListingFilter } from './listingFilter'

const readTrusted = (trusted: string) =>
  applyListingQuery(createListingFilter(), { trusted }).trusted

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

  it('keeps a filter that is already on when the address does not say', () => {
    const filter = { ...createListingFilter(), trusted: true }

    expect(applyListingQuery(filter, {}).trusted).toBe(true)
  })

  it('takes the first value of a repeated parameter', () => {
    expect(applyListingQuery(createListingFilter(), { minPrice: ['70', '90'] }).minPrice).toBe(70)
  })
})
