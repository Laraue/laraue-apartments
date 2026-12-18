import { describe, expect, it } from 'vitest'

import { groupDistricts } from './groupDistricts'

describe('groupDistricts', () => {
  it('sums the flats of a district and lists its subdistricts', () => {
    const districts = groupDistricts([
      { count: 10, district: 'Vake', subdistrict: 'Vera' },
      { count: 5, district: 'Vake', subdistrict: null },
      { count: 7, district: 'Saburtalo', subdistrict: 'Nutsubidze' },
    ])

    expect(districts).toEqual([
      {
        count: 15,
        name: 'Vake',
        subdistricts: [{ count: 10, district: 'Vake', subdistrict: 'Vera' }],
      },
      {
        count: 7,
        name: 'Saburtalo',
        subdistricts: [{ count: 7, district: 'Saburtalo', subdistrict: 'Nutsubidze' }],
      },
    ])
  })

  it('returns nothing when there are no areas', () => {
    expect(groupDistricts([])).toEqual([])
  })
})
