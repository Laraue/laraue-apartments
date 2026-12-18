import type { Area } from './ListingPage.deps'

export interface District {
  count: number
  name: string
  subdistricts: Area[]
}

// The areas come one per district and subdistrict; the filter lists them by district.
export function groupDistricts(areas: Area[]): District[] {
  const byDistrict = new Map<string, Area[]>()
  for (const area of areas) {
    byDistrict.set(area.district, [...(byDistrict.get(area.district) ?? []), area])
  }

  return [...byDistrict].map(([name, items]) => ({
    count: items.reduce((sum, item) => sum + item.count, 0),
    name,
    subdistricts: items.filter((item) => item.subdistrict),
  }))
}
