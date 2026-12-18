import { absoluteUrl, breadcrumbList } from '#layers/core/app/seo/jsonLd'
import type { JsonLdNode } from '#layers/core/app/seo/jsonLd'
import type { PageSeo } from '#layers/core/app/seo/pageHead'

import { districtLabel, flatPath, listingPath } from '../../../shared/urls'
import type { Advertisement } from '../../shared/advertisement'
import { formatMoney, getPriceComparison, getTitle } from '../../shared/advertisementFormat'

// The photos a search engine gets for the flat; the first is the link preview.
const maxJsonLdImages = 5

// "2-room apartment for sale in Saburtalo, Tbilisi, 64 m², $118,000"
export function buildFlatHeading(flat: Advertisement): string {
  const kind = flat.roomsCount > 0 ? `${flat.roomsCount}-room apartment` : 'Studio apartment'
  const place = flat.district ? `${districtLabel(flat.district)}, ` : ''
  return `${kind} for sale in ${place}Tbilisi`
}

// The title, description and picture of a flat's page.
export function buildFlatSeo(flat: Advertisement): PageSeo {
  const heading = buildFlatHeading(flat)
  const parts = [
    `${heading}, ${flat.square} m², floor ${flat.floorNumber} of ${flat.totalFloorsNumber}, ${formatMoney(flat.totalPrice)}.`,
    flat.renovationRating === null
      ? null
      : `Renovation rating ${flat.renovationRating}/6, judged from the photos.`,
    flat.predictedMarketPrice ? `${getPriceComparison(flat)}.` : null,
  ]

  const description = parts.filter(Boolean).join(' ')

  return {
    description,
    image: flat.images[0]?.url,
    imageAlt: `${heading}, ${flat.square} m²`,
    jsonLd: (origin) => buildFlatJsonLd(origin, flat, heading, description),
    path: flatPath(flat),
    title: `${heading}, ${flat.square} m², ${formatMoney(flat.totalPrice)}`,
  }
}

// The way to the page and the flat as a product with its price.
function buildFlatJsonLd(
  origin: string,
  flat: Advertisement,
  heading: string,
  description: string,
): JsonLdNode[] {
  const crumbs = [{ path: listingPath(), title: 'Tbilisi apartments' }]
  if (flat.district) {
    crumbs.push({ path: listingPath(flat.district), title: districtLabel(flat.district) })
  }
  crumbs.push({ path: flatPath(flat), title: getTitle(flat) })

  return [
    breadcrumbList(origin, crumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      ...(flat.images.length > 0 && {
        image: flat.images.slice(0, maxJsonLdImages).map((image) => image.url),
      }),
      description: flat.shortDescription || description,
      name: `${heading}, ${flat.square} m²`,
      offers: {
        '@type': 'Offer',
        availability: 'https://schema.org/InStock',
        price: flat.totalPrice,
        priceCurrency: 'USD',
        url: absoluteUrl(origin, flatPath(flat)),
      },
      sku: String(flat.id),
      url: absoluteUrl(origin, flatPath(flat)),
    },
  ]
}
