import { describe, expect, it } from 'vitest'

import { createListingFilter } from './listingFilter'
import { toListRequest } from './ListingPage.deps.impl'

describe('toListRequest', () => {
  it('sends prices typed in thousands as dollars', () => {
    const filter = { ...createListingFilter(), maxPrice: 150, minPrice: '50' }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.minPrice).toBe(50_000)
    expect(body.maxPrice).toBe(150_000)
  })

  it('sends no price limit for an empty or cleared field', () => {
    const filter = { ...createListingFilter(), maxPrice: '', minPrice: 0 }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.minPrice).toBeNull()
    expect(body.maxPrice).toBeNull()
  })

  it('turns the last rooms option into that many rooms or more', () => {
    const filter = { ...createListingFilter(), roomsCount: [1, 4] }

    const { filter: body } = toListRequest(filter, 0, 21)

    expect(body.roomsCount).toEqual([1, ...Array.from({ length: 17 }, (_, index) => 4 + index)])
    expect(body.roomsCount?.at(-1)).toBe(20)
  })

  it('asks only for flats without risk flags until the visitor wants to see them', () => {
    expect(toListRequest(createListingFilter(), 0, 21).filter.trusted).toBe(true)
    expect(toListRequest({ ...createListingFilter(), showRisky: true }, 0, 21).filter.trusted).toBe(
      false,
    )
  })

  it('asks for the flats that have all the chosen tags', () => {
    const filter = { ...createListingFilter(), tags: ['owner_direct', 'urgent_sale'] }

    expect(toListRequest(filter, 0, 21).filter.tags).toEqual(['owner_direct', 'urgent_sale'])
  })

  it('passes the page and its size', () => {
    expect(toListRequest(createListingFilter(), 3, 21).pagination).toEqual({ page: 3, perPage: 21 })
  })
})
