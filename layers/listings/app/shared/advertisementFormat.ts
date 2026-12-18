import type { Advertisement } from './advertisement'
import { RatingConfidence } from './advertisement'

const newFlatDays = 7
const dayInMilliseconds = 24 * 60 * 60 * 1000

const moneyFormatter = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  maximumFractionDigits: 0,
  style: 'currency',
})

export function formatMoney(value: number): string {
  return moneyFormatter.format(value)
}

// One format and one time zone, so the server and the browser write the same text.
export function formatDate(date: string): string {
  return new Date(Date.parse(date)).toLocaleDateString('en-US', { timeZone: 'UTC' })
}

// How far the price is from the one similar flats ask, in percent.
export function getPriceDifference(item: Advertisement): number {
  return Math.round((item.totalPrice / item.predictedMarketPrice - 1) * 100)
}

export function getPriceComparison(item: Advertisement): string {
  const difference = getPriceDifference(item)
  const verdict =
    difference === 0
      ? 'Same price as'
      : `${Math.abs(difference)}% ${difference < 0 ? 'below' : 'above'}`
  return `${verdict} similar flats in ${item.comparedArea} (${item.comparedFlatsCount})`
}

export function getTitle(item: Advertisement): string {
  const rooms = item.roomsCount > 0 ? `${item.roomsCount}-room flat` : 'Flat'
  const place = item.subdistrict ?? item.district
  return `${rooms}, ${item.square} m²${place ? `, ${place}` : ''}`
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

export function getSellerState(item: Advertisement): string {
  return [item.condition, item.buildingStatus].filter((part) => part).join(' · ')
}

export function getRenovationColor(rating: number): string {
  if (rating >= 5) {
    return '#5a9e6f'
  }
  if (rating >= 4) {
    return '#c9c040'
  }
  if (rating >= 3) {
    return '#c9a040'
  }
  return '#c05a5a'
}

export function getCardKey(item: Advertisement): string {
  return `${item.sourceType} ${item.sourceId}`
}

export function getConfidenceTitle(item: Advertisement): string {
  switch (item.ratingConfidence) {
    case RatingConfidence.High:
      return 'kitchen and bathroom seen'
    case RatingConfidence.Medium:
      return 'kitchen or bathroom not seen'
    default:
      return 'no kitchen or bathroom photos'
  }
}
