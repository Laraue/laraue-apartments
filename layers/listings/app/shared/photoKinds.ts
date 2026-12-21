import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'

import type { AdvertisementImage, PhotoKind } from './advertisement'

export const photoKindMessages = {
  en: {
    bathroom: 'Bathroom',
    floorPlan: 'Floor plan',
    hallway: 'Hallway',
    irrelevant: 'Other',
    kitchen: 'Kitchen',
    room: 'Room',
    view: 'View',
  },
  ka: {
    bathroom: 'სააბაზანო',
    floorPlan: 'გეგმარება',
    hallway: 'შესასვლელი',
    irrelevant: 'სხვა',
    kitchen: 'სამზარეულო',
    room: 'ოთახი',
    view: 'ხედი ფანჯრიდან',
  },
  ru: {
    bathroom: 'Ванная',
    floorPlan: 'Планировка',
    hallway: 'Прихожая',
    irrelevant: 'Другое',
    kitchen: 'Кухня',
    room: 'Комната',
    view: 'Вид из окна',
  },
}

export function getPhotoKindLabel(kind: PhotoKind, locale: Locale): string {
  return createTranslator(photoKindMessages, locale).t(kind)
}

// The corner caption of a photo on the flat page: what the model sees and, for a room, its grade
// ("Kitchen · 5"). A photo the model has not recognized has no caption.
export function getPhotoCaption(image: AdvertisementImage, locale: Locale): null | string {
  if (image.kind === null) {
    return null
  }
  const label = getPhotoKindLabel(image.kind, locale)
  return image.grade === null ? label : `${label} · ${image.grade}`
}
