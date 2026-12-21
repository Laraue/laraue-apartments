import type { Locale } from '#layers/core/app/i18n/translator'

// The languages the descriptions are written in: Georgian, Russian and English sellers.
export type DescriptionLanguage = 'en' | 'ka' | 'ru'

export interface DescriptionLanguageInfo {
  // The language most of the letters are written in; null when the text has no letters.
  code: DescriptionLanguage | null
  // More than a quarter of the letters are of other languages (a Georgian text with a Russian
  // paragraph), so the main language alone does not describe the text.
  mixed: boolean
}

const scripts: Array<{ code: DescriptionLanguage; pattern: RegExp }> = [
  { code: 'ka', pattern: /[\u10A0-\u10FF\u1C90-\u1CBF]/g },
  { code: 'ru', pattern: /[\u0400-\u04FF]/g },
  { code: 'en', pattern: /[A-Za-z]/g },
]

const mixedShare = 0.25

// The language of a text from the script of its letters. Digits, emoji and punctuation do not count.
export function getDescriptionLanguage(text: string): DescriptionLanguageInfo {
  const counts = scripts.map(({ code, pattern }) => ({
    code,
    count: (text.match(pattern) ?? []).length,
  }))
  const total = counts.reduce((sum, item) => sum + item.count, 0)
  if (total === 0) {
    return { code: null, mixed: false }
  }

  // On a tie the first of the list wins, so the answer does not depend on chance.
  const main = counts.reduce((best, item) => (item.count > best.count ? item : best))
  return { code: main.code, mixed: (total - main.count) / total >= mixedShare }
}

// The address of Google's translation of a page of the site, or null when the text is in the language
// of the page already. The page is read by Google from its address, nothing of the flat is sent.
export function getTranslationUrl(text: string, pageUrl: string, locale: Locale): null | string {
  const language = getDescriptionLanguage(text)
  if (language.code === null || language.code === locale) {
    return null
  }

  const params = new URLSearchParams({
    sl: language.mixed ? 'auto' : language.code,
    tl: locale,
    u: pageUrl,
  })
  return `https://translate.google.com/translate?${params.toString()}`
}
