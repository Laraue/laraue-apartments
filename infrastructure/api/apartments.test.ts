import { describe, expect, it } from 'vitest'

import { createApartmentsApi } from './apartments'
import type { AdvertisementDto } from './apartments'
import { createApartmentsClient } from './apartmentsClient'

// A real client over a fetch that answers with the given status and body and keeps the requests.
function createApi(status: number, data?: unknown, baseUrl = 'https://api.test/api') {
  const urls: string[] = []
  // openapi-fetch always hands its fetch a Request
  const answer = (input: RequestInfo | URL) => {
    const request = input as Request
    urls.push(`${request.method} ${request.url}`)
    return Promise.resolve(
      new Response(data === undefined ? null : JSON.stringify(data), {
        headers: { 'content-type': 'application/json' },
        status,
      }),
    )
  }
  return { api: createApartmentsApi(createApartmentsClient(baseUrl, answer)), urls }
}

describe('getAdvertisement', () => {
  it('returns the flat the API shows', async () => {
    const dto = { id: 5 } as AdvertisementDto

    expect(await createApi(200, dto).api.getAdvertisement(5)).toEqual({
      advertisement: dto,
      status: 'found',
    })
  })

  it('tells a removed flat (410) from one that is not there (204, 404)', async () => {
    expect(await createApi(410).api.getAdvertisement(5)).toEqual({ status: 'gone' })
    expect(await createApi(204).api.getAdvertisement(5)).toEqual({ status: 'missing' })
    expect(await createApi(404).api.getAdvertisement(5)).toEqual({ status: 'missing' })
  })

  it('does not take a failure of the API for a missing flat', async () => {
    await expect(createApi(500).api.getAdvertisement(5)).rejects.toThrow('500')
  })
})

describe('the address of a request', () => {
  it('says the API prefix once when the base address ends with it', async () => {
    const { api, urls } = createApi(200, [], 'https://api.test/api')

    await api.listAreas()

    expect(urls).toEqual(['GET https://api.test/api/advertisements/areas'])
  })

  it('keeps the prefix of a proxied address', async () => {
    const { api, urls } = createApi(200, { id: 7 }, 'https://site.test/api/real-estate/')

    await api.getAdvertisement(7)

    expect(urls).toEqual(['GET https://site.test/api/real-estate/advertisements/7'])
  })
})

describe('the lists', () => {
  it('returns the flats of a page, none when the page has no data', async () => {
    const flat = { id: 1 }

    expect(await createApi(200, { data: [flat] }).api.listAdvertisements({})).toEqual([flat])
    expect(await createApi(200, {}).api.listAdvertisements({})).toEqual([])
  })

  it('fails on an answer that is not a success', async () => {
    await expect(createApi(500, { title: 'boom' }).api.listMetroStations()).rejects.toThrow('500')
  })
})
