import { describe, expect, it } from 'vitest'

import { getDescriptionLanguage, getTranslationUrl } from './description'

const georgian = 'იყიდება 3-ოთახიანი ბინა დიდ დიღომში'
const russian = 'Продаётся 3-комнатная квартира в Диди Дигоми'
const english = 'A three room flat for sale in Didi Digomi'

describe('getDescriptionLanguage', () => {
  it('names the language of the letters', () => {
    expect(getDescriptionLanguage(georgian)).toEqual({ code: 'ka', mixed: false })
    expect(getDescriptionLanguage(russian)).toEqual({ code: 'ru', mixed: false })
    expect(getDescriptionLanguage(english)).toEqual({ code: 'en', mixed: false })
  })

  it('does not count digits, emoji and punctuation', () => {
    expect(getDescriptionLanguage('🏡 3-ოთახიანი ბინა! 📍 №23, 61 m2').code).toBe('ka')
    expect(getDescriptionLanguage('🏡 61 📍 №23 !!!')).toEqual({ code: null, mixed: false })
  })

  it('has no language for an empty text', () => {
    expect(getDescriptionLanguage('')).toEqual({ code: null, mixed: false })
  })

  it('takes the language with most letters when a text has two, and says it is mixed', () => {
    const text = `${georgian}. ${georgian}. ${russian}`
    expect(getDescriptionLanguage(text)).toEqual({ code: 'ka', mixed: true })
  })

  it('does not call a text mixed for a few Latin words in it, as an area in m2 or a name of a site', () => {
    expect(getDescriptionLanguage(`${georgian} ${georgian} ${georgian} WiFi`)).toEqual({
      code: 'ka',
      mixed: false,
    })
  })
})

describe('getTranslationUrl', () => {
  const page = 'https://apartments.laraue.com/flat/4283-3-room-apartment-vake-saburtalo-61m2'

  it('opens the Google translation of the page into the language of the site', () => {
    const url = getTranslationUrl(georgian, page, 'en')

    expect(url).toBe(
      'https://translate.google.com/translate?sl=ka&tl=en&u=' + encodeURIComponent(page),
    )
  })

  it('translates a Russian text for the English page and an English one for the Russian page', () => {
    expect(getTranslationUrl(russian, page, 'en')).toContain('sl=ru&tl=en')
    expect(getTranslationUrl(english, page, 'ru')).toContain('sl=en&tl=ru')
  })

  it('leaves the source language to Google when the text is mixed', () => {
    expect(getTranslationUrl(`${georgian}. ${georgian}. ${russian}`, page, 'en')).toContain(
      'sl=auto&tl=en',
    )
  })

  it('has no link when the text is in the language of the page', () => {
    expect(getTranslationUrl(english, page, 'en')).toBeNull()
    expect(getTranslationUrl(russian, page, 'ru')).toBeNull()
  })

  it('has no link when the text has no letters', () => {
    expect(getTranslationUrl('🏡 61 📍', page, 'en')).toBeNull()
  })
})
