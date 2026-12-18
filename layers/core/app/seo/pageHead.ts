import { defaultImageAlt, defaultImagePath, siteName } from '../constants/site'
import type { JsonLdBuilder, JsonLdNode } from './jsonLd'
import { absoluteUrl } from './jsonLd'

// What a page tells search engines and link previews. Pure, so it can be tested; `usePageSeo` puts
// it into the head.

export interface PageSeo {
  description: string
  // The first photo or a picture of the site; absolute address. Pages without one show the picture
  // of the site.
  image?: string
  imageAlt?: string
  // Structured data of the page; gets the origin to write absolute addresses.
  jsonLd?: JsonLdBuilder
  // Keep the page out of search results (a filtered or nearly empty list).
  noindex?: boolean
  // The address without the query: what search engines should keep.
  path: string
  title: string
}

export interface PageHead {
  canonical: string
  jsonLd: JsonLdNode[]
  meta: {
    description: string
    ogDescription: string
    ogImage: string
    ogImageAlt: string
    ogLocale: string
    ogSiteName: string
    ogTitle: string
    ogType: 'website'
    ogUrl: string
    robots: string
    title: string
    twitterCard: 'summary_large_image'
    twitterDescription: string
    twitterImage: string
    twitterTitle: string
  }
}

export function buildPageHead(origin: string, seo: PageSeo): PageHead {
  const canonical = absoluteUrl(origin, seo.path)
  const image = seo.image ?? absoluteUrl(origin, defaultImagePath)
  const imageAlt = seo.image ? (seo.imageAlt ?? seo.title) : defaultImageAlt

  return {
    canonical,
    jsonLd: seo.jsonLd?.(origin) ?? [],
    meta: {
      description: seo.description,
      ogDescription: seo.description,
      ogImage: image,
      ogImageAlt: imageAlt,
      ogLocale: 'en_US',
      ogSiteName: siteName,
      ogTitle: seo.title,
      ogType: 'website',
      ogUrl: canonical,
      robots: seo.noindex ? 'noindex, follow' : 'index, follow',
      title: seo.title,
      twitterCard: 'summary_large_image',
      twitterDescription: seo.description,
      twitterImage: image,
      twitterTitle: seo.title,
    },
  }
}
