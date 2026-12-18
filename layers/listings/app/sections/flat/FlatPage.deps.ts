import type { Advertisement } from '../../shared/advertisement'

export interface FlatDeps {
  loadAdvertisement: (id: number) => Promise<FlatLookup>
}

// A removed flat answers 410 (it was for sale and is not any more), an unknown one 404.
export type FlatLookup =
  | { advertisement: Advertisement; status: 'found' }
  | { status: 'gone' }
  | { status: 'missing' }
