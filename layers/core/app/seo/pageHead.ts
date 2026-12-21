import { defaultImageAlt, defaultImagePath, siteName } from '../constants/site'
import type { Locale } from '../i18n/translator'
import { locales } from '../i18n/translator'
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
  // The address of the page in each language, without the query: what search engines should keep.
  paths: Record<Locale, string>
  title: string
}

const ogLocales: Record<Locale, string> = { en: 'en_US', ka: 'ka_GE', ru: 'ru_RU' }

export interface PageHead {
  // The page in each language, for hreflang; `x-default` is the English one.
  alternates: { href: string; hreflang: string }[]
  canonical: string
  htmlLang: Locale
  jsonLd: JsonLdNode[]
  meta: {
    description: string
    ogDescription: string
    ogImage: string
    ogImageAlt: string
    ogLocale: string
    ogLocaleAlternate: string[]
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

export function buildPageHead(origin: string, seo: PageSeo, locale: Locale): PageHead {
  const canonical = absoluteUrl(origin, seo.paths[locale])
  const image = seo.image ?? absoluteUrl(origin, defaultImagePath)
  const imageAlt = seo.image ? (seo.imageAlt ?? seo.title) : defaultImageAlt[locale]

  return {
    alternates: [
      ...locales.map((code) => ({ href: absoluteUrl(origin, seo.paths[code]), hreflang: code })),
      { href: absoluteUrl(origin, seo.paths.en), hreflang: 'x-default' },
    ],
    canonical,
    htmlLang: locale,
    jsonLd: seo.jsonLd?.(origin, locale) ?? [],
    meta: {
      description: seo.description,
      ogDescription: seo.description,
      ogImage: image,
      ogImageAlt: imageAlt,
      ogLocale: ogLocales[locale],
      ogLocaleAlternate: locales.filter((code) => code !== locale).map((code) => ogLocales[code]),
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
