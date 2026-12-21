// The choices of the filter. `key` is the message that names the choice, `value` what is sent to
// the API.
export const orderings = [
  { key: 'sortBestValue', value: 6 },
  { key: 'sortDate', value: 0 },
  { key: 'sortSquareMeterPrice', value: 1 },
  { key: 'sortSquare', value: 2 },
  { key: 'sortPrice', value: 3 },
  { key: 'sortRenovation', value: 4 },
  { key: 'sortRooms', value: 5 },
] as const

export const roomsOptions = [
  { key: 'rooms1', value: 1 },
  { key: 'rooms2', value: 2 },
  { key: 'rooms3', value: 3 },
  { key: 'rooms4', value: 4 },
] as const

export const ratingOptions = [
  { key: 'ratingAny', value: null },
  { key: 'rating3', value: 3 },
  { key: 'rating4', value: 4 },
  { key: 'rating5', value: 5 },
] as const
