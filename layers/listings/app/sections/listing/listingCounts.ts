import type { AnalysisStats, Area } from './ListingPage.deps'

export interface ListingCounts {
  // How many flats the list hides because of a risk flag; null when it is not known.
  hidden: null | number
  // How many flats the list has in all; null when it is not known.
  total: null | number
}

// The API gives no total for a filtered list, so the counts are known only for the whole city:
// while nothing narrows the list. A flat without a district is in no area, so the statistics are
// asked first.
export function getListingCounts(options: {
  areas: Area[]
  isNarrowed: boolean
  showRisky: boolean
  stats: AnalysisStats | null
}): ListingCounts {
  const { areas, isNarrowed, showRisky, stats } = options
  if (isNarrowed) {
    return { hidden: null, total: null }
  }
  if (showRisky) {
    return { hidden: 0, total: stats?.flats ?? areas.reduce((sum, area) => sum + area.count, 0) }
  }
  return stats === null
    ? { hidden: null, total: null }
    : { hidden: stats.flatsWithRiskFlags, total: stats.flats - stats.flatsWithRiskFlags }
}
