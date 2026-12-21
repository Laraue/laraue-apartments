import { describe, expect, it } from 'vitest'

import { getRiskNotes, getTagBadges, getTagNote } from './advertisementTags'

describe('getTagBadges', () => {
  it('shows nothing until the description was analyzed', () => {
    expect(getTagBadges({ isTextAnalyzed: false, tags: ['rented_out'] }, 'en')).toEqual([])
  })

  it('shows nothing for an analyzed flat without tags', () => {
    expect(getTagBadges({ isTextAnalyzed: true, tags: [] }, 'en')).toEqual([])
  })

  it('puts the risky tags before the neutral ones', () => {
    const badges = getTagBadges(
      { isTextAnalyzed: true, tags: ['furniture_included', 'rented_out', 'urgent_sale'] },
      'en',
    )

    expect(badges.map((badge) => [badge.name, badge.risky])).toEqual([
      ['rented_out', true],
      ['urgent_sale', false],
      ['furniture_included', false],
    ])
  })

  it('marks the four risky tags', () => {
    const risky = getTagBadges(
      {
        isTextAnalyzed: true,
        tags: ['not_built_yet', 'installment_plan', 'extras_priced_separately', 'rented_out'],
      },
      'en',
    )

    expect(risky).toHaveLength(4)
    expect(risky.every((badge) => badge.risky)).toBe(true)
  })

  it('skips a tag the site does not know', () => {
    const badges = getTagBadges({ isTextAnalyzed: true, tags: ['new_tag', 'owner_direct'] }, 'en')

    expect(badges.map((badge) => badge.name)).toEqual(['owner_direct'])
  })

  it('says the label in the language of the page', () => {
    const [badge] = getTagBadges({ isTextAnalyzed: true, tags: ['installment_plan'] }, 'ru')

    expect(badge?.label).toBe('Рассрочка')
  })
})

describe('getRiskNotes', () => {
  it('says nothing until the description was analyzed', () => {
    expect(getRiskNotes({ isTextAnalyzed: false, tags: ['rented_out'] }, 'en')).toEqual([])
  })

  it('says nothing for neutral tags', () => {
    expect(
      getRiskNotes({ isTextAnalyzed: true, tags: ['urgent_sale', 'furniture_included'] }, 'en'),
    ).toEqual([])
  })

  it('has a sentence for each risky tag, in the order of the badges', () => {
    const notes = getRiskNotes(
      { isTextAnalyzed: true, tags: ['rented_out', 'urgent_sale', 'not_built_yet'] },
      'en',
    )

    expect(notes).toEqual([
      'Not built yet: the photos may be renderings, so the grade is marked uncertain.',
      'Rented out: the flat has tenants.',
    ])
  })

  it('has the same sentences in Russian', () => {
    expect(getRiskNotes({ isTextAnalyzed: true, tags: ['installment_plan'] }, 'ru')).toEqual([
      'Рассрочка: цену выплачивают частями.',
    ])
  })
})

describe('getTagNote', () => {
  it('says something for every tag, risky or not', () => {
    expect(getTagNote('installment_plan', 'en')).toBe(
      'Installment plan: the price is paid in parts.',
    )
    expect(getTagNote('rented_out', 'ru')).toContain('арендатор')
    expect(getTagNote('owner_direct', 'en')).toContain('no agent')
    expect(getTagNote('furniture_included', 'ru')).toContain('мебель')
  })
})
