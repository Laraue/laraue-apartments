import type { Locale } from '#layers/core/app/i18n/translator'
import { createTranslator } from '#layers/core/app/i18n/translator'

import type { Advertisement } from './advertisement'

// What the description of a flat says, found by a model (the API sends the names in snake case). Only
// `developer_listing` comes from a rule: the seller gave no floor, condition or building status.
// A risky tag is something a buyer should know before the first call, an advantage is a good sign, and
// the rest only informs. Risky ones come first. A name the site does not know yet is skipped, not shown raw.
const riskyNames = [
  'not_a_flat',
  'area_not_all_living',
  'developer_listing',
  'not_built_yet',
  'installment_plan',
  'extras_priced_separately',
  'rented_out',
] as const
const advantageNames = ['urgent_sale', 'owner_direct', 'furniture_included'] as const
const infoNames = ['no_flat_info'] as const
const neutralNames = [...advantageNames, ...infoNames] as const

export type DescriptionTag = (typeof neutralNames)[number] | (typeof riskyNames)[number]
export type TagKind = 'advantage' | 'info' | 'risky'

// The tags a visitor can ask for. The risky ones are not here: the list hides
// those flats until the visitor asks to show them.
export const filterableTags = ['furniture_included', 'owner_direct', 'urgent_sale'] as const

const orderedNames: readonly DescriptionTag[] = [...riskyNames, ...neutralNames]
const riskySet = new Set<DescriptionTag>(riskyNames)
const infoSet = new Set<DescriptionTag>(infoNames)

export const tagMessages = {
  en: {
    area_not_all_living: 'Not all living area',
    developer_listing: 'Developer listing',
    extras_priced_separately: 'Extras priced separately',
    furniture_included: 'Furnished',
    installment_plan: 'Installment plan',
    no_flat_info: 'No flat details',
    not_a_flat: 'Not a flat',
    not_built_yet: 'Not built yet',
    owner_direct: 'From the owner',
    rented_out: 'Rented out',
    urgent_sale: 'Urgent sale',
  },
  ka: {
    area_not_all_living: 'ფართობის ნაწილი არასაცხოვრებელია',
    developer_listing: 'დეველოპერის განცხადება',
    extras_priced_separately: 'დამატებითი ხარჯები ცალკე',
    furniture_included: 'ავეჯით',
    installment_plan: 'განვადება',
    no_flat_info: 'ბინის აღწერა არ არის',
    not_a_flat: 'არ არის ბინა',
    not_built_yet: 'აშენების პროცესშია',
    owner_direct: 'მესაკუთრისგან',
    rented_out: 'დაქირავებულია',
    urgent_sale: 'სასწრაფოდ იყიდება',
  },
  ru: {
    area_not_all_living: 'Не вся площадь жилая',
    developer_listing: 'Объявление застройщика',
    extras_priced_separately: 'Доплаты отдельно',
    furniture_included: 'С мебелью',
    installment_plan: 'Рассрочка',
    no_flat_info: 'Нет описания квартиры',
    not_a_flat: 'Не квартира',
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
    area_not_all_living:
      'Not all living area: a yard, a terrace, an attic or a basement seems to be counted in the listed area.',
    developer_listing:
      'Developer listing: it seems to advertise a building project, not one finished flat. The photos may be renderings.',
    extras_priced_separately:
      'Extras priced separately: parking or storage cost more than the listed price.',
    installment_plan: 'Installment plan: the price is paid in parts.',
    not_a_flat:
      'Not a flat: by the description, it is a shop, an office, a garage, a whole house or land.',
    not_built_yet: 'Not built yet: the photos may be renderings, so the grade is marked uncertain.',
    rented_out: 'Rented out: the flat has tenants.',
  },
  ka: {
    area_not_all_living:
      'ფართობის ნაწილი არასაცხოვრებელია: მითითებულ ფართობში, როგორც ჩანს, შედის ეზო, ტერასა, სხვენი ან სარდაფი.',
    developer_listing:
      'დეველოპერის განცხადება: როგორც ჩანს, ეს სამშენებლო პროექტის რეკლამაა და არა ერთი დასრულებული ბინა. ფოტოები შეიძლება ვიზუალიზაცია იყოს.',
    extras_priced_separately:
      'დამატებითი ხარჯები ცალკე: პარკინგი ან სათავსო მითითებულ ფასზე ცალკე ფასდება.',
    installment_plan: 'განვადება: ფასი ნაწილ-ნაწილ იხდება.',
    not_a_flat:
      'არ არის ბინა: აღწერის მიხედვით, ეს არის მაღაზია, ოფისი, ავტოფარეხი, მთლიანი სახლი ან მიწა.',
    not_built_yet:
      'აშენების პროცესშია: ფოტოები შეიძლება ვიზუალიზაცია იყოს, ამიტომ შეფასება არაზუსტია.',
    rented_out: 'დაქირავებულია: ბინაში მდგმურები ცხოვრობენ.',
  },
  ru: {
    area_not_all_living:
      'Не вся площадь жилая: похоже, в указанную площадь входит двор, терраса, чердак или подвал.',
    developer_listing:
      'Объявление застройщика: похоже, это реклама проекта, а не одной готовой квартиры. Фото могут быть визуализациями.',
    extras_priced_separately: 'Доплаты отдельно: парковка или кладовая стоят сверх указанной цены.',
    installment_plan: 'Рассрочка: цену выплачивают частями.',
    not_a_flat: 'Не квартира: судя по описанию, это магазин, офис, гараж, целый дом или участок.',
    not_built_yet:
      'Недострой: фото могут быть визуализациями, поэтому оценка помечена как неточная.',
    rented_out: 'С арендаторами: в квартире живут арендаторы.',
  },
} satisfies Record<Locale, Record<(typeof riskyNames)[number], string>>

