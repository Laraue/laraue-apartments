import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'

import type { Advertisement } from './advertisement'
import { RatingConfidence } from './advertisement'

const newFlatDays = 7
const dayInMilliseconds = 24 * 60 * 60 * 1000

// The language of the numbers and dates, as the browser's `Intl` names it.
const intlLocales: Record<Locale, string> = { en: 'en-US', ru: 'ru-RU' }

const moneyFormatters = {
  en: new Intl.NumberFormat(intlLocales.en, {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }),
  ru: new Intl.NumberFormat(intlLocales.ru, {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }),
}

const numberFormatters = {
  en: new Intl.NumberFormat(intlLocales.en, { maximumFractionDigits: 1 }),
  ru: new Intl.NumberFormat(intlLocales.ru, { maximumFractionDigits: 1 }),
}

export const advertisementMessages = {
  en: {
    comparedAbove: '{percent}% above similar flats in {area} ({count})',
    comparedBelow: '{percent}% below similar flats in {area} ({count})',
    comparedSame: 'Same price as similar flats in {area} ({count})',
    confidenceHigh: 'kitchen and bathroom seen',
    confidenceLow: 'no kitchen or bathroom photos',
    confidenceMedium: 'kitchen or bathroom not seen',
    flat: 'Flat',
    flatRooms: '{rooms}-room flat',
    valueTop: 'Top {percent}% for grade and price in {area} ({count})',
  },
  ru: {
    comparedAbove: 'На {percent}% дороже похожих квартир в {area} ({count})',
    comparedBelow: 'На {percent}% дешевле похожих квартир в {area} ({count})',
    comparedSame: 'Цена как у похожих квартир в {area} ({count})',
    confidenceHigh: 'видны кухня и ванная',
    confidenceLow: 'нет фото кухни и ванной',
    confidenceMedium: 'кухня или ванная не видны',
    flat: 'Студия',
    flatRooms: '{rooms}-комнатная квартира',
    valueTop: 'Топ {percent}% по ремонту и цене в {area} ({count})',
  },
}

export function formatMoney(value: number, locale: Locale): string {
  return moneyFormatters[locale].format(value)
}

export function formatNumber(value: number, locale: Locale): string {
  return numberFormatters[locale].format(value)
}

// One format and one time zone for each language, so the server and the browser write the same text.
export function formatDate(date: string, locale: Locale): string {
  return new Date(Date.parse(date)).toLocaleDateString(intlLocales[locale], { timeZone: 'UTC' })
}

// How far the price is from the one similar flats ask, in percent.
export function getPriceDifference(item: Advertisement): number {
  return Math.round((item.totalPrice / item.predictedMarketPrice - 1) * 100)
}

// Whether the flat asks less or more than similar flats; `null` when there is nothing to compare.
export function getPriceVerdict(item: Advertisement): 'above' | 'below' | 'same' | null {
  if (!item.predictedMarketPrice) {
    return null
  }
  const difference = getPriceDifference(item)
  if (difference === 0) {
    return 'same'
  }
  return difference < 0 ? 'below' : 'above'
}

export function getPriceComparison(item: Advertisement, locale: Locale): string {
  const { t } = createTranslator(advertisementMessages, locale)
  const difference = getPriceDifference(item)
  const params = {
    area: item.comparedArea ?? '',
    count: item.comparedFlatsCount ?? 0,
    percent: Math.abs(difference),
  }
  if (difference === 0) {
    return t('comparedSame', params)
  }
  return t(difference < 0 ? 'comparedBelow' : 'comparedAbove', params)
}

// Flats below the better half of their area are not marked: "Top 80%" says nothing good.
const maxShownValueShare = 50

// The share of the ranked flats of the area that are as good or better for the grade and the price,
// in percent: 4 means only 4 of 100 are ahead. `null` when the flat is not ranked or is not in the
// better half.
export function getValueShare(item: Advertisement): null | number {
  if (item.valuePercentile === null || item.valuePoolSize === null || item.valueArea === null) {
    return null
  }
  // The share comes from a fraction with four digits, rounded first so 0.96 is 4 and not 5.
  const share = Math.max(1, Math.ceil(Math.round((1 - item.valuePercentile) * 10_000) / 100))
  return share <= maxShownValueShare ? share : null
}

export function getValuePosition(item: Advertisement, locale: Locale): null | string {
  const share = getValueShare(item)
  if (share === null) {
    return null
  }
  const { t } = createTranslator(advertisementMessages, locale)
  return t('valueTop', {
    area: item.valueArea ?? '',
    count: item.valuePoolSize ?? 0,
    percent: share,
  })
}

export function getTitle(item: Advertisement, locale: Locale): string {
  const { t } = createTranslator(advertisementMessages, locale)
  const rooms = item.roomsCount > 0 ? t('flatRooms', { rooms: item.roomsCount }) : t('flat')
  const place = item.subdistrict ?? item.district
  const unit = locale === 'ru' ? 'м²' : 'm²'
  return `${rooms}, ${formatNumber(item.square, locale)} ${unit}${place ? `, ${place}` : ''}`
}

export function isNew(item: Advertisement, now: number): boolean {
  return (
    item.publishedAt !== null &&
    now - Date.parse(item.publishedAt) < newFlatDays * dayInMilliseconds
  )
}

export function getAddressString(item: Advertisement): string {
  return [item.cityName, item.district, item.address, item.houseNumber]
    .filter((part) => part && part.length > 0)
    .join(', ')
}

// The words sellers use on the sources, in Russian; English pages show the English, Russian pages
// the Russian. A word that is not here is shown as it came.
const sellerWords: Record<string, Record<Locale, string>> = {
  'Under construction': { en: 'Under construction', ru: 'Строится' },
  'Under renovation': { en: 'Under renovation', ru: 'На ремонте' },
  'Белый каркас': { en: 'White frame', ru: 'Белый каркас' },
  'Зеленый каркас': { en: 'Green frame', ru: 'Зеленый каркас' },
  Новостройка: { en: 'New building', ru: 'Новостройка' },
  'Новый ремонт': { en: 'New renovation', ru: 'Новый ремонт' },
  'Старый фонд': { en: 'Old building', ru: 'Старый фонд' },
  'Черный каркас': { en: 'Black frame', ru: 'Черный каркас' },
}

export function getSellerState(item: Advertisement, locale: Locale): string {
  return [item.condition, item.buildingStatus]
    .filter((part): part is string => Boolean(part))
    .map((part) => sellerWords[part]?.[locale] ?? part)
    .join(' · ')
}

// The renovation grade (0-6) as a level; the page colours each level.
export type GradeLevel = 'good' | 'high' | 'low' | 'mid'

export function getGradeLevel(rating: number): GradeLevel {
  if (rating >= 5) {
    return 'high'
  }
  if (rating >= 4) {
    return 'good'
  }
  if (rating >= 3) {
    return 'mid'
  }
  return 'low'
}

// The grade drawn as a bar: its share of the scale.
export const maxRenovationRating = 6

export function getCardKey(item: Advertisement): string {
  return `${item.sourceType} ${item.sourceId}`
}

export function getConfidenceTitle(item: Advertisement, locale: Locale): string {
  const { t } = createTranslator(advertisementMessages, locale)
  switch (item.ratingConfidence) {
    case RatingConfidence.High:
      return t('confidenceHigh')
    case RatingConfidence.Medium:
      return t('confidenceMedium')
    default:
      return t('confidenceLow')
  }
}
