<template>
  <ListingPage
    :deps="deps"
    :query="route.query" />
</template>

<script setup lang="ts">
import { useRoute, useRuntimeConfig, useSeoMeta } from 'nuxt/app'

import { createApartmentsClient } from '#infrastructure/api/apartmentsClient'
import { siteSummary, siteTitle } from '#layers/core/app/constants/site'

import { createListingDeps } from '../sections/listing/ListingPage.deps.impl'
import ListingPage from '../sections/listing/ListingPage.vue'

const route = useRoute()
const config = useRuntimeConfig()
const deps = createListingDeps(createApartmentsClient(config.public.apartmentsBaseAddress))

useSeoMeta({
  description: siteSummary,
  title: siteTitle,
})
</script>
