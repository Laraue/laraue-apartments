import { describe, expect, it } from 'vitest'

import { createApartmentsApi } from './apartments'
import type { AdvertisementDto } from './apartments'
import type { ApartmentsClient, ApartmentsResponse } from './apartmentsClient'

function createApi(response: ApartmentsResponse<unknown>) {
  const client: ApartmentsClient = {
    get: () => Promise.reject(new Error('not used')),
    getWithStatus: <T>() => Promise.resolve(response as ApartmentsResponse<T>),
    post: () => Promise.reject(new Error('not used')),
  }
  return createApartmentsApi(client)
}

describe('getAdvertisement', () => {
  it('returns the flat the API shows', async () => {
    const dto = { id: 5 } as AdvertisementDto

    expect(await createApi({ data: dto, status: 200 }).getAdvertisement(5)).toEqual({
      advertisement: dto,
      status: 'found',
    })
  })

  it('tells a removed flat (410) from one that is not there (204, 404)', async () => {
    expect(await createApi({ data: undefined, status: 410 }).getAdvertisement(5)).toEqual({
      status: 'gone',
    })
    expect(await createApi({ data: undefined, status: 204 }).getAdvertisement(5)).toEqual({
      status: 'missing',
    })
    expect(await createApi({ data: undefined, status: 404 }).getAdvertisement(5)).toEqual({
      status: 'missing',
    })
  })

  it('does not take a failure of the API for a missing flat', async () => {
    await expect(createApi({ data: undefined, status: 500 }).getAdvertisement(5)).rejects.toThrow(
      '500',
    )
  })
})
