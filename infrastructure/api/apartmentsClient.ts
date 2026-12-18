// The transport to the apartments API (Laraue.Apps.RealEstate): JSON over HTTP. It knows no Nuxt
// composables; the base address is passed in by whoever creates the client.
export interface ApartmentsClient {
  get: <T>(path: string) => Promise<T>
  post: <T>(path: string, body: object) => Promise<T>
}

export function createApartmentsClient(baseURL: string): ApartmentsClient {
  return {
    get: <T>(path: string) => $fetch<T>(path, { baseURL }),
    post: <T>(path: string, body: object) => $fetch<T>(path, { baseURL, body, method: 'POST' }),
  }
}
