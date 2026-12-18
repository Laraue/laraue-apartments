import type { PageSeo } from '#layers/core/app/seo/pageHead'

import { districtLabel, listingPath, minIndexableFlats } from '../../../shared/urls'
import type { ListingQuery } from './listingFilter'
import type { ListingPageData } from './loadListingPageData'

const roomsPhrase = (rooms: number) => (rooms >= 4 ? '4+ room' : `${rooms}-room`)

// What the page calls itself: the h1 and the start of the title.
export function buildListingHeading(data: Pick<ListingPageData, 'district' | 'rooms'>): string {
  const subject = data.rooms ? `${roomsPhrase(data.rooms)} apartments` : 'Apartments'
  return `${subject} for sale in ${data.district ? `${districtLabel(data.district)}, ` : ''}Tbilisi`
}

// The title, description and indexing rule of a listing page.
export function buildListingSeo(data: ListingPageData, query: ListingQuery): PageSeo {
  const heading = buildListingHeading(data)
  const flats = data.initial.advertisements.length

  const narrowed = Object.values(query).some((value) => value !== undefined && value !== '')
  const tooFew = (data.district !== null || data.rooms !== null) && flats < minIndexableFlats

  return {
    description:
      `${heading}, ranked by the finish seen on their photos, with the price compared to similar ` +
      'flats. Filter by rooms, renovation rating and price.',
    noindex: narrowed || tooFew,
    path: listingPath(data.district ?? undefined, data.rooms ?? undefined),
    title: `${heading}, ranked by renovation quality`,
  }
}
