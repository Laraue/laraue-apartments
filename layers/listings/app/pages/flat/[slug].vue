<template>
  <FlatPage
    v-if="data"
    :advertisement="data" />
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
const { data } = await useAsyncData(`flat:${id}`, () => deps.loadAdvertisement(id))

if (!data.value) {
  throw createError({ fatal: true, statusCode: 404, statusMessage: 'Page not found' })
}

const canonicalSlug = flatSlug(data.value)
if (slug !== canonicalSlug) {
  await navigateTo(`/flat/${canonicalSlug}`, { redirectCode: 301 })
}

usePageSeo(buildFlatSeo(data.value))
</script>
