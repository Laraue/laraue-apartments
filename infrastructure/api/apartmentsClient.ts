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
  // The body is read to the end and sent as bytes: a Request built from another Request keeps
  // the body as a stream, and a browser sends a stream only over HTTP/2.
  client.use({
    onRequest: async ({ request }) => {
      const url = request.url.replace(`${base}/api/`, `${base}/`)
      const body = request.body === null ? undefined : await request.arrayBuffer()
      return new Request(url, {
        body,
        headers: request.headers,
        method: request.method,
        signal: request.signal,
      })
    },
  })

  return client
}

export type ApartmentsClient = ReturnType<typeof createApartmentsClient>
