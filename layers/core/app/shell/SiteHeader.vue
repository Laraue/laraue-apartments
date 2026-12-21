<template>
  <header class="site-header">
    <div class="site-header-inner">
      <NuxtLink
        class="brand"
        :to="homePath">
        <img
          alt=""
          height="28"
          src="/apartments-android-chrome-transparent-192x192.png"
          width="28" />
        {{ t('brand') }}
      </NuxtLink>
      <LanguageSwitch />
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'

import LanguageSwitch from '../i18n/LanguageSwitch.vue'
import { useI18n } from '../i18n/useI18n'

const localePath = useLocalePath()
const { t } = useI18n({
  en: { brand: 'Laraue Apartments' },
  ru: { brand: 'Laraue Apartments' },
})

const homePath = computed(() => localePath('/tbilisi'))
</script>

<style scoped>
.site-header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}
.site-header-inner {
  align-items: center;
  display: flex;
  height: var(--header-height);
  justify-content: space-between;
  margin: 0 auto;
  max-width: 1240px;
  padding: 0 16px;
}
.brand {
  align-items: center;
  color: var(--text);
  display: flex;
  font-family: 'Spectral', serif;
  font-size: 20px;
  font-weight: 600;
  gap: 8px;
  text-decoration: none;
}
</style>
