import type { AdvertisementImage } from './advertisement'

// The kinds of photo that count in the grade of a flat, with how much each counts: the kitchen and
// the bathroom double, a room once, the hallway half. The backend sets the grade with the same
// weights (`FlatRating`); this only shows how it was reached.
export type GradedKind = 'bathroom' | 'hallway' | 'kitchen' | 'room'

export const gradedKinds: readonly { kind: GradedKind; weight: number }[] = [
  { kind: 'kitchen', weight: 2 },
  { kind: 'bathroom', weight: 2 },
  { kind: 'room', weight: 1 },
  { kind: 'hallway', weight: 0.5 },
]

// The kinds a flat is expected to show: when the photos lack one of these, the row says so.
const expectedKinds: readonly GradedKind[] = ['kitchen', 'bathroom']

export interface BreakdownRow {
  // The mean grade of the graded photos of the kind, one decimal; null when none was graded.
  average: null | number
  kind: GradedKind
  // Graded photos of the kind.
  photos: number
  weight: number
}

export interface GradeBreakdown {
  // Photos the model recognized, graded or not.
  analyzed: number
  graded: number
  rows: BreakdownRow[]
}

// How the grade of a flat was reached, from the photos the flat page gets. `null` when the model
// recognized none of them (the list's photos carry no kind, so a card from the list gets null).
// A row is there for each kind that was seen and for the kitchen and the bathroom whatever happens,
// so a missing one shows as missing.
export function getGradeBreakdown(images: AdvertisementImage[]): GradeBreakdown | null {
  const analyzed = images.filter((image) => image.kind !== null).length
  if (analyzed === 0) {
    return null
  }

  const rows: BreakdownRow[] = []
  for (const { kind, weight } of gradedKinds) {
    const grades = images
      .filter((image) => image.kind === kind && image.grade !== null)
      .map((image) => image.grade as number)
    if (grades.length === 0 && !expectedKinds.includes(kind)) {
      continue
    }
    rows.push({
      average:
        grades.length === 0
          ? null
          : Math.round((grades.reduce((sum, grade) => sum + grade, 0) / grades.length) * 10) / 10,
      kind,
      photos: grades.length,
      weight,
    })
  }

  return { analyzed, graded: rows.reduce((sum, row) => sum + row.photos, 0), rows }
}
