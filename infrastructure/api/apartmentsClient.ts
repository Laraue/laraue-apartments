// The transport to the apartments API (Laraue.Apps.RealEstate): JSON over HTTP. It knows no Nuxt
// composables; the base address is passed in by whoever creates the client.
// The answer with its status, for the places where a status is data (410 for a removed flat).
export interface ApartmentsResponse<T> {
  data: T | undefined
  status: number
}

export interface ApartmentsClient {
  get: <T>(path: string) => Promise<T>
  getWithStatus: <T>(path: string) => Promise<ApartmentsResponse<T>>
  post: <T>(path: string, body: object) => Promise<T>
}

export function createApartmentsClient(baseURL: string): ApartmentsClient {
  return {
    // The cast: with server routes in the project Nuxt types $fetch by route, which a relative
    // API path to another host does not belong to.
    get: async <T>(path: string) => (await $fetch<unknown>(path, { baseURL })) as T,
    getWithStatus: async <T>(path: string) => {
      const response = await $fetch.raw<unknown>(path, { baseURL, ignoreResponseError: true })
      // oxlint-disable-next-line no-underscore-dangle -- the body is ofetch's `_data`
      return { data: (response._data as T | undefined) ?? undefined, status: response.status }
    },
    post: async <T>(path: string, body: object) =>
      (await $fetch<unknown>(path, { baseURL, body, method: 'POST' })) as T,
  }
}
