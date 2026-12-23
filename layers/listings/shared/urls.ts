// The addresses of the public pages and how they are built from the data. This module has no Vue and
// no Nuxt, because the server (the sitemap) builds the same addresses as the pages do.

export const listingBasePath = '/tbilisi'

// The languages of the site. English is at the address itself, Russian under /ru, Georgian under /ka.
export type SiteLocale = 'en' | 'ka' | 'ru'

export const siteLocales: SiteLocale[] = ['en', 'ru', 'ka']

// The address of a page in a language: `/tbilisi` becomes `/ru/tbilisi`.
export function localizedPath(path: string, locale: SiteLocale): string {
  if (locale === 'en') {
    return path
  }
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}

// A district or rooms page with fewer flats than this is not worth a place in search results.
export const minIndexableFlats = 10

export interface FlatAddress {
  district: null | string
  id: number
  roomsCount: number
  square: number
}

const transliteration: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'y',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'kh',
  ц: 'ts',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
}

// The data holds district names in Russian; addresses and titles use Latin letters.
export function transliterate(text: string): string {
  return [...text.toLowerCase()].map((letter) => transliteration[letter] ?? letter).join('')
}

export function toSlug(text: string): string {
  return transliterate(text)
    .replaceAll(/[^a-z0-9]+/g, '-')
    .replaceAll(/^-+|-+$/g, '')
}

export function districtSlug(district: string): string {
  return toSlug(district)
}

// The district as shown in titles: "Saburtalo", "Didi Digomi". The data holds the Russian names,
// which the Russian pages show as they are.
export function districtLabel(district: string, locale: SiteLocale = 'en'): string {
  if (locale === 'ru') {
    return district
  }
  return toSlug(district)
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const maxRoomsSlug = '4-plus-room'

export function roomsSlug(rooms: number): string {
  return rooms >= 4 ? maxRoomsSlug : `${rooms}-room`
}

// The number the filter uses; the last option stands for that many rooms or more.
export function parseRoomsSlug(slug: string): null | number {
  if (slug === maxRoomsSlug) {
    return 4
  }
  const match = /^([1-3])-room$/.exec(slug)
  return match ? Number(match[1]) : null
}

export function listingPath(district?: string, rooms?: number): string {
  return [listingBasePath, district && districtSlug(district), rooms && roomsSlug(rooms)]
    .filter(Boolean)
    .join('/')
}

export function flatSlug(flat: FlatAddress): string {
  const rooms = flat.roomsCount > 0 ? `${flat.roomsCount}-room-apartment` : 'studio'
  const district = flat.district ? districtSlug(flat.district) : null
  return [flat.id, rooms, district, `${Math.round(flat.square)}m2`]
    .filter((part) => part !== null)
    .join('-')
}

// The part of the flat page with the other ads of the same flat.
export const otherAdsAnchor = 'other-ads'

export function flatPath(flat: FlatAddress): string {
  return `/flat/${flatSlug(flat)}`
}

// The id leads the slug; the rest is for people and search engines.
export function parseFlatId(slug: string): null | number {
  const match = /^(\d+)(?:-|$)/.exec(slug)
  return match ? Number(match[1]) : null
}
