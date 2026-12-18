<template>
  <main class="error">
    <h1>{{ notFound ? 'Page not found' : 'Something went wrong' }}</h1>
    <p>
      {{
        notFound
          ? 'There is no such page, or the flat is not for sale any more.'
          : 'Try again in a minute.'
      }}
    </p>
    <NuxtLink
      to="/tbilisi"
      @click="clearError()">
      All Tbilisi flats
    </NuxtLink>
  </main>
</template>

<script setup lang="ts">
import { clearError, useSeoMeta } from 'nuxt/app'

import { NuxtLink } from '#components'

const props = defineProps<{
  error: { statusCode: number; statusMessage?: string }
}>()

const notFound = props.error.statusCode === 404

useSeoMeta({
  robots: 'noindex',
  title: notFound ? 'Page not found' : 'Something went wrong',
})
</script>

<style scoped>
.error {
  color: var(--text-dim);
  padding: 80px 20px;
  text-align: center;
}
.error h1 {
  color: var(--text);
  font-family: 'Spectral', serif;
  font-size: 24px;
  font-weight: 500;
  margin-bottom: 12px;
}
.error p {
  font-size: 14px;
  margin-bottom: 20px;
}
.error a {
  color: var(--accent);
  font-size: 13px;
}
</style>
