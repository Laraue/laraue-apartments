import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'

import type { Advertisement } from './advertisement'

// What the description of a flat says, found by a model (the API sends the names in snake case).
// A risky tag is something a buyer should know before the first call; the other tags are neutral.
// Risky ones come first. A name the site does not know yet is skipped, not shown raw.
const riskyNames = [
  'not_built_yet',
  'installment_plan',
  'extras_priced_separately',
  'rented_out',
] as const
const neutralNames = ['urgent_sale', 'owner_direct', 'furniture_included'] as const

export type DescriptionTag = (typeof neutralNames)[number] | (typeof riskyNames)[number]

// The tags a visitor can ask for. The risky ones are not here: "No risk flags" leaves all of them out.
export const filterableTags = ['furniture_included', 'owner_direct', 'urgent_sale'] as const

const orderedNames: readonly DescriptionTag[] = [...riskyNames, ...neutralNames]
const riskySet = new Set<DescriptionTag>(riskyNames)

export const tagMessages = {
  en: {
    extras_priced_separately: 'Extras priced separately',
    furniture_included: 'Furnished',
    installment_plan: 'Installment plan',
    not_built_yet: 'Not built yet',
    owner_direct: 'From the owner',
    rented_out: 'Rented out',
    urgent_sale: 'Urgent sale',
  },
  ka: {
    extras_priced_separately: 'დამატებითი ხარჯები ცალკე',
    furniture_included: 'ავეჯით',
    installment_plan: 'განვადება',
    not_built_yet: 'აშენების პროცესშია',
    owner_direct: 'მესაკუთრისგან',
    rented_out: 'დაქირავებულია',
    urgent_sale: 'სასწრაფოდ იყიდება',
  },
  ru: {
    extras_priced_separately: 'Доплаты отдельно',
    furniture_included: 'С мебелью',
    installment_plan: 'Рассрочка',
    not_built_yet: 'Недострой',
    owner_direct: 'От собственника',
    rented_out: 'С арендаторами',
    urgent_sale: 'Срочная продажа',
  },
}

// What a risky tag means for a buyer, in a sentence; shown as a note on the card, where the badge
// alone says too little.
const riskNoteMessages = {
  en: {
    extras_priced_separately:
      'Extras priced separately: parking or storage cost more than the listed price.',
    installment_plan: 'Installment plan: the price is paid in parts.',
    not_built_yet: 'Not built yet: the photos may be renderings, so the grade is marked uncertain.',
    rented_out: 'Rented out: the flat has tenants.',
  },
  ka: {
    extras_priced_separately:
      'დამატებითი ხარჯები ცალკე: პარკინგი ან სათავსო მითითებულ ფასზე ცალკე ფასდება.',
    installment_plan: 'განვადება: ფასი ნაწილ-ნაწილ იხდება.',
    not_built_yet:
      'აშენების პროცესშია: ფოტოები შეიძლება ვიზუალიზაცია იყოს, ამიტომ შეფასება არაზუსტია.',
    rented_out: 'დაქირავებულია: ბინაში მდგმურები ცხოვრობენ.',
  },
  ru: {
    extras_priced_separately: 'Доплаты отдельно: парковка или кладовая стоят сверх указанной цены.',
    installment_plan: 'Рассрочка: цену выплачивают частями.',
    not_built_yet:
      'Недострой: фото могут быть визуализациями, поэтому оценка помечена как неточная.',
    rented_out: 'С арендаторами: в квартире живут арендаторы.',
  },
} satisfies Record<Locale, Record<(typeof riskyNames)[number], string>>

// What a neutral tag says, in a sentence, for the hint of its badge.
const neutralNoteMessages = {
  en: {
    furniture_included: 'Furnished: the description says the furniture stays with the flat.',
    owner_direct: 'From the owner: the description says there is no agent.',
    urgent_sale: 'Urgent sale: the owner is in a hurry, so the price may be open to discussion.',
  },
  ka: {
    furniture_included: 'ავეჯით: აღწერაში წერია, რომ ავეჯი ბინაში რჩება.',
    owner_direct: 'მესაკუთრისგან: აღწერაში წერია, რომ შუამავლის გარეშეა.',
    urgent_sale: 'სასწრაფოდ იყიდება: მეპატრონეს ეჩქარება, ამიტომ ფასზე შეიძლება შეთანხმება.',
  },
  ru: {
    furniture_included: 'С мебелью: в описании сказано, что мебель остаётся в квартире.',
    owner_direct: 'От собственника: в описании сказано, что без посредников.',
    urgent_sale: 'Срочная продажа: хозяин спешит, поэтому о цене можно договориться.',
  },
} satisfies Record<Locale, Record<(typeof neutralNames)[number], string>>

export interface TagBadge {
  label: string
  name: DescriptionTag
  risky: boolean
}

// The text of one tag, as on the badge of a card.
export function getTagLabel(name: DescriptionTag, locale: Locale): string {
  return createTranslator(tagMessages, locale).t(name)
}

// What a tag says, in a sentence: for a risky tag what it means for a buyer, for a neutral one what
// the description claims. The hint of the badge shows it.
export function getTagNote(name: DescriptionTag, locale: Locale): string {
  return riskySet.has(name)
    ? riskNoteMessages[locale][name as (typeof riskyNames)[number]]
    : neutralNoteMessages[locale][name as (typeof neutralNames)[number]]
}

// One sentence for each risky tag of a flat whose description was analyzed, in the order of the
// badges; none for a flat without risky tags.
export function getRiskNotes(
  advertisement: Pick<Advertisement, 'isTextAnalyzed' | 'tags'>,
  locale: Locale,
): string[] {
  if (!advertisement.isTextAnalyzed) {
    return []
  }
  return riskyNames
    .filter((name) => advertisement.tags.includes(name))
    .map((name) => riskNoteMessages[locale][name])
}

// The badges of a flat, risky first. None until the description was analyzed: a flat without badges
// then means "not checked", and the card does not say "no risks".
export function getTagBadges(
  advertisement: Pick<Advertisement, 'isTextAnalyzed' | 'tags'>,
  locale: Locale,
): TagBadge[] {
  if (!advertisement.isTextAnalyzed) {
    return []
  }

  const { t } = createTranslator(tagMessages, locale)
  return orderedNames
    .filter((name) => advertisement.tags.includes(name))
    .map((name) => ({ label: t(name), name, risky: riskySet.has(name) }))
}
