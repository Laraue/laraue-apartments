import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'

import type { Advertisement } from './advertisement'
import { RatingConfidence } from './advertisement'

const newFlatDays = 7
const dayInMilliseconds = 24 * 60 * 60 * 1000
// A flat that was published this many days before its last update has been for sale for long.
const oldListingDays = 30
const daysInMonth = 30
const daysInYear = 365

// The language of the numbers and dates, as the browser's `Intl` names it.
const intlLocales: Record<Locale, string> = { en: 'en-US', ka: 'ka-GE', ru: 'ru-RU' }

// The square metre, as each language writes it.
export const squareUnits: Record<Locale, string> = { en: 'm²', ka: 'მ²', ru: 'м²' }

// "3 days ago", "yesterday", "today": the words of each language come from the browser.
const relativeFormatters = {
  en: new Intl.RelativeTimeFormat(intlLocales.en, { numeric: 'auto' }),
  ka: new Intl.RelativeTimeFormat(intlLocales.ka, { numeric: 'auto' }),
  ru: new Intl.RelativeTimeFormat(intlLocales.ru, { numeric: 'auto' }),
}

const moneyFormatters = {
  en: new Intl.NumberFormat(intlLocales.en, {
    currency: 'USD',
    maximumFractionDigits: 0,
    style: 'currency',
  }),
  ka: new Intl.NumberFormat(intlLocales.ka, {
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
  ka: new Intl.NumberFormat(intlLocales.ka, { maximumFractionDigits: 1 }),
  ru: new Intl.NumberFormat(intlLocales.ru, { maximumFractionDigits: 1 }),
}

export const advertisementMessages = {
  en: {
    comparedAbove: '{percent}% above {flats} in {area}',
    comparedBelow: '{percent}% below {flats} in {area}',
    comparedSame: 'Same price as {flats} in {area}',
    confidenceHigh: 'kitchen and bathroom seen',
    confidenceLow: 'no kitchen or bathroom photos',
    confidenceMedium: 'kitchen or bathroom not seen',
    flat: 'Flat',
    flatRooms: '{rooms}-room flat',
    listedAgo: 'Listed {when}',
    priceCheckHigh:
      'The price is {percent}% above {flats} in {area}. That is too far to be real: it may be a mistake, a missing area or a price for something else. Check the listing.',
    priceCheckLow:
      'The price is {percent}% below {flats} in {area}. That is too far to be a discount: it may be a rent, a price per square metre or a mistake. Check the listing.',
    publishedOn: 'Published {date}',
    rankedFlats: 'ranked flat|ranked flats',
    similarFlats: 'similar flat|similar flats',
    updatedAgo: 'Updated {when}',
    updatedAgoAfterListed: 'updated {when}',
    updatedOn: 'Updated {date}',
    valueBadge: 'Top {percent}%',
    valueTop: 'Top {percent}% of {flats} in {area}',
  },
  ka: {
    comparedAbove: '{percent}%-ით ძვირია, ვიდრე {flats} რაიონში {area}',
    comparedBelow: '{percent}%-ით იაფია, ვიდრე {flats} რაიონში {area}',
    comparedSame: 'ფასი იგივეა, რაც {flats} რაიონში {area}',
    confidenceHigh: 'ჩანს სამზარეულო და სააბაზანო',
    confidenceLow: 'სამზარეულოსა და სააბაზანოს ფოტო არ არის',
    confidenceMedium: 'სამზარეულო ან სააბაზანო არ ჩანს',
    flat: 'ბინა',
    flatRooms: '{rooms}-ოთახიანი ბინა',
    listedAgo: 'განთავსდა {when}',
    priceCheckHigh:
      'ფასი {percent}%-ით მაღალია, ვიდრე {flats} რაიონში {area}. ეს ძალიან დიდი სხვაობაა, რომ რეალური იყოს: შესაძლოა შეცდომაა ან ფასი სხვა რამეზეა მითითებული. შეამოწმეთ განცხადება.',
    priceCheckLow:
      'ფასი {percent}%-ით დაბალია, ვიდრე {flats} რაიონში {area}. ეს ფასდაკლებისთვის ძალიან ბევრია: შესაძლოა ეს ქირაა, ფასი კვადრატულ მეტრზეა ან შეცდომაა. შეამოწმეთ განცხადება.',
    publishedOn: 'გამოქვეყნდა {date}',
    rankedFlats: 'შეფასებული ბინა|შეფასებული ბინა',
    similarFlats: 'მსგავსი ბინა|მსგავსი ბინა',
    updatedAgo: 'განახლდა {when}',
    updatedAgoAfterListed: 'განახლდა {when}',
    updatedOn: 'განახლდა {date}',
    valueBadge: 'ტოპ {percent}%',
    valueTop: 'ტოპ {percent}% — {flats} რაიონში {area}',
  },
  ru: {
    comparedAbove: 'На {percent}% дороже {flats} района {area}',
    comparedBelow: 'На {percent}% дешевле {flats} района {area}',
    comparedSame: 'Цена на уровне {flats} района {area}',
    confidenceHigh: 'видны кухня и ванная',
    confidenceLow: 'нет фото кухни и ванной',
    confidenceMedium: 'кухня или ванная не видны',
    flat: 'Студия',
    flatRooms: '{rooms}-комнатная квартира',
    listedAgo: 'Размещено {when}',
    priceCheckHigh:
      'Цена на {percent}% выше, чем у {flats} района {area}. Это слишком много, чтобы быть правдой: возможна ошибка или цена указана за другое. Проверьте объявление.',
    priceCheckLow:
      'Цена на {percent}% ниже, чем у {flats} района {area}. Это слишком много для скидки: возможно, это аренда, цена за м² или ошибка. Проверьте объявление.',
    publishedOn: 'Опубликовано {date}',
    rankedFlats: 'оценённой квартиры|оценённых квартир|оценённых квартир',
    similarFlats: 'похожей квартиры|похожих квартир|похожих квартир',
    updatedAgo: 'Обновлено {when}',
    updatedAgoAfterListed: 'обновлено {when}',
    updatedOn: 'Обновлено {date}',
    valueBadge: 'Топ {percent}%',
    valueTop: 'Топ {percent}% среди {flats} района {area}',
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

// How long ago a date was: in days up to 30, then in months, then in years. A date in the future (the
// clock of the server is a little off) is today.
export function formatAge(date: string, now: number, locale: Locale): string {
  const days = Math.max(0, Math.floor((now - Date.parse(date)) / dayInMilliseconds))
  const formatter = relativeFormatters[locale]
  if (days < daysInMonth) {
    return formatter.format(-days, 'day')
  }
  if (days < daysInYear) {
    return formatter.format(-Math.floor(days / daysInMonth), 'month')
  }
  return formatter.format(-Math.floor(days / daysInYear), 'year')
}

export interface AgeLabel {
  // "Listed 2 months ago", only for a flat that has been for sale long before its last update.
  listed: null | string
  // "Updated 3 days ago", or "updated 3 days ago" after the first part.
  updated: string
  // Both exact dates, for the tooltip.
  title: string
}

// The dates of a card in a few words. The two dates differ in meaning only when the flat was published
// long before its update: then it says how long the flat has been for sale.
export function getAgeLabel(item: Advertisement, now: number, locale: Locale): AgeLabel {
  const { t } = createTranslator(advertisementMessages, locale)
  const updatedDate = formatDate(item.updatedAt, locale)
  const updatedTitle = t('updatedOn', { date: updatedDate })

  const isOldListing =
    item.publishedAt !== null &&
    Date.parse(item.updatedAt) - Date.parse(item.publishedAt) >= oldListingDays * dayInMilliseconds
  if (item.publishedAt === null) {
    return {
      listed: null,
      title: updatedTitle,
      updated: t('updatedAgo', { when: formatAge(item.updatedAt, now, locale) }),
    }
  }

  const title = `${t('publishedOn', { date: formatDate(item.publishedAt, locale) })} · ${updatedTitle}`
  const when = formatAge(item.updatedAt, now, locale)
  return isOldListing
    ? {
        listed: t('listedAgo', { when: formatAge(item.publishedAt, now, locale) }),
        title,
        updated: t('updatedAgoAfterListed', { when }),
      }
    : { listed: null, title, updated: t('updatedAgo', { when }) }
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

// A price this far from similar flats is not a discount or a premium but most likely a mistake: a
// rent, a price per square metre, a missing digit. The low edge is the one the ranking uses
// (`ValueScoreCalculator.SuspiciousDiscount`), so a flat the ranking left out is flagged here too.
const suspiciousPriceRatio = { high: 2, low: 0.5 }

export function getPriceCheck(item: Advertisement): 'high' | 'low' | null {
  if (!item.predictedMarketPrice) {
    return null
  }
  const ratio = item.totalPrice / item.predictedMarketPrice
  if (ratio <= suspiciousPriceRatio.low) {
    return 'low'
  }
  return ratio >= suspiciousPriceRatio.high ? 'high' : null
}

// The price against similar flats as a short badge: "−38%" below, "+12%" above; `null` when there
// is nothing to compare, the price is the same, or it is too far to believe (`getPriceCheck`). The
// sentence is in `getPriceComparison`.
export function getPriceBadge(item: Advertisement): null | string {
  if (!item.predictedMarketPrice || getPriceCheck(item) !== null) {
    return null
  }
  const difference = getPriceDifference(item)
  if (difference === 0) {
    return null
  }
  return `${difference < 0 ? '−' : '+'}${Math.abs(difference)}%`
}

// Why a price that is too far from similar flats is flagged; `null` when it is not.
export function getPriceCheckNote(item: Advertisement, locale: Locale): null | string {
  const check = getPriceCheck(item)
  if (check === null) {
    return null
  }
  const { t, tp } = createTranslator(advertisementMessages, locale)
  return t(check === 'low' ? 'priceCheckLow' : 'priceCheckHigh', {
    area: item.comparedArea ?? '',
    flats: tp('similarFlats', item.comparedFlatsCount ?? 0),
    // a price of 600 against 112,000 is 99.5% below: "100% below" would read as free
    percent: Math.min(99, Math.abs(getPriceDifference(item))),
  })
}

export function getPriceComparison(item: Advertisement, locale: Locale): string {
  const { t, tp } = createTranslator(advertisementMessages, locale)
  const difference = getPriceDifference(item)
  const params = {
    area: item.comparedArea ?? '',
    flats: tp('similarFlats', item.comparedFlatsCount ?? 0),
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
  const { t, tp } = createTranslator(advertisementMessages, locale)
  return t('valueTop', {
    area: item.valueArea ?? '',
    flats: tp('rankedFlats', item.valuePoolSize ?? 0),
    percent: share,
  })
}

// The value position as a short badge: "Top 4%". The sentence is in `getValuePosition`.
export function getValueBadge(item: Advertisement, locale: Locale): null | string {
  const share = getValueShare(item)
  if (share === null) {
    return null
  }
  return createTranslator(advertisementMessages, locale).t('valueBadge', { percent: share })
}

export function getTitle(item: Advertisement, locale: Locale): string {
  const { t } = createTranslator(advertisementMessages, locale)
  const rooms = item.roomsCount > 0 ? t('flatRooms', { rooms: item.roomsCount }) : t('flat')
  const place = item.subdistrict ?? item.district
  return `${rooms}, ${formatNumber(item.square, locale)} ${squareUnits[locale]}${place ? `, ${place}` : ''}`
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

// The words sellers use on the sources: tbilisi-rent.ge in English, ss.ge in Russian. Each is shown
// in the language of the page; a word that is not here is shown as it came. Capital letters do not
// matter ("White Frame", "White frame").
const sellerWords: Record<string, Record<Locale, string>> = {
  'Black frame': { en: 'Black frame', ka: 'შავი კარკასი', ru: 'Черный каркас' },
  'Green frame': { en: 'Green frame', ka: 'მწვანე კარკასი', ru: 'Зеленый каркас' },
  'New building': { en: 'New building', ka: 'ახალი აშენებული', ru: 'Новостройка' },
  'Newly renovated': { en: 'Newly renovated', ka: 'ახალი რემონტი', ru: 'Новый ремонт' },
  'Not renovated': { en: 'Not renovated', ka: 'რემონტის გარეშე', ru: 'Без ремонта' },
  'Old built': { en: 'Old building', ka: 'ძველი აშენებული', ru: 'Старый фонд' },
  'Old renovated': { en: 'Old renovation', ka: 'ძველი რემონტი', ru: 'Старый ремонт' },
  Renovated: { en: 'Renovated', ka: 'გარემონტებული', ru: 'С ремонтом' },
  'Under construction': { en: 'Under construction', ka: 'მშენებარე', ru: 'Строится' },
  'Under renovation': { en: 'Under renovation', ka: 'რემონტის პროცესში', ru: 'На ремонте' },
  'White frame': { en: 'White frame', ka: 'თეთრი კარკასი', ru: 'Белый каркас' },
  'Белый каркас': { en: 'White frame', ka: 'თეთრი კარკასი', ru: 'Белый каркас' },
  'Зеленый каркас': { en: 'Green frame', ka: 'მწვანე კარკასი', ru: 'Зеленый каркас' },
  Новостройка: { en: 'New building', ka: 'ახალი აშენებული', ru: 'Новостройка' },
  'Новый ремонт': { en: 'New renovation', ka: 'ახალი რემონტი', ru: 'Новый ремонт' },
  'Старый фонд': { en: 'Old building', ka: 'ძველი აშენებული', ru: 'Старый фонд' },
  'Черный каркас': { en: 'Black frame', ka: 'შავი კარკასი', ru: 'Черный каркас' },
}

const sellerWordsByName = new Map(
  Object.entries(sellerWords).map(([word, translations]) => [word.toLowerCase(), translations]),
)

export function getSellerState(item: Advertisement, locale: Locale): string {
  return [item.condition, item.buildingStatus]
    .filter((part): part is string => Boolean(part))
    .map((part) => sellerWordsByName.get(part.toLowerCase().trim())?.[locale] ?? part)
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
