import { useRuntimeConfig } from 'nuxt/app'

import { createApartmentsClient } from '#infrastructure/api/apartmentsClient'

// In the browser the client calls the public address. The server renders the pages from inside the
// network, where the API has an address of its own when one is configured.
export function useApartmentsClient() {
  const config = useRuntimeConfig()
  const baseAddress =
    import.meta.server && config.apartmentsServerBaseAddress
      ? config.apartmentsServerBaseAddress
      : config.public.apartmentsBaseAddress

  return createApartmentsClient(baseAddress)
}
