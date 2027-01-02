import { districtSlug, parseRoomsSlug } from '../../../shared/urls'
import type { ListingQuery } from './listingFilter'
import {
  applyListingPath,
  applyListingQuery,
  createListingFilter,
  listingPageSize,
} from './listingFilter'
import type { Area, ListingDeps, ListingFilter, ListingInitialData } from './ListingPage.deps'

export interface ListingPageData {
  // The district as the data names it, when the address has one.
  district: null | string
  filter: ListingFilter
  initial: ListingInitialData
  rooms: null | number
}

// What the route needs before the page can be shown. The segments are the parts of the address:
// nothing, a district, or a district and a number of rooms. Returns null for an address that does
// not exist (an unknown district, a number of rooms nobody offers, too many segments).
export async function loadListingPageData(
  deps: ListingDeps,
  segments: string[],
  query: ListingQuery,
): Promise<ListingPageData | null> {
  const [districtSegment, roomsSegment, ...rest] = segments
  const rooms = roomsSegment === undefined ? null : parseRoomsSlug(roomsSegment)
  if (rest.length > 0 || (roomsSegment !== undefined && rooms === null)) {
    return null
  }
  // Addresses like /wp-login.php come here as well: no need to ask the API about them.
  if (districtSegment !== undefined && !/^[a-z0-9-]+$/.test(districtSegment)) {
    return null
  }

  // The root page works without the lists of areas and stations; a district page needs the areas
  // to know which district the address means.
  const [areas, metroStations, stats] = await Promise.all([
    districtSegment === undefined ? deps.loadAreas().catch(() => []) : deps.loadAreas(),
    deps.loadMetroStations().catch(() => []),
    deps.loadStats().catch(() => null),
  ])

  const district = districtSegment === undefined ? null : findDistrict(areas, districtSegment)
  if (districtSegment !== undefined && district === null) {
    return null
  }

  const filter = applyListingQuery(
    applyListingPath(createListingFilter(), { district, rooms }),
    query,
  )
  const advertisements = await deps.loadAdvertisements(filter, 0, listingPageSize)

  return {
    district,
    filter,
    initial: {
      advertisements,
      areas,
      metroStations: metroStations.toSorted((a, b) => a.name.localeCompare(b.name)),
      stats,
    },
    rooms,
  }
}

function findDistrict(areas: Area[], slug: string): null | string {
  return areas.find((area) => districtSlug(area.district) === slug)?.district ?? null
}
