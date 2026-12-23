import { describe, expect, it } from 'vitest'

import type { Advertisement } from './advertisement'
import { RatingConfidence } from './advertisement'
import {
  formatAge,
  formatDate,
  formatMoney,
  formatNumber,
  getAddressString,
  getAgeLabel,
  getConfidenceTitle,
  getPriceComparison,
  getPriceDifference,
  getGradeLevel,
  getPriceBadge,
  getPriceCheck,
  getPriceCheckNote,
  getPriceVerdict,
  getSellerState,
  getTitle,
  getValueBadge,
  getValuePosition,
  getValueShare,
  isNew,
} from './advertisementFormat'

function advertisement(overrides: Partial<Advertisement> = {}): Advertisement {
  return {
    address: null,
    buildingStatus: null,
    cityName: null,
    comparedArea: 'Vake',
    comparedFlatsCount: 12,
    condition: null,
    district: null,
    duplicateOfId: null,
    floorNumber: 1,
    houseNumber: null,
    id: 1,
    images: [],
    isDesign: false,
    isTextAnalyzed: false,
    link: '',
    metroStations: [],
    otherAdvertisements: [],
    otherAdvertisementsCount: 0,
    predictedMarketPrice: 100_000,
    publishedAt: null,
    ratingConfidence: RatingConfidence.High,
    renovationRating: null,
    roomsCount: 2,
    shortDescription: '',
    sourceId: '1',
    sourceName: 'ss.ge',
    sourceType: 0,
    square: 65,
    squareMeterPrice: 1500,
    subdistrict: null,
    tags: [],
    totalFloorsNumber: 9,
    totalPrice: 100_000,
    updatedAt: '',
    valueArea: null,
    valuePercentile: null,
    valuePoolSize: null,
    ...overrides,
  }
}

const confidenceTitle = (ratingConfidence: RatingConfidence) =>
  getConfidenceTitle(advertisement({ ratingConfidence }), 'en')

const compared = (count: number, locale: 'en' | 'ru') =>
  getPriceComparison(advertisement({ comparedFlatsCount: count, totalPrice: 90_000 }), locale)

describe('price comparison', () => {
  it('counts the flats it compares with, in the right form of the word', () => {
    expect(compared(1, 'en')).toBe('10% below 1 similar flat in Vake')
    expect(compared(1, 'ru')).toBe('На 10% дешевле 1 похожей квартиры района Vake')
    expect(compared(3, 'ru')).toBe('На 10% дешевле 3 похожих квартир района Vake')
    expect(compared(21, 'ru')).toBe('На 10% дешевле 21 похожей квартиры района Vake')
  })

  it('says how far the price is from similar flats', () => {
    expect(getPriceDifference(advertisement({ totalPrice: 90_000 }))).toBe(-10)
    expect(getPriceComparison(advertisement({ totalPrice: 90_000 }), 'en')).toBe(
      '10% below 12 similar flats in Vake',
    )
    expect(getPriceComparison(advertisement({ totalPrice: 120_000 }), 'en')).toBe(
      '20% above 12 similar flats in Vake',
    )
    expect(getPriceComparison(advertisement(), 'en')).toBe('Same price as 12 similar flats in Vake')
  })
})

describe('getTitle', () => {
  it('names the rooms, the area and the place', () => {
    expect(getTitle(advertisement({ district: 'Vake' }), 'en')).toBe('2-room flat, 65 m², Vake')
  })

  it('prefers the subdistrict and names a studio as a flat', () => {
    expect(
      getTitle(advertisement({ district: 'Vake', roomsCount: 0, subdistrict: 'Vera' }), 'en'),
    ).toBe('Flat, 65 m², Vera')
  })

  it('leaves the place out when there is none', () => {
    expect(getTitle(advertisement(), 'en')).toBe('2-room flat, 65 m²')
  })
})

