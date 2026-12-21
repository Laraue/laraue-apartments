import { describe, expect, it } from 'vitest'

import type { AdvertisementImage, PhotoKind } from './advertisement'
import { getGradeBreakdown } from './gradeBreakdown'
import { getPhotoCaption } from './photoKinds'

const photo = (kind: null | PhotoKind, grade: null | number = null): AdvertisementImage => ({
  grade,
  kind,
  url: 'https://photos/1',
})

describe('getGradeBreakdown', () => {
  it('has nothing for photos the model has not recognized, as the list sends them', () => {
    expect(getGradeBreakdown([photo(null), photo(null)])).toBeNull()
    expect(getGradeBreakdown([])).toBeNull()
  })

  it('averages each kind of room and keeps the weights of the grade', () => {
    const breakdown = getGradeBreakdown([
      photo('kitchen', 5),
      photo('kitchen', 4),
      photo('bathroom', 6),
      photo('room', 3),
      photo('room', 4),
      photo('room', 4),
      photo('hallway', 2),
      photo('floorPlan'),
      photo('view'),
    ])

    expect(breakdown).toEqual({
      analyzed: 9,
      graded: 7,
      rows: [
        { average: 4.5, kind: 'kitchen', photos: 2, weight: 2 },
        { average: 6, kind: 'bathroom', photos: 1, weight: 2 },
        { average: 3.7, kind: 'room', photos: 3, weight: 1 },
        { average: 2, kind: 'hallway', photos: 1, weight: 0.5 },
      ],
    })
  })

  it('keeps a row for the kitchen and the bathroom when they are not in the photos', () => {
    const breakdown = getGradeBreakdown([photo('room', 4), photo('floorPlan')])

    expect(breakdown?.rows).toEqual([
      { average: null, kind: 'kitchen', photos: 0, weight: 2 },
      { average: null, kind: 'bathroom', photos: 0, weight: 2 },
      { average: 4, kind: 'room', photos: 1, weight: 1 },
    ])
  })

  it('does not list a room or a hallway that was not seen', () => {
    const breakdown = getGradeBreakdown([photo('kitchen', 5), photo('bathroom', 5)])

    expect(breakdown?.rows.map((row) => row.kind)).toEqual(['kitchen', 'bathroom'])
  })

  it('counts photos of a graded kind that have no grade as recognized, not graded', () => {
    const breakdown = getGradeBreakdown([photo('kitchen', null), photo('room', 4)])

    expect(breakdown?.analyzed).toBe(2)
    expect(breakdown?.graded).toBe(1)
  })
})

describe('getPhotoCaption', () => {
  it('names the kind and the grade of a room in both languages', () => {
    expect(getPhotoCaption(photo('kitchen', 5), 'en')).toBe('Kitchen · 5')
    expect(getPhotoCaption(photo('kitchen', 5), 'ru')).toBe('Кухня · 5')
  })

  it('names only the kind of a photo that has no grade', () => {
    expect(getPhotoCaption(photo('floorPlan'), 'en')).toBe('Floor plan')
  })

  it('has no caption for a photo that was not recognized', () => {
    expect(getPhotoCaption(photo(null), 'en')).toBeNull()
  })
})
