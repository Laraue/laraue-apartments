<template>
  <nav
    aria-label="Language"
    class="language-switch">
    <template
      v-for="option in options"
      :key="option.code">
      <span
        v-if="option.code === locale"
        class="language current"
        :lang="option.code">
        {{ option.code.toUpperCase() }}
      </span>
      <NuxtLink
        v-else
        class="language"
        :hreflang="option.code"
        :lang="option.code"
        :title="option.name"
        :to="option.href">
        {{ option.code.toUpperCase() }}
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { useNuxtApp } from 'nuxt/app'
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useSwitchLocalePath } from '#imports'

import { isLocale } from './translator'
import { useLocale } from './useI18n'

// Switches the current page to the other language, keeping its address otherwise.
const { $i18n } = useNuxtApp()
const locale = useLocale()
const switchLocalePath = useSwitchLocalePath()

const options = computed(() =>
  $i18n.locales.value.flatMap(({ code, name }) =>
    isLocale(code) ? [{ code, href: switchLocalePath(code) || '/', name: name ?? code }] : [],
  ),
)
</script>

<style scoped>
.language-switch {
  display: flex;
  gap: 8px;
}

.language {
  color: var(--text-dim);
  font-size: 12px;
  letter-spacing: 0.05em;
  text-decoration: none;
}

.language:hover {
  color: var(--accent);
}

.current {
  color: var(--accent);
}
</style>
