import { useHead, useRuntimeConfig, useSeoMeta } from 'nuxt/app'

import { useLocale } from '../i18n/useI18n'
import { serializeJsonLd } from './jsonLd'
import type { PageSeo } from './pageHead'
import { buildPageHead } from './pageHead'

export function usePageSeo(seo: PageSeo) {
  const head = buildPageHead(useRuntimeConfig().public.siteUrl, seo, useLocale().value)

  useHead({
    htmlAttrs: { lang: head.htmlLang },
    link: [
      { href: head.canonical, rel: 'canonical' },
      ...head.alternates.map((alternate) => ({ ...alternate, rel: 'alternate' })),
    ],
    script: head.jsonLd.map((node) => ({
      innerHTML: serializeJsonLd(node),
      type: 'application/ld+json',
    })),
  })
  useSeoMeta(head.meta)
}