describe('isNew', () => {
  const now = Date.parse('2026-12-18T12:00:00Z')

  it('is new within a week of publishing', () => {
    expect(isNew(advertisement({ publishedAt: '2026-12-12T12:00:01Z' }), now)).toBe(true)
  })

  it('is not new after a week or when never published', () => {
    expect(isNew(advertisement({ publishedAt: '2026-12-11T12:00:00Z' }), now)).toBe(false)
    expect(isNew(advertisement({ publishedAt: null }), now)).toBe(false)
  })
})

describe('texts', () => {
  it('joins the address parts that exist', () => {
    expect(
      getAddressString(
        advertisement({ address: 'Kostava', cityName: 'Tbilisi', district: '', houseNumber: '12' }),
      ),
    ).toBe('Tbilisi, Kostava, 12')
  })

  it('joins the seller condition and the building status', () => {
    expect(
      getSellerState(advertisement({ buildingStatus: 'Old', condition: 'Renovated' }), 'en'),
    ).toBe('Renovated · Old')
    expect(getSellerState(advertisement(), 'en')).toBe('')
  })

  it('explains how sure the rating is', () => {
    expect(confidenceTitle(RatingConfidence.High)).toBe('kitchen and bathroom seen')
    expect(confidenceTitle(RatingConfidence.Medium)).toBe('kitchen or bathroom not seen')
    expect(confidenceTitle(RatingConfidence.Low)).toBe('no kitchen or bathroom photos')
  })

  it('sorts the grade into four levels', () => {
    expect(getGradeLevel(6)).toBe('high')
    expect(getGradeLevel(5)).toBe('high')
    expect(getGradeLevel(4.9)).toBe('good')
    expect(getGradeLevel(4)).toBe('good')
    expect(getGradeLevel(3)).toBe('mid')
    expect(getGradeLevel(2.9)).toBe('low')
  })

  it('says whether the flat asks less or more than similar flats', () => {
    expect(getPriceVerdict(advertisement({ totalPrice: 90_000 }))).toBe('below')
    expect(getPriceVerdict(advertisement({ totalPrice: 120_000 }))).toBe('above')
    expect(getPriceVerdict(advertisement())).toBe('same')
    expect(getPriceVerdict(advertisement({ predictedMarketPrice: 0 }))).toBeNull()
  })

  it('flags a price too far from similar flats, and gives it no percent badge', () => {
    const cheap = advertisement({ totalPrice: 600 })
    const dear = advertisement({ totalPrice: 250_000 })

    expect(getPriceCheck(cheap)).toBe('low')
    expect(getPriceCheck(advertisement({ totalPrice: 50_000 }))).toBe('low')
    expect(getPriceCheck(advertisement({ totalPrice: 50_001 }))).toBeNull()
    expect(getPriceCheck(dear)).toBe('high')
    expect(getPriceCheck(advertisement({ totalPrice: 199_999 }))).toBeNull()
    expect(getPriceCheck(advertisement({ predictedMarketPrice: 0 }))).toBeNull()
    expect(getPriceBadge(cheap)).toBeNull()
    expect(getPriceBadge(dear)).toBeNull()
    expect(getPriceCheckNote(cheap, 'en')).toContain('99% below')
    expect(getPriceCheckNote(dear, 'ru')).toContain('выше')
    expect(getPriceCheckNote(advertisement({ totalPrice: 90_000 }), 'en')).toBeNull()
  })

  it('shows the price against similar flats as a short badge', () => {
    expect(getPriceBadge(advertisement({ totalPrice: 90_000 }))).toBe('−10%')
    expect(getPriceBadge(advertisement({ totalPrice: 120_000 }))).toBe('+20%')
    expect(getPriceBadge(advertisement())).toBeNull()
    expect(getPriceBadge(advertisement({ predictedMarketPrice: 0 }))).toBeNull()
  })
})

describe('formatDate', () => {
  it('writes the date the same way everywhere', () => {
    expect(formatDate('2026-12-02T23:30:00Z', 'en')).toBe('12/2/2026')
    expect(formatDate('2026-12-02T23:30:00Z', 'ru')).toBe('02.12.2026')
  })
})

