import type { FlatAddress } from '#layers/listings/shared/urls'
import {
  districtSlug,
  flatPath,
  listingPath,
  localizedPath,
  minIndexableFlats,
  siteLocales,
} from '#layers/listings/shared/urls'

// A sitemap file holds 50,000 addresses at most (and 50 MB). Each flat is listed once for every
// language, so 10,000 flats are 30,000 addresses: well below both limits.
export const maxUrlsPerSitemap = 10_000

export interface SitemapArea {
  count: number
  district: string
}

// A page and when it last changed (an ISO date, when known). `path` is the English address; the
// sitemap lists the page in every language, each with links to the others.
export interface SitemapEntry {
  lastModified?: string
  path: string
}

export interface SitemapFlat extends FlatAddress {
  updatedAt: string
}

// The listing and the districts with enough flats: what can be known from the districts alone.
export function pageEntries(areas: SitemapArea[]): SitemapEntry[] {
  const flatsByDistrict = new Map<string, number>()
  for (const area of areas) {
    flatsByDistrict.set(area.district, (flatsByDistrict.get(area.district) ?? 0) + area.count)
  }

  const districts = [...flatsByDistrict]
    .filter(([, count]) => count >= minIndexableFlats)
    .map(([district]) => district)
    .toSorted((a, b) => districtSlug(a).localeCompare(districtSlug(b)))

  return [listingPath(), ...districts.map((district) => listingPath(district))].map((path) => ({
    path,
  }))
}

export function flatEntries(flats: SitemapFlat[]): SitemapEntry[] {
  return flats.map((flat) => ({ lastModified: flat.updatedAt, path: flatPath(flat) }))
}

// The flats come ordered by id, so a flat stays in the same file while others are added after it.
export function flatsPage(entries: SitemapEntry[], page: number): SitemapEntry[] | undefined {
  if (!Number.isInteger(page) || page < 1) {
    return undefined
  }
  const start = (page - 1) * maxUrlsPerSitemap
  return start < entries.length ? entries.slice(start, start + maxUrlsPerSitemap) : undefined
}

export function flatsPageCount(entries: SitemapEntry[]): number {
  return Math.ceil(entries.length / maxUrlsPerSitemap)
}

export function renderUrlSet(origin: string, entries: SitemapEntry[]): string {
  const urls = entries.flatMap((entry) => {
    const lastModified = entry.lastModified
      ? `<lastmod>${escapeXml(toDate(entry.lastModified))}</lastmod>`
      : ''
    // Every language lists the whole group (itself included) and the English page as x-default.
    const alternates = [
      ...siteLocales.map((locale) => ({
        href: absolute(origin, localizedPath(entry.path, locale)),
        hreflang: locale,
      })),
      { href: absolute(origin, entry.path), hreflang: 'x-default' },
    ]
      .map(
        (alternate) =>
          `<xhtml:link rel="alternate" hreflang="${alternate.hreflang}" href="${escapeXml(alternate.href)}"/>`,
      )
      .join('')

    return siteLocales.map((locale) => {
      const loc = escapeXml(absolute(origin, localizedPath(entry.path, locale)))
      return `  <url><loc>${loc}</loc>${lastModified}${alternates}</url>`
    })
  })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

// The index points to the files: the pages and one file for each block of flats.
export function renderSitemapIndex(origin: string, flatFiles: number): string {
  const paths = [
    '/sitemap-pages.xml',
    ...Array.from({ length: flatFiles }, (_, index) => `/sitemap-flats.xml?page=${index + 1}`),
  ]

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths.map((path) => `  <sitemap><loc>${escapeXml(absolute(origin, path))}</loc></sitemap>`),
    '</sitemapindex>',
    '',
  ].join('\n')
}

function absolute(origin: string, path: string): string {
  return `${origin.replace(/\/$/, '')}${path}`
}

// <lastmod> takes a date or a date with time; an invalid value is left as it came.
function toDate(value: string): string {
  const time = Date.parse(value)
  return Number.isNaN(time) ? value : new Date(time).toISOString()
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
