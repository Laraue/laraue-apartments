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

import type { Locale } from './translator'
import { isLocale } from './translator'
import { useLocale } from './useI18n'

// Switches the current page to the other language, keeping its address otherwise.
const { $i18n } = useNuxtApp()
const locale = useLocale()
const switchLocalePath = useSwitchLocalePath()

const options = computed(() =>
  $i18n.locales.value.flatMap(({ code, name }) =>
    isLocale(code) ? [{ code, href: getPagePath(code), name: name ?? code }] : [],
  ),
)

// The server never gets the #anchor of the address, so a link that keeps it would differ from the
// one the server rendered.
function getPagePath(code: Locale): string {
  return switchLocalePath(code).split('#')[0] || '/'
}
</script>

<style scoped>
.language-switch {
  background: var(--pill-bg);
  border-radius: 999px;
  display: flex;
  padding: 3px;
}

.language {
  border-radius: 999px;
  color: var(--text-dim);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 6px 12px;
  text-decoration: none;
}

a.language:hover {
  color: var(--text);
}

.current {
  background: var(--surface);
  box-shadow: 0 1px 2px rgb(31 29 24 / 12%);
  color: var(--text);
}
</style>
