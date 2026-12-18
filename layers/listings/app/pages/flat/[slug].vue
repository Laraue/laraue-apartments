<template>
  <FlatPage :advertisement="data" />
</template>

<script setup lang="ts">
import { createError, navigateTo, useAsyncData, useRoute } from 'nuxt/app'

import { usePageSeo } from '#layers/core/app/seo/usePageSeo'

import { flatSlug, parseFlatId } from '../../../shared/urls'
import { createFlatDeps } from '../../sections/flat/FlatPage.deps.impl'
import FlatPage from '../../sections/flat/FlatPage.vue'
import { buildFlatSeo } from '../../sections/flat/flatSeo'
import { useApartmentsClient } from '../../shared/composables/useApartmentsClient'

// /flat/{id}-{description}: the id decides the page, a wrong description is corrected.
const route = useRoute()
const slug = String(route.params.slug)
const id = parseFlatId(slug)

if (id === null) {
  throw createError({ fatal: true, statusCode: 404, statusMessage: 'Page not found' })
}

const deps = createFlatDeps(useApartmentsClient())
const { data: lookup } = await useAsyncData(`flat:${id}`, () => deps.loadAdvertisement(id))

if (lookup.value?.status === 'gone') {
  throw createError({ fatal: true, statusCode: 410, statusMessage: 'Gone' })
}
if (lookup.value?.status !== 'found') {
  throw createError({ fatal: true, statusCode: 404, statusMessage: 'Page not found' })
}

const data = lookup.value.advertisement
const canonicalSlug = flatSlug(data)
if (slug !== canonicalSlug) {
  await navigateTo(`/flat/${canonicalSlug}`, { redirectCode: 301 })
}

usePageSeo(buildFlatSeo(data))
</script>
