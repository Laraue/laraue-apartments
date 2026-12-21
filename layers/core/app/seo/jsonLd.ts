import type { Locale } from '../i18n/translator'

// Structured data (schema.org JSON-LD) that search engines read from the page. The builders are plain
// functions of the site origin, so they can be tested; `usePageSeo` writes the result into the head.

export interface BreadcrumbItem {
  // The address with no origin, like `/tbilisi`.
  path: string
  title: string
}

export type JsonLdNode = Record<string, unknown>

export type JsonLdBuilder = (origin: string, locale: Locale) => JsonLdNode[]

export function absoluteUrl(origin: string, path: string): string {
  return `${origin.replace(/\/$/, '')}${path}`
}

export function breadcrumbList(origin: string, items: BreadcrumbItem[]): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      item: absoluteUrl(origin, item.path),
      name: item.title,
      position: index + 1,
    })),
  }
}

export function webSite(
  origin: string,
  name: string,
  description: string,
  locale: Locale,
): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    description,
    inLanguage: locale,
    name,
    url: absoluteUrl(origin, locale === 'en' ? '/' : `/${locale}`),
  }
}

// The JSON goes into a <script> element: `<` is escaped so that text from the data (a flat's
// description) cannot close the element.
export function serializeJsonLd(node: JsonLdNode): string {
  return JSON.stringify(node).replaceAll('<', '\\u003c')
}
