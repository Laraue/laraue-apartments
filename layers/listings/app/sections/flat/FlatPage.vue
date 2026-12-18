<template>
  <main class="flat">
    <nav class="flat-nav">
      <NuxtLink :to="localizedPath(listingPath(), locale)">{{ t('allCity') }}</NuxtLink>
      <NuxtLink
        v-if="advertisement.district"
        :to="localizedPath(listingPath(advertisement.district), locale)">
        {{ t('flatsInDistrict', { district: districtLabel(advertisement.district, locale) }) }}
      </NuxtLink>
    </nav>
    <h1>{{ getTitle(advertisement, locale) }}</h1>
    <AdvertisementCard
      :advertisement="advertisement"
      :link-to-flat="false" />
  </main>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import { districtLabel, listingPath, localizedPath } from '../../../shared/urls'
import type { Advertisement } from '../../shared/advertisement'
import { getTitle } from '../../shared/advertisementFormat'
import AdvertisementCard from '../../shared/components/AdvertisementCard/AdvertisementCard.vue'
import { flatMessages } from './flatSeo.i18n'

defineProps<{
  advertisement: Advertisement
}>()

const { locale, t } = useI18n(flatMessages)
</script>

<style scoped>
.flat {
  margin: 0 auto;
  max-width: 520px;
  padding: 16px 12px 60px;
}

.flat-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 12px;
}
.flat-nav a {
  color: var(--text-dim);
  font-size: 12px;
  text-decoration: none;
}
.flat-nav a:hover {
  color: var(--accent);
}

h1 {
  color: var(--accent);
  font-family: 'Spectral', serif;
  font-size: 20px;
  font-style: italic;
  font-weight: 300;
  margin-bottom: 12px;
}
</style>
