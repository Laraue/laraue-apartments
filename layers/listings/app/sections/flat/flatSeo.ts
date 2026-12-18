import type { PageSeo } from '#layers/core/app/seo/pageHead'

import { flatPath } from '../../../shared/urls'
import type { Advertisement } from '../../shared/advertisement'
import { formatMoney, getPriceComparison, getTitle } from '../../shared/advertisementFormat'

// The title, description and picture of a flat's page.
export function buildFlatSeo(flat: Advertisement): PageSeo {
  const parts = [
    `${getTitle(flat)} for sale in Tbilisi for ${formatMoney(flat.totalPrice)}.`,
    flat.renovationRating === null
      ? null
      : `Renovation rating ${flat.renovationRating}/6, judged from the photos.`,
    flat.predictedMarketPrice ? `${getPriceComparison(flat)}.` : null,
  ]

  return {
    description: parts.filter(Boolean).join(' '),
    image: flat.images[0]?.url,
    path: flatPath(flat),
    title: `${getTitle(flat)}, ${formatMoney(flat.totalPrice)}`,
  }
}
