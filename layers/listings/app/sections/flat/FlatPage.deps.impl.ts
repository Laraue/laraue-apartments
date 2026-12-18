import { createApartmentsApi } from '#infrastructure/api/apartments'
import type { ApartmentsClient } from '#infrastructure/api/apartmentsClient'

import { toAdvertisement } from '../../shared/advertisement'
import type { FlatDeps } from './FlatPage.deps'

export function createFlatDeps(client: ApartmentsClient): FlatDeps {
  const api = createApartmentsApi(client)

  return {
    loadAdvertisement: async (id) => {
      const dto = await api.getAdvertisement(id)
      return dto ? toAdvertisement(dto) : null
    },
  }
}
