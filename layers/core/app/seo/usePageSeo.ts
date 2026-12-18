import { useHead, useRuntimeConfig, useSeoMeta } from 'nuxt/app'

import { serializeJsonLd } from './jsonLd'
import type { PageSeo } from './pageHead'
import { buildPageHead } from './pageHead'

export function usePageSeo(seo: PageSeo) {
  const head = buildPageHead(useRuntimeConfig().public.siteUrl, seo)

  useHead({
    link: [{ href: head.canonical, rel: 'canonical' }],
    script: head.jsonLd.map((node) => ({
      innerHTML: serializeJsonLd(node),
      type: 'application/ld+json',
    })),
  })
  useSeoMeta(head.meta)
}
