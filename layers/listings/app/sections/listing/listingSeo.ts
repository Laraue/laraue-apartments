import { siteDescription, siteName } from '#layers/core/app/constants/site'
import { breadcrumbList, absoluteUrl, webSite } from '#layers/core/app/seo/jsonLd'
import type { JsonLdNode } from '#layers/core/app/seo/jsonLd'
import type { PageSeo } from '#layers/core/app/seo/pageHead'

import { districtLabel, flatPath, listingPath, minIndexableFlats } from '../../../shared/urls'
import { getTitle } from '../../shared/advertisementFormat'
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
    jsonLd: (origin) => buildListingJsonLd(origin, data, heading),
    noindex: narrowed || tooFew,
    path: listingPath(data.district ?? undefined, data.rooms ?? undefined),
    title: `${heading}, ranked by renovation quality`,
  }
}

// The site (on the first page only), the way to the page and the flats on it, in the order shown.
function buildListingJsonLd(origin: string, data: ListingPageData, heading: string): JsonLdNode[] {
  const crumbs = [{ path: listingPath(), title: 'Tbilisi apartments' }]
  if (data.district) {
    crumbs.push({ path: listingPath(data.district), title: districtLabel(data.district) })
  }
  if (data.rooms) {
    crumbs.push({
      path: listingPath(data.district ?? undefined, data.rooms),
      title: roomsPhrase(data.rooms),
    })
  }

  return [
    ...(data.district || data.rooms ? [] : [webSite(origin, siteName, siteDescription)]),
    breadcrumbList(origin, crumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: data.initial.advertisements.map((flat, index) => ({
        '@type': 'ListItem',
        name: getTitle(flat),
        position: index + 1,
        url: absoluteUrl(origin, flatPath(flat)),
      })),
      name: heading,
    },
  ]
}
