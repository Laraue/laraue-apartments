import { districtSlug, listingPath, minIndexableFlats } from '#layers/listings/shared/urls'

export interface SitemapArea {
  count: number
  district: string
}

// The address of every page worth indexing that can be known from the districts alone: the listing
// and the districts with enough flats. The pages of single flats are added by APR-12.
export function sitemapPaths(areas: SitemapArea[]): string[] {
  const flatsByDistrict = new Map<string, number>()
  for (const area of areas) {
    flatsByDistrict.set(area.district, (flatsByDistrict.get(area.district) ?? 0) + area.count)
  }

  const districts = [...flatsByDistrict]
    .filter(([, count]) => count >= minIndexableFlats)
    .map(([district]) => district)
    .toSorted((a, b) => districtSlug(a).localeCompare(districtSlug(b)))

  return [listingPath(), ...districts.map((district) => listingPath(district))]
}

export function renderSitemap(origin: string, paths: string[]): string {
  const base = origin.replace(/\/$/, '')
  const urls = paths.map((path) => `  <url><loc>${escapeXml(base + path)}</loc></url>`)

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}
