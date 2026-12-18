import { useHead, useRuntimeConfig, useSeoMeta } from 'nuxt/app'

import type { PageSeo } from './pageHead'
import { buildPageHead } from './pageHead'

export function usePageSeo(seo: PageSeo) {
  const head = buildPageHead(useRuntimeConfig().public.siteUrl, seo)

  useHead({ link: [{ href: head.canonical, rel: 'canonical' }] })
  useSeoMeta(head.meta)
}
