<template>
  <section
    aria-labelledby="analysis-title"
    class="analysis">
    <h2
      id="analysis-title"
      class="analysis-title">
      <AiMark />
      {{ t('title') }}
      <InfoHint :label="t('more')">
        <ul class="steps">
          <li>
            <strong>{{ t('photosTitle') }}</strong>
            {{ t('photosText') }}
          </li>
          <li>
            <strong>{{ t('descriptionsTitle') }}</strong>
            {{ t('descriptionsText') }}
          </li>
          <li>
            <strong>{{ t('priceTitle') }}</strong>
            {{ t('priceText') }}
          </li>
        </ul>
      </InfoHint>
    </h2>
    <dl class="numbers">
      <div>
        <dt>{{ t('flats') }}</dt>
        <dd>{{ formatNumber(stats.flats, locale) }}</dd>
      </div>
      <div>
        <dt>{{ t('photos') }}</dt>
        <dd>{{ formatNumber(stats.photosAnalyzed, locale) }}</dd>
      </div>
      <div>
        <dt>{{ t('descriptions') }}</dt>
        <dd>{{ formatNumber(stats.descriptionsRead, locale) }}</dd>
      </div>
    </dl>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'
import InfoHint from '#layers/core/app/ui/components/InfoHint.vue'

import { formatNumber } from '../../../../shared/advertisementFormat'
import AiMark from '../../../../shared/components/AiMark/AiMark.vue'
import type { AnalysisStats } from '../../ListingPage.deps'

// What the site checks and how much it has checked so far, under the list. The numbers come from
// the API, which keeps them for a few minutes.
defineProps<{
  stats: AnalysisStats
}>()

const { locale, t } = useI18n({
  en: {
    descriptions: 'Descriptions read',
    descriptionsText:
      'Another model reads the text and finds installments, tenants, extra costs and more.',
    descriptionsTitle: 'Descriptions.',
    flats: 'Flats',
    more: 'More information',
    photos: 'Photos looked at',
    photosText: 'A model looks at each photo and grades the finish of every room.',
    photosTitle: 'Photos.',
    priceText:
      'Each flat is compared with flats of the same area, a similar size and a similar finish.',
    priceTitle: 'Price.',
    title: 'What the site checks',
  },
  ka: {
    descriptions: 'წაკითხული აღწერა',
    descriptionsText:
      'სხვა მოდელი კითხულობს ტექსტს და პოულობს განვადებას, მდგმურებს, დამატებით ხარჯებს და სხვა.',
    descriptionsTitle: 'აღწერები.',
    flats: 'ბინა',
    more: 'დეტალურად',
    photos: 'დათვალიერებული ფოტო',
    photosText: 'მოდელი თითოეულ ფოტოს უყურებს და აფასებს ყველა ოთახის რემონტს.',
    photosTitle: 'ფოტოები.',
    priceText:
      'თითოეული ბინა შედარებულია იმავე რაიონის, მსგავსი ფართობისა და მსგავსი რემონტის ბინებთან.',
    priceTitle: 'ფასი.',
    title: 'რას ამოწმებს საიტი',
  },
  ru: {
    descriptions: 'Прочитано описаний',
    descriptionsText:
      'Другая модель читает текст и находит рассрочку, арендаторов, доплаты и другое.',
    descriptionsTitle: 'Описания.',
    flats: 'Квартир',
    more: 'Подробнее',
    photos: 'Просмотрено фото',
    photosText: 'Модель смотрит каждое фото и оценивает ремонт в каждой комнате.',
    photosTitle: 'Фото.',
    priceText:
      'Каждая квартира сравнивается с квартирами того же района, похожей площади и с похожим ремонтом.',
    priceTitle: 'Цена.',
    title: 'Что проверяет сайт',
  },
})
</script>

<style scoped>
.analysis {
  background: var(--accent-soft);
  border-radius: var(--radius);
  display: grid;
  gap: 12px;
  margin: 24px 0 0;
  padding: 16px;
}

.analysis-title {
  align-items: center;
  display: flex;
  font-size: 16px;
  gap: 8px;
}

.steps {
  display: grid;
  gap: 6px;
  list-style: none;
}

.numbers {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(3, 1fr);
}
.numbers dt {
  color: var(--text-dim);
  font-size: 12px;
}
.numbers dd {
  font-family: 'Spectral', 'Noto Serif Georgian', serif;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.2;
}
</style>
