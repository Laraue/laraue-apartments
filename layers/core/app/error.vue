<template>
  <main class="error">
    <h1>{{ title }}</h1>
    <p>{{ message }}</p>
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

// 410: the flat was for sale and is removed; 404: there is no such page.
const texts: Record<number, { message: string; title: string }> = {
  404: { message: 'There is no such page.', title: 'Page not found' },
  410: { message: 'This flat is not for sale any more.', title: 'Flat removed' },
}
const { message, title } = texts[props.error.statusCode] ?? {
  message: 'Try again in a minute.',
  title: 'Something went wrong',
}

useSeoMeta({ robots: 'noindex', title })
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
