// The transport to the apartments API (Laraue.Apps.RealEstate): JSON over HTTP. It knows no Nuxt
// composables; the base address is passed in by whoever creates the client.
export interface ApartmentsClient {
  get: <T>(path: string) => Promise<T>
  post: <T>(path: string, body: object) => Promise<T>
}

export function createApartmentsClient(baseURL: string): ApartmentsClient {
  return {
    // The cast: with server routes in the project Nuxt types $fetch by route, which a relative
    // API path to another host does not belong to.
    get: async <T>(path: string) => (await $fetch<unknown>(path, { baseURL })) as T,
    post: async <T>(path: string, body: object) =>
      (await $fetch<unknown>(path, { baseURL, body, method: 'POST' })) as T,
  }
}
