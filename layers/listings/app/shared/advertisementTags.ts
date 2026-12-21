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
  ru: {
    extras_priced_separately: 'Доп. расходы отдельно',
    furniture_included: 'С мебелью',
    installment_plan: 'Рассрочка',
    not_built_yet: 'Ещё не достроен',
    owner_direct: 'От собственника',
    rented_out: 'Сдана в аренду',
    urgent_sale: 'Срочная продажа',
  },
}

export interface TagBadge {
  label: string
  name: DescriptionTag
  risky: boolean
}

// The badges of a flat, risky first. None until the description was analyzed: a flat without badges
// then means "not checked", and the card does not say "no risks".
// The text of one tag, as on the badge of a card.
export function getTagLabel(name: DescriptionTag, locale: Locale): string {
  return createTranslator(tagMessages, locale).t(name)
}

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
