import { siteDescriptions, siteName } from '#layers/core/app/constants/site'
import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'
import { absoluteUrl, breadcrumbList, webSite } from '#layers/core/app/seo/jsonLd'
import type { JsonLdNode } from '#layers/core/app/seo/jsonLd'
import type { PageSeo } from '#layers/core/app/seo/pageHead'

import {
  districtLabel,
  flatPath,
  listingPath,
  localizedPath,
  minIndexableFlats,
  siteLocales,
} from '../../../shared/urls'
import { getTitle } from '../../shared/advertisementFormat'
import type { ListingQuery } from './listingFilter'
import { listingMessages } from './listingSeo.i18n'
import type { ListingPageData } from './loadListingPageData'

// What the page calls itself: the h1 and the start of the title.
export function buildListingHeading(
  data: Pick<ListingPageData, 'district' | 'rooms'>,
  locale: Locale,
): string {
  const { t } = createTranslator(listingMessages, locale)
  const subject = data.rooms
    ? t(data.rooms >= 4 ? 'subjectRooms4' : 'subjectRooms', { rooms: data.rooms })
    : t('subjectAll')
  const place = data.district ? `${districtLabel(data.district, locale)}, ` : ''
  return t('heading', { place, subject })
}

// The name of a rooms filter in a link: "2-room flats".
export function roomsLinkLabel(rooms: number, locale: Locale): string {
  const { t } = createTranslator(listingMessages, locale)
  return t(rooms >= 4 ? 'roomsLink4' : 'roomsLink', { rooms })
}

// The title, description and indexing rule of a listing page.
export function buildListingSeo(
  data: ListingPageData,
  query: ListingQuery,
  locale: Locale,
): PageSeo {
  const { t } = createTranslator(listingMessages, locale)
  const heading = buildListingHeading(data, locale)
  const flats = data.initial.advertisements.length

  const narrowed = Object.values(query).some((value) => value !== undefined && value !== '')
  const tooFew = (data.district !== null || data.rooms !== null) && flats < minIndexableFlats

  const path = listingPath(data.district ?? undefined, data.rooms ?? undefined)

  return {
    description: t('description', { heading }),
    jsonLd: (origin, language) => buildListingJsonLd(origin, data, heading, language),
    noindex: narrowed || tooFew,
    paths: Object.fromEntries(
      siteLocales.map((code) => [code, localizedPath(path, code)]),
    ) as Record<Locale, string>,
    title: t('title', { heading }),
  }
}

// The site (on the first page only), the way to the page and the flats on it, in the order shown.
function buildListingJsonLd(
  origin: string,
  data: ListingPageData,
  heading: string,
  locale: Locale,
): JsonLdNode[] {
  const { t } = createTranslator(listingMessages, locale)
  const at = (path: string) => localizedPath(path, locale)
  const crumbs = [{ path: at(listingPath()), title: t('breadcrumbCity') }]
  if (data.district) {
    crumbs.push({
      path: at(listingPath(data.district)),
      title: districtLabel(data.district, locale),
    })
  }
  if (data.rooms) {
    crumbs.push({
      path: at(listingPath(data.district ?? undefined, data.rooms)),
      title: t(data.rooms >= 4 ? 'breadcrumbRooms4' : 'breadcrumbRooms', { rooms: data.rooms }),
    })
  }

  return [
    ...(data.district || data.rooms
      ? []
      : [webSite(origin, siteName, siteDescriptions[locale], locale)]),
    breadcrumbList(origin, crumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: data.initial.advertisements.map((flat, index) => ({
        '@type': 'ListItem',
        name: getTitle(flat, locale),
        position: index + 1,
        url: absoluteUrl(origin, at(flatPath(flat))),
      })),
      name: heading,
    },
  ]
}