describe('seller state', () => {
  it('shows the seller words in the language of the page', () => {
    const flat = advertisement({ buildingStatus: 'Новостройка', condition: 'Новый ремонт' })

    expect(getSellerState(flat, 'en')).toBe('New renovation · New building')
    expect(getSellerState(flat, 'ru')).toBe('Новый ремонт · Новостройка')
    expect(getSellerState(advertisement({ condition: 'Under renovation' }), 'ru')).toBe(
      'На ремонте',
    )
  })

  it('translates every word of the English source, whatever its capital letters', () => {
    const state = (condition: string, buildingStatus: string) =>
      getSellerState(advertisement({ buildingStatus, condition }), 'ru')

    expect(state('Newly renovated', 'Old built')).toBe('Новый ремонт · Старый фонд')
    expect(state('Old renovated', 'New building')).toBe('Старый ремонт · Новостройка')
    expect(state('Renovated', 'Under construction')).toBe('С ремонтом · Строится')
    expect(state('Not renovated', 'Old built')).toBe('Без ремонта · Старый фонд')
    expect(state('White Frame', 'New building')).toBe('Белый каркас · Новостройка')
    expect(state('Black Frame', 'New building')).toBe('Черный каркас · Новостройка')
    expect(state('Green frame', 'New building')).toBe('Зеленый каркас · Новостройка')
  })
})

describe('Russian texts', () => {
  it('writes the title, price comparison and rating confidence in Russian', () => {
    expect(getTitle(advertisement({ district: 'Ваке' }), 'ru')).toBe(
      '2-комнатная квартира, 65 м², Ваке',
    )
    expect(getTitle(advertisement({ roomsCount: 0 }), 'ru')).toBe('Студия, 65 м²')
    expect(getPriceComparison(advertisement({ totalPrice: 90_000 }), 'ru')).toBe(
      'На 10% дешевле 12 похожих квартир района Vake',
    )
    expect(
      getConfidenceTitle(advertisement({ ratingConfidence: RatingConfidence.Low }), 'ru'),
    ).toBe('нет фото кухни и ванной')
  })

  it('formats money and numbers by the language', () => {
    expect(formatMoney(118_000, 'en')).toBe('$118,000')
    expect(formatMoney(118_000, 'ru')).toMatch(/118\s000\s\$/)
    expect(formatNumber(64.5, 'ru')).toBe('64,5')
  })
})

const ranked = (valuePercentile: null | number) =>
  advertisement({ valueArea: 'Saburtalo', valuePercentile, valuePoolSize: 25 })

describe('value position', () => {
  it.each([
    [0.96, 4],
    [0.9, 10],
    [0.5, 50],
    [0.9999, 1],
    [1, 1],
  ])('puts a flat ahead of %s of its area in the top %s percent', (percentile, share) => {
    expect(getValueShare(ranked(percentile))).toBe(share)
  })

  it('does not mark a flat below the better half', () => {
    expect(getValueShare(ranked(0.49))).toBeNull()
    expect(getValueShare(ranked(0))).toBeNull()
    expect(getValuePosition(ranked(0.2), 'en')).toBeNull()
  })

  it('does not mark a flat that is not ranked', () => {
    expect(getValueShare(advertisement())).toBeNull()
    expect(getValueShare(advertisement({ valuePercentile: 0.9 }))).toBeNull()
    expect(getValuePosition(advertisement(), 'ru')).toBeNull()
  })

  it('shows the position as a short badge', () => {
    expect(getValueBadge(ranked(0.96), 'en')).toBe('Top 4%')
    expect(getValueBadge(ranked(0.96), 'ru')).toBe('Топ 4%')
    expect(getValueBadge(ranked(0.2), 'en')).toBeNull()
    expect(getValueBadge(advertisement(), 'en')).toBeNull()
  })

  it('says where the flat stands in both languages', () => {
    expect(getValuePosition(ranked(0.96), 'en')).toBe('Top 4% of 25 ranked flats in Saburtalo')
    expect(getValuePosition(ranked(0.96), 'ru')).toBe(
      'Топ 4% среди 25 оценённых квартир района Saburtalo',
    )
  })
})

