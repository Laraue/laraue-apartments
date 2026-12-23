import { describe, expect, it } from 'vitest'

import { getListingCounts } from './listingCounts'

const areas = [
  { count: 60, district: 'Vake', subdistrict: null },
  { count: 30, district: 'Saburtalo', subdistrict: null },
]
const stats = { descriptionsRead: 100, flats: 100, flatsWithRiskFlags: 20, photosAnalyzed: 900 }

describe('getListingCounts', () => {
  it('leaves the flats with risk flags out of the total and says how many they are', () => {
    expect(getListingCounts({ areas, isNarrowed: false, showRisky: false, stats })).toEqual({
      hidden: 20,
      total: 80,
    })
  })

  it('counts every flat when the ones with risk flags are shown', () => {
    expect(getListingCounts({ areas, isNarrowed: false, showRisky: true, stats })).toEqual({
      hidden: 0,
      total: 100,
    })
  })

  it('knows no numbers for a narrowed list', () => {
    expect(getListingCounts({ areas, isNarrowed: true, showRisky: false, stats })).toEqual({
      hidden: null,
      total: null,
    })
  })

  it('does not guess how many are hidden without the statistics', () => {
    expect(getListingCounts({ areas, isNarrowed: false, showRisky: false, stats: null })).toEqual({
      hidden: null,
      total: null,
    })
    expect(getListingCounts({ areas, isNarrowed: false, showRisky: true, stats: null }).total).toBe(
      90,
    )
  })
})
