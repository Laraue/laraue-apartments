import type { Advertisement } from '../../shared/advertisement'

export interface FlatDeps {
  // Null when the API has no flat with this id.
  loadAdvertisement: (id: number) => Promise<Advertisement | null>
}
