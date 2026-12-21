import type { components } from './apartments.generated'
import type { ApartmentsClient } from './apartmentsClient'

// The shapes of the apartments API come from its OpenAPI document (`pnpm api:apartments`).
// Do not edit `apartments.generated.ts` by hand: change the backend and generate it again.

export type AdvertisementDto = components['schemas']['AdvertisementDto']
export type AdvertisementFilterDto = components['schemas']['Filter']
export type AdvertisementStatsDto = components['schemas']['AdvertisementStatsDto']
export type AreaDto = components['schemas']['AreaDto']
export type ListAdvertisementsRequestDto = components['schemas']['GetAdvertisementsRequest']
export type MetroStationOptionDto = components['schemas']['MetroStationData']
// One flat in the list of pages for the sitemap.
export type SitemapFlatDto = components['schemas']['AdvertisementSitemapItemDto']

// What the API says about one flat: shown, removed (410) or not there (204, 404).
export type AdvertisementLookupDto =
  | { advertisement: AdvertisementDto; status: 'found' }
  | { status: 'gone' }
  | { status: 'missing' }

interface Answer<T> {
  data?: T
  response: Response
}

// The data of an answer that has some; any other answer is a failure of the API.
function readData<T>(path: string, answer: Answer<T>): T {
  if (!answer.response.ok || answer.data === undefined) {
    throw new Error(`The apartments API answered ${answer.response.status} for ${path}`)
  }
  return answer.data
}

export function createApartmentsApi(client: ApartmentsClient) {
  return {
    // 200 with the flat; 410 for a flat that was removed; 204 (no body) or 404 for an id it does
    // not show. Any other status is a failure.
    getAdvertisement: async (id: number): Promise<AdvertisementLookupDto> => {
      const { data, response } = await client.GET('/api/advertisements/{id}', {
        params: { path: { id } },
      })
      if (response.status === 410) {
        return { status: 'gone' }
      }
      if (response.status >= 200 && response.status < 300 && data) {
        return { advertisement: data, status: 'found' }
      }
      if (response.status === 204 || response.status === 404 || response.status === 200) {
        return { status: 'missing' }
      }
      throw new Error(`The apartments API answered ${response.status} for flat ${id}`)
    },
    // How much the site has analyzed, for the numbers under the list.
    getStats: async () =>
      readData('advertisements/stats', await client.GET('/api/advertisements/stats')),
    listAdvertisements: async (request: ListAdvertisementsRequestDto) => {
      const answer = await client.POST('/api/advertisements/list', { body: request })
      return readData('advertisements/list', answer).data ?? []
    },
    listAreas: async () =>
      readData('advertisements/areas', await client.GET('/api/advertisements/areas')),
    listMetroStations: async () =>
      readData('metro-stations', await client.GET('/api/metro-stations')),
    listSitemapFlats: async () =>
      readData('advertisements/sitemap', await client.GET('/api/advertisements/sitemap')),
  }
}
