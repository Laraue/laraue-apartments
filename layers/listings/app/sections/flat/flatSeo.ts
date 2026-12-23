import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'
import { absoluteUrl, breadcrumbList } from '#layers/core/app/seo/jsonLd'
import type { JsonLdNode } from '#layers/core/app/seo/jsonLd'
import type { PageSeo } from '#layers/core/app/seo/pageHead'

import {
  districtLabel,
  flatPath,
  listingPath,
  localizedPath,
  siteLocales,
} from '../../../shared/urls'
import type { FlatAddress } from '../../../shared/urls'
import type { Advertisement } from '../../shared/advertisement'
import {
  formatMoney,
  formatNumber,
  getPriceCheck,
  getPriceComparison,
  getTitle,
  squareUnits,
} from '../../shared/advertisementFormat'
import { flatMessages } from './flatSeo.i18n'

// The photos a search engine gets for the flat; the first is the link preview.
const maxJsonLdImages = 5

// "2-room apartment for sale in Saburtalo, Tbilisi"
export function buildFlatHeading(flat: Advertisement, locale: Locale): string {
  const { t } = createTranslator(flatMessages, locale)
  const kind = flat.roomsCount > 0 ? t('kind', { rooms: flat.roomsCount }) : t('kindStudio')
  const place = flat.district ? `${districtLabel(flat.district, locale)}, ` : ''
  return t('heading', { kind, place })
}

// The ad whose page search engines should keep: all the ads of one flat name the main one, so their
// pages do not compete with each other.
function getMainAd(flat: Advertisement): FlatAddress {
  return flat.otherAdvertisements.find((other) => other.id === flat.duplicateOfId) ?? flat
}

// The title, description and picture of a flat's page.
export function buildFlatSeo(flat: Advertisement, locale: Locale): PageSeo {
  const { t } = createTranslator(flatMessages, locale)
  const heading = buildFlatHeading(flat, locale)
  const square = `${formatNumber(flat.square, locale)} ${squareUnits[locale]}`
  const price = formatMoney(flat.totalPrice, locale)
  const parts = [
    t('description', {
      floor: flat.floorNumber,
      heading,
      price,
      square,
      total: flat.totalFloorsNumber,
    }),
    flat.renovationRating === null ? null : t('rating', { rating: flat.renovationRating }),
    flat.predictedMarketPrice && !getPriceCheck(flat)
      ? `${getPriceComparison(flat, locale)}.`
      : null,
  ]

  const description = parts.filter(Boolean).join(' ')

  return {
    description,
    image: flat.images[0]?.url,
    imageAlt: `${heading}, ${square}`,
    jsonLd: (origin, language) =>
      buildFlatJsonLd(origin, flat, `${heading}, ${square}`, description, language),
    paths: Object.fromEntries(
      siteLocales.map((code) => [code, localizedPath(flatPath(getMainAd(flat)), code)]),
    ) as Record<Locale, string>,
    title: t('title', { heading, price, square }),
  }
}

// The way to the page and the flat as a product with its price.
function buildFlatJsonLd(
  origin: string,
  flat: Advertisement,
  name: string,
  description: string,
  locale: Locale,
): JsonLdNode[] {
  const { t } = createTranslator(flatMessages, locale)
  const at = (path: string) => localizedPath(path, locale)
  const url = absoluteUrl(origin, at(flatPath(flat)))
  const crumbs = [{ path: at(listingPath()), title: t('breadcrumbCity') }]
  if (flat.district) {
    crumbs.push({
      path: at(listingPath(flat.district)),
      title: districtLabel(flat.district, locale),
    })
  }
  crumbs.push({ path: at(flatPath(flat)), title: getTitle(flat, locale) })

  return [
    breadcrumbList(origin, crumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      ...(flat.images.length > 0 && {
        image: flat.images.slice(0, maxJsonLdImages).map((image) => image.url),
      }),
      description: flat.shortDescription || description,
      inLanguage: locale,
      name,
      offers: {
        '@type': 'Offer',
        availability: 'https://schema.org/InStock',
        price: flat.totalPrice,
        priceCurrency: 'USD',
        url,
      },
      sku: String(flat.id),
      url,
    },
  ]
}
