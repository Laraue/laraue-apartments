<template>
  <ListingPage
    :key="route.fullPath"
    :deps="deps"
    :district="data!.district"
    :filter="data!.filter"
    :initial="data!.initial"
    :rooms="data!.rooms" />
</template>

<script setup lang="ts">
import { createError, useAsyncData, useRoute } from 'nuxt/app'

import { useLocale } from '#layers/core/app/i18n/useI18n'
import { usePageSeo } from '#layers/core/app/seo/usePageSeo'

import { createListingDeps } from '../sections/listing/ListingPage.deps.impl'
import ListingPage from '../sections/listing/ListingPage.vue'
import { buildListingSeo } from '../sections/listing/listingSeo'
import { loadListingPageData } from '../sections/listing/loadListingPageData'
import { useApartmentsClient } from '../shared/composables/useApartmentsClient'

// /, /{district} and /{district}/{n}-room; any other address with no page of its own ends here too
const route = useRoute()
const deps = createListingDeps(useApartmentsClient())
const segments = [route.params.path ?? []].flat().filter(Boolean)

const { data } = await useAsyncData(`listing:${route.fullPath}`, () =>
  loadListingPageData(deps, segments, route.query),
)

if (!data.value) {
  throw createError({ fatal: true, statusCode: 404, statusMessage: 'Page not found' })
}

usePageSeo(buildListingSeo(data.value, route.query, useLocale().value))
</script>
