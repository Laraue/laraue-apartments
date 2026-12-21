import createFetchClient from 'openapi-fetch'

import type { paths } from './apartments.generated'

// The transport to the apartments API (Laraue.Apps.RealEstate): a client for the paths of its
// OpenAPI document (`pnpm api:apartments` writes `apartments.generated.ts`). It knows no Nuxt
// composables; the base address is passed in by whoever creates the client.
export function createApartmentsClient(baseUrl: string, fetch = globalThis.fetch) {
  const base = baseUrl.replace(/\/+$/, '')
  const client = createFetchClient<paths>({ baseUrl: base, fetch })

  // The paths of the document start with `/api`, and the base address already ends with the
  // API prefix of its host (`.../api` or `.../api/real-estate`): the prefix is said once.
  client.use({
    onRequest: ({ request }) =>
      new Request(request.url.replace(`${base}/api/`, `${base}/`), request),
  })

  return client
}

export type ApartmentsClient = ReturnType<typeof createApartmentsClient>
