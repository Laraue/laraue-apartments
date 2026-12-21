import { describe, expect, it } from 'vitest'

import { createApartmentsClient } from '#infrastructure/api/apartmentsClient'

import { createFlatDeps } from './FlatPage.deps.impl'

// A real client over a fetch that answers with the given status and body.
function createClient(status: number, data?: unknown) {
  const answer = () =>
    Promise.resolve(
      new Response(data === undefined ? null : JSON.stringify(data), {
        headers: { 'content-type': 'application/json' },
        status,
      }),
    )
  return createApartmentsClient('https://api.test/api', answer)
}

describe('createFlatDeps', () => {
  it('maps a removed flat and a missing one without touching them', async () => {
    expect(await createFlatDeps(createClient(410)).loadAdvertisement(1)).toEqual({ status: 'gone' })
    expect(await createFlatDeps(createClient(204)).loadAdvertisement(1)).toEqual({
      status: 'missing',
    })
  })

  it('maps a shown flat to the view model', async () => {
    const dto = {
      images: [{ url: 'https://img.test/1.jpg' }],
      metroStations: [],
      totalPrice: 100_000,
    }
    const lookup = await createFlatDeps(createClient(200, dto)).loadAdvertisement(1)

    expect(lookup.status).toBe('found')
    expect(lookup.status === 'found' ? lookup.advertisement.totalPrice : 0).toBe(100_000)
  })
})
