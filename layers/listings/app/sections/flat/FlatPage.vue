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
    <GradeInfo class="flat-grade-info" />
  </main>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import { districtLabel, listingPath, localizedPath } from '../../../shared/urls'
import type { Advertisement } from '../../shared/advertisement'
import { getTitle } from '../../shared/advertisementFormat'
import AdvertisementCard from '../../shared/components/AdvertisementCard/AdvertisementCard.vue'
import GradeInfo from '../../shared/components/GradeInfo/GradeInfo.vue'
import { flatMessages } from './flatSeo.i18n'

defineProps<{
  advertisement: Advertisement
}>()

const { locale, t } = useI18n(flatMessages)
</script>

<style scoped>
.flat {
  margin: 0 auto;
  max-width: 560px;
  padding: 20px 16px 24px;
}

.flat-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-bottom: 14px;
}
.flat-nav a {
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.flat-nav a:hover {
  text-decoration: underline;
}

h1 {
  font-family: 'Spectral', serif;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
  margin-bottom: 16px;
}

.flat-grade-info {
  margin-top: 16px;
}
</style>
