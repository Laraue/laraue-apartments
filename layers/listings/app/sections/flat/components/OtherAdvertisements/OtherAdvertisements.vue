<template>
  <section
    :id="otherAdsAnchor"
    aria-labelledby="other-ads-title"
    class="other-ads">
    <h2 id="other-ads-title">{{ t('title') }}</h2>
    <p class="other-ads-note">
      {{ t('note') }}
      <template v-if="hasRiskFlags">{{ t('riskNote') }}</template>
    </p>
    <ul>
      <li
        v-for="item in advertisements"
        :key="item.id">
        <NuxtLink
          class="other-ads-price"
          :to="localizedPath(flatPath(item), locale)">
          {{ formatMoney(item.totalPrice, locale) }}
        </NuxtLink>
        <time
          :datetime="item.updatedAt"
          :title="formatDate(item.updatedAt, locale)">
          {{ t('updated', { age: formatAge(item.updatedAt, Date.now(), locale) }) }}
        </time>
        <a
          :href="item.link"
          rel="nofollow noopener"
          target="_blank">
          {{ t('viewOnSource', { source: item.sourceName }) }}
          <AppIcon name="external" />
        </a>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

import { flatPath, localizedPath, otherAdsAnchor } from '../../../../../shared/urls'
import type { OtherAdvertisement } from '../../../../shared/advertisement'
import { formatAge, formatDate, formatMoney } from '../../../../shared/advertisementFormat'

// The other ads of the same flat: the price often differs between them.
defineProps<{
  advertisements: OtherAdvertisement[]
  // The card above shows the risk flags of all these ads together.
  hasRiskFlags: boolean
}>()

const { locale, t } = useI18n({
  en: {
    note: 'Matched by floor, area and photos, so a mistake is possible.',
    riskNote: 'The risk flags above are collected from all the ads.',
    title: 'Other ads for this flat',
    updated: 'updated {age}',
    viewOnSource: 'View on {source}',
  },
  ka: {
    note: 'დამთხვევა ნაპოვნია სართულის, ფართობისა და ფოტოების მიხედვით, ამიტომ შეცდომა შესაძლებელია.',
    riskNote: 'ზემოთ მითითებული რისკები ყველა განცხადებიდან არის შეკრებილი.',
    title: 'სხვა განცხადებები ამ ბინაზე',
    updated: 'განახლდა {age}',
    viewOnSource: 'გახსნა: {source}',
  },
  ru: {
    note: 'Найдены по этажу, площади и фото, поэтому возможны ошибки.',
    riskNote: 'Риски выше собраны из всех объявлений.',
    title: 'Другие объявления об этой квартире',
    updated: 'обновлено {age}',
    viewOnSource: 'Открыть на {source}',
  },
})
</script>

<style scoped>
.other-ads {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin-top: 16px;
  padding: 14px 16px;
  scroll-margin-top: 16px;
}
h2 {
  font-size: 16px;
  font-weight: 600;
}
.other-ads-note {
  color: var(--text-dim);
  font-size: 12.5px;
  line-height: 1.4;
  margin-top: 4px;
}
ul {
  list-style: none;
  margin-top: 8px;
}
li {
  align-items: baseline;
  border-top: 1px solid var(--border);
  color: var(--text-dim);
  display: flex;
  flex-wrap: wrap;
  font-size: 13px;
  gap: 4px 12px;
  padding: 10px 0;
}
li:last-child {
  padding-bottom: 0;
}
li a {
  align-items: center;
  color: var(--text-dim);
  display: inline-flex;
  font-weight: 600;
  gap: 4px;
  text-decoration: none;
}
li a:last-child {
  margin-left: auto;
}
li a:hover {
  text-decoration: underline;
}
li .other-ads-price {
  color: var(--accent);
  font-size: 16px;
}
</style>