describe('formatAge', () => {
  const now = Date.parse('2026-12-21T12:00:00Z')
  const daysAgo = (days: number) => new Date(now - days * 24 * 60 * 60 * 1000).toISOString()

  it('says today, yesterday and the number of days', () => {
    expect(formatAge(daysAgo(0.2), now, 'en')).toBe('today')
    expect(formatAge(daysAgo(1), now, 'en')).toBe('yesterday')
    expect(formatAge(daysAgo(3), now, 'en')).toBe('3 days ago')
    expect(formatAge(daysAgo(29), now, 'en')).toBe('29 days ago')
  })

  it('counts months from 30 days and years from 365', () => {
    expect(formatAge(daysAgo(30), now, 'en')).toBe('last month')
    expect(formatAge(daysAgo(65), now, 'en')).toBe('2 months ago')
    expect(formatAge(daysAgo(364), now, 'en')).toBe('12 months ago')
    expect(formatAge(daysAgo(365), now, 'en')).toBe('last year')
    expect(formatAge(daysAgo(800), now, 'en')).toBe('2 years ago')
  })

  it('writes Russian with the right forms', () => {
    expect(formatAge(daysAgo(0.2), now, 'ru')).toBe('сегодня')
    expect(formatAge(daysAgo(1), now, 'ru')).toBe('вчера')
    expect(formatAge(daysAgo(3), now, 'ru')).toBe('3 дня назад')
    expect(formatAge(daysAgo(5), now, 'ru')).toBe('5 дней назад')
    expect(formatAge(daysAgo(65), now, 'ru')).toBe('2 месяца назад')
  })

  it('calls a date in the future today', () => {
    expect(formatAge(daysAgo(-2), now, 'en')).toBe('today')
  })
})

describe('getAgeLabel', () => {
  const now = Date.parse('2026-12-21T12:00:00Z')

  it('says only when the flat was updated, when it was published the same day', () => {
    const label = getAgeLabel(
      advertisement({ publishedAt: '2026-12-18T09:00:00Z', updatedAt: '2026-12-18T10:00:00Z' }),
      now,
      'en',
    )

    expect(label).toEqual({
      listed: null,
      title: 'Published 12/18/2026 · Updated 12/18/2026',
      updated: 'Updated 3 days ago',
    })
  })

  it('does not call a listing old when the update came 29 days after the publication', () => {
    const label = getAgeLabel(
      advertisement({ publishedAt: '2026-11-19T12:00:00Z', updatedAt: '2026-12-18T12:00:00Z' }),
      now,
      'en',
    )

    expect(label.listed).toBeNull()
  })

  it('says how long the flat has been for sale when the update came 30 days after the publication', () => {
    const label = getAgeLabel(
      advertisement({ publishedAt: '2026-10-19T12:00:00Z', updatedAt: '2026-12-18T12:00:00Z' }),
      now,
      'en',
    )

    expect(label).toEqual({
      listed: 'Listed 2 months ago',
      title: 'Published 10/19/2026 · Updated 12/18/2026',
      updated: 'updated 3 days ago',
    })
  })

  it('says the same in Russian', () => {
    const label = getAgeLabel(
      advertisement({ publishedAt: '2026-10-19T12:00:00Z', updatedAt: '2026-12-18T12:00:00Z' }),
      now,
      'ru',
    )

    expect(label).toEqual({
      listed: 'Размещено 2 месяца назад',
      title: 'Опубликовано 19.10.2026 · Обновлено 18.12.2026',
      updated: 'обновлено 3 дня назад',
    })
  })

  it('has only the update when the publication date is not known', () => {
    const label = getAgeLabel(
      advertisement({ publishedAt: null, updatedAt: '2026-12-20T12:00:00Z' }),
      now,
      'en',
    )

    expect(label).toEqual({
      listed: null,
      title: 'Updated 12/20/2026',
      updated: 'Updated yesterday',
    })
  })
})