// What a neutral tag says, in a sentence, for the hint of its badge.
const neutralNoteMessages = {
  en: {
    furniture_included: 'Furnished: the description says the furniture stays with the flat.',
    no_flat_info:
      'No flat details: the description is empty or says nothing about the flat itself.',
    owner_direct: 'From the owner: the description says there is no agent.',
    urgent_sale: 'Urgent sale: the owner is in a hurry, so the price may be open to discussion.',
  },
  ka: {
    furniture_included: 'ავეჯით: აღწერაში წერია, რომ ავეჯი ბინაში რჩება.',
    no_flat_info: 'ბინის აღწერა არ არის: ტექსტი ცარიელია ან თავად ბინაზე არაფერს ამბობს.',
    owner_direct: 'მესაკუთრისგან: აღწერაში წერია, რომ შუამავლის გარეშეა.',
    urgent_sale: 'სასწრაფოდ იყიდება: მეპატრონეს ეჩქარება, ამიტომ ფასზე შეიძლება შეთანხმება.',
  },
  ru: {
    furniture_included: 'С мебелью: в описании сказано, что мебель остаётся в квартире.',
    no_flat_info: 'Нет описания квартиры: текст пустой или ничего не говорит о самой квартире.',
    owner_direct: 'От собственника: в описании сказано, что без посредников.',
    urgent_sale: 'Срочная продажа: хозяин спешит, поэтому о цене можно договориться.',
  },
} satisfies Record<Locale, Record<(typeof neutralNames)[number], string>>

export interface TagBadge {
  kind: TagKind
  label: string
  name: DescriptionTag
}

function getTagKind(name: DescriptionTag): TagKind {
  if (riskySet.has(name)) {
    return 'risky'
  }
  return infoSet.has(name) ? 'info' : 'advantage'
}

// Whether a model found the tag, so the AI mark belongs to it.
export function isFoundByModel(name: DescriptionTag): boolean {
  return name !== 'developer_listing'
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
    .map((name) => ({ kind: getTagKind(name), label: t(name), name }))
}
