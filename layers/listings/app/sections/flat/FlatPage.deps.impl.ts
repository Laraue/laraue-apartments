import { createApartmentsApi } from '#infrastructure/api/apartments'
import type { ApartmentsClient } from '#infrastructure/api/apartmentsClient'

import { toAdvertisement } from '../../shared/advertisement'
import type { FlatDeps } from './FlatPage.deps'

export function createFlatDeps(client: ApartmentsClient): FlatDeps {
  const api = createApartmentsApi(client)

  return {
    loadAdvertisement: async (id) => {
      const lookup = await api.getAdvertisement(id)
      return lookup.status === 'found'
        ? { advertisement: toAdvertisement(lookup.advertisement), status: 'found' }
        : lookup
    },
  }
}
