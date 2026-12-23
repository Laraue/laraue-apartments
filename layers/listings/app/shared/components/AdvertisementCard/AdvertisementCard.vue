<template>
  <article class="card">
    <ImageSlider
      :alt="title"
      :captions="photoCaptions"
      :images="advertisement.images"
      :next-label="t('next')"
      :previous-label="t('previous')">
      <span
        v-if="isNew(advertisement, Date.now())"
        class="badge badge-new">
        {{ t('new') }}
      </span>
      <span class="badge badge-source">{{ advertisement.sourceName }}</span>
    </ImageSlider>

    <div class="card-body">
      <div class="card-top">
        <div>
          <p class="card-price">{{ formatMoney(advertisement.totalPrice, locale) }}</p>
          <p class="card-per-meter">
            {{ formatMoney(advertisement.squareMeterPrice, locale) }} / {{ t('squareUnit') }}
          </p>
        </div>
        <div
          v-if="advertisement.renovationRating !== null"
          class="grade"
          :class="`grade-${gradeLevel}`">
          <span class="grade-label">
            <InfoHint :label="t('renovation')">
              <template #trigger><AppIcon name="paint-roller" /></template>
              <strong>{{ t('renovation') }}</strong>
              <span class="hint-ai">
                <AiMark />
                {{ t('gradeHint') }}
              </span>
              <span v-if="confidenceNote">{{ confidenceNote }}</span>
            </InfoHint>
          </span>
          <span class="grade-value">
            {{ formatNumber(advertisement.renovationRating, locale) }}
            <span class="grade-max">/{{ maxRenovationRating }}</span>
          </span>
        </div>
      </div>

      <h2
        v-if="linkToFlat"
        class="card-title">
        <NuxtLink :to="localizedPath(flatPath(advertisement), locale)">{{ title }}</NuxtLink>
      </h2>

      <ul
        v-if="priceCheckNote"
        class="value-badges">
        <li
          v-if="priceCheckNote"
          class="value-badge-check">
          <AppIcon name="warning" />
          <span class="value-badge">{{ t('priceCheck') }}</span>
          <InfoHint :label="t('more')">
            <strong>{{ priceCheckNote }}</strong>
          </InfoHint>
        </li>
      </ul>

      <ul
        v-if="tagBadges.length"
        class="card-tags"
        :title="hasModelTags ? t('tagsHint') : undefined">
        <li
          v-if="!linkToFlat && hasModelTags"
          class="tag-ai">
          <AiMark />
        </li>
        <li
          v-for="badge in tagBadges"
          :key="badge.name"
          class="tag"
          :class="[`tag-${badge.kind}`, { 'tag-icon': linkToFlat }]">
          <InfoHint
            v-if="linkToFlat"
            :label="badge.label">
            <template #trigger><AppIcon :name="tagIcons[badge.name]" /></template>
            <span>{{ getTagNote(badge.name, locale) }}</span>
            <span
              v-if="isFoundByModel(badge.name)"
              class="hint-ai">
              <AiMark />
              {{ t('tagsHint') }}
            </span>
          </InfoHint>
          <template v-else>
            <AppIcon :name="tagIcons[badge.name]" />
            {{ badge.label }}
          </template>
        </li>
      </ul>

      <p class="card-address">
        <AppIcon name="pin" />
        {{ getAddressString(advertisement) }}
      </p>
      <p
        v-if="advertisement.metroStations[0]"
        class="metro-row">
        <AppIcon
          name="subway"
          :style="
            advertisement.metroStations[0].color
              ? { color: advertisement.metroStations[0].color }
              : undefined
          " />
        {{ advertisement.metroStations[0].name }} ·
        {{
          t(advertisement.metroStations[0].distanceType == 0 ? 'walkMinutes' : 'driveMinutes', {
            minutes: advertisement.metroStations[0].distanceInMinutes,
          })
        }}
      </p>

      <p
        v-if="linkToFlat && advertisement.otherAdvertisementsCount > 0"
        class="card-other-ads">
        <NuxtLink :to="`${localizedPath(flatPath(advertisement), locale)}#${otherAdsAnchor}`">
          {{ t('otherAds', { ads: tp('ads', advertisement.otherAdvertisementsCount + 1) }) }}
        </NuxtLink>
      </p>

      <ul class="card-stats">
        <li
          v-if="valueBadge"
          class="top-chip">
          <InfoHint :label="t('more')">
            <template #trigger><AppIcon name="price-tag" /></template>
            <strong>{{ valuePosition }}</strong>
            <span>{{ t('valueHint') }}</span>
          </InfoHint>
          <span class="value-badge">{{ valueBadge }}</span>
        </li>
        <li
          v-if="priceBadge"
          class="price-chip"
          :class="`price-chip-${priceVerdict}`">
          <InfoHint :label="t('more')">
            <template #trigger>
              <AppIcon :name="priceVerdict === 'below' ? 'trend-down' : 'trend-up'" />
            </template>
            <strong>{{ getPriceComparison(advertisement, locale) }}</strong>
            <span>{{ t('marketHint') }}</span>
          </InfoHint>
          <span class="value-badge">{{ priceBadge }}</span>
        </li>
        <li>
          <AppIcon name="area" />
          {{ formatNumber(advertisement.square, locale) }} {{ t('squareUnit') }}
        </li>
        <li>
          <AppIcon name="bed" />
          {{ advertisement.roomsCount > 0 ? tp('rooms', advertisement.roomsCount) : t('studio') }}
        </li>
        <li>
          <AppIcon name="building" />
          {{ advertisement.floorNumber }}/{{ advertisement.totalFloorsNumber }}
        </li>
      </ul>

      <ul
        v-if="riskNotes.length && !linkToFlat"
        class="risk-notes">
        <li
          v-for="note in riskNotes"
          :key="note">
          {{ note }}
        </li>
      </ul>

      <p
        v-if="advertisement.isDesign"
        class="card-note">
        <span class="design-mark">{{ t('design') }}</span>
      </p>

      <p
        v-if="sellerState"
        class="card-condition">
        {{ t('seller', { state: sellerState }) }}
      </p>

      <DescriptionText
        v-if="advertisement.shortDescription"
        :full="!linkToFlat"
        :page-url="pageUrl"
        :text="advertisement.shortDescription" />
    </div>

    <div class="card-footer">
      <span
        class="card-dates"
        :title="age.title">
        <time
          v-if="advertisement.publishedAt && age.listed"
          :datetime="advertisement.publishedAt">
          {{ age.listed }}
        </time>
        <span v-if="age.listed">·</span>
        <time :datetime="advertisement.updatedAt">{{ age.updated }}</time>
      </span>
      <a
        class="source-link"
        :href="advertisement.link"
        rel="nofollow noopener"
        target="_blank">
        {{ t('viewOnSource', { source: advertisement.sourceName }) }}
        <AppIcon name="external" />
      </a>
    </div>
  </article>
</template>

<script setup lang="ts">
import { useRuntimeConfig } from 'nuxt/app'
import { computed } from 'vue'

import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import type { IconName } from '#layers/core/app/ui/components/AppIcon.vue'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'
import ImageSlider from '#layers/core/app/ui/components/ImageSlider.vue'
import InfoHint from '#layers/core/app/ui/components/InfoHint.vue'

import { flatPath, localizedPath, otherAdsAnchor } from '../../../../shared/urls'
import type { Advertisement } from '../../advertisement'
import { RatingConfidence } from '../../advertisement'
import {
  formatMoney,
  formatNumber,
  getAddressString,
  getAgeLabel,
  getConfidenceTitle,
  getGradeLevel,
  getPriceComparison,
  getPriceBadge,
  getPriceCheckNote,
  getPriceVerdict,
  getSellerState,
  getTitle,
  getValueBadge,
  getValuePosition,
  isNew,
  maxRenovationRating,
} from '../../advertisementFormat'
import type { DescriptionTag } from '../../advertisementTags'
import { getRiskNotes, getTagBadges, getTagNote, isFoundByModel } from '../../advertisementTags'
import { getPhotoCaption } from '../../photoKinds'
import AiMark from '../AiMark/AiMark.vue'
import DescriptionText from '../DescriptionText/DescriptionText.vue'
import { cardMessages } from './AdvertisementCard.i18n'

const props = withDefaults(
  defineProps<{
    advertisement: Advertisement
    // The title opens the flat's own page; that page shows the card without the link.
    linkToFlat?: boolean
  }>(),
  { linkToFlat: true },
)

const { locale, t, tp } = useI18n(cardMessages)

const title = computed(() => getTitle(props.advertisement, locale.value))
// The dates in a few words, relative to the time the card is shown.
const age = computed(() => getAgeLabel(props.advertisement, Date.now(), locale.value))
// The page of the flat in the language of the site: a translation of the description opens it.
const siteUrl = useRuntimeConfig().public.siteUrl
const pageUrl = computed(() =>
  new URL(localizedPath(flatPath(props.advertisement), locale.value), siteUrl).toString(),
)
// The icon of a tag. In the list it is all the tag shows, so each one has its own.
const tagIcons: Record<DescriptionTag, IconName> = {
  area_not_all_living: 'area',
  developer_listing: 'building',
  extras_priced_separately: 'coin-plus',
  furniture_included: 'sofa',
  installment_plan: 'calendar',
  no_flat_info: 'blank-page',
  not_a_flat: 'shop',
  not_built_yet: 'hard-hat',
  owner_direct: 'key',
  rented_out: 'user',
  urgent_sale: 'clock',
}
const tagBadges = computed(() => getTagBadges(props.advertisement, locale.value))
const hasModelTags = computed(() => tagBadges.value.some((badge) => isFoundByModel(badge.name)))
const riskNotes = computed(() => getRiskNotes(props.advertisement, locale.value))
// What the model saw on each photo: only the flat page shows it, the list does not carry it.
const photoCaptions = computed(() =>
  props.linkToFlat
    ? []
    : props.advertisement.images.map((image) => getPhotoCaption(image, locale.value)),
)
const valuePosition = computed(() => getValuePosition(props.advertisement, locale.value))
const valueBadge = computed(() => getValueBadge(props.advertisement, locale.value))
const priceBadge = computed(() => getPriceBadge(props.advertisement))
const priceVerdict = computed(() => getPriceVerdict(props.advertisement))
const priceCheckNote = computed(() => getPriceCheckNote(props.advertisement, locale.value))
const sellerState = computed(() => getSellerState(props.advertisement, locale.value))
const gradeLevel = computed(() => getGradeLevel(props.advertisement.renovationRating ?? 0))
// Why the grade may be off: said only when the photos did not show the kitchen and the bathroom.
const confidenceNote = computed(() =>
  props.advertisement.renovationRating !== null &&
  props.advertisement.ratingConfidence < RatingConfidence.High
    ? getConfidenceTitle(props.advertisement, locale.value)
    : null,
)
</script>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.badge {
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 8px;
}
.badge-new {
  background: var(--good);
  color: #fff;
}
.badge-source {
  background: rgb(255 255 255 / 92%);
  color: var(--text-dim);
}

.card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px 12px;
}

.card-top {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}
.card-price {
  font-family: 'Spectral', 'Noto Serif Georgian', serif;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.1;
}
.card-per-meter {
  color: var(--text-dim);
  font-size: 13px;
  margin-top: 4px;
}
/* The place among the ranked flats: the only gold chip, so it stands out from the plain ones. */
.card-stats li.top-chip {
  background: var(--accent-soft);
  color: var(--accent);
}
/* The price against similar flats, the first chip of the stats: green below, red above. */
.card-stats li.price-chip-below {
  background: color-mix(in srgb, var(--grade-high) 10%, #fff);
  color: var(--grade-high);
}
.card-stats li.price-chip-above {
  background: color-mix(in srgb, var(--grade-low) 10%, #fff);
  color: var(--grade-low);
}
.price-chip :deep(.hint-button),
.price-chip :deep(.hint-button:hover),
.top-chip :deep(.hint-button),
.top-chip :deep(.hint-button:hover) {
  color: inherit;
}

/* The grade is the point of the site: a large coloured badge beside the price. */
.grade {
  align-items: center;
  background: color-mix(in srgb, var(--grade-colour) 12%, #fff);
  border-radius: var(--radius-sm);
  color: var(--grade-colour);
  display: flex;
  flex: none;
  gap: 8px;
  padding: 8px 12px;
}
.grade-high {
  --grade-colour: var(--grade-high);
}
.grade-good {
  --grade-colour: var(--grade-good);
}
.grade-mid {
  --grade-colour: var(--grade-mid);
}
.grade-low {
  --grade-colour: var(--grade-low);
}
.grade :deep(.ai-mark) {
  background: color-mix(in srgb, var(--grade-colour) 14%, #fff);
  color: var(--grade-colour);
}
.grade-label {
  display: flex;
}
.grade :deep(.hint-button) {
  color: var(--grade-colour);
}
.grade-value {
  font-size: 24px;
  font-weight: 600;
  line-height: 1;
}
.grade-max {
  font-size: 13px;
  font-weight: 500;
  opacity: 0.8;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}
.card-title a {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}
.card-title a:hover {
  text-decoration-thickness: 2px;
}

.value-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
}
.value-badges li {
  align-items: center;
  background: var(--pill-bg);
  border-radius: 8px;
  display: flex;
  gap: 6px;
  padding: 5px 10px;
}
.value-badges li.value-badge-check {
  background: color-mix(in srgb, var(--grade-mid) 12%, #fff);
  color: var(--grade-mid);
}
.value-badge {
  font-size: 13px;
  font-weight: 600;
}

.card-address,
.metro-row {
  align-items: center;
  color: var(--text-dim);
  display: flex;
  font-size: 13px;
  gap: 6px;
}

.card-other-ads {
  font-size: 13px;
}
.card-other-ads a {
  color: var(--accent);
  font-weight: 600;
  text-decoration: none;
}
.card-other-ads a:hover {
  text-decoration: underline;
}

.card-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
}
.card-stats li {
  align-items: center;
  background: var(--pill-bg);
  border-radius: 8px;
  display: flex;
  font-size: 13px;
  gap: 6px;
  padding: 5px 10px;
}

/* What the description says: risky tags are amber like the middle grade, the others are quiet. */
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  list-style: none;
}
.tag {
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: 999px;
  color: var(--text);
  display: flex;
  font-size: 13px;
  font-weight: 600;
  gap: 5px;
  padding: 3px 10px 3px 8px;
}
/* In the list a tag is only its icon; the tap opens the hint with the sentence. Risky tags are amber
   circles, the advantages green ones, a tag that only informs a grey one. */
.tag.tag-icon {
  background: none;
  border: 0;
  padding: 0;
}
.tag-icon :deep(.hint) {
  height: 28px;
}
.tag-icon :deep(.hint-button) {
  background: color-mix(in srgb, var(--grade-high) 10%, #fff);
  border: 1px solid color-mix(in srgb, var(--grade-high) 40%, #fff);
  border-radius: 50%;
  color: var(--grade-high);
  font-size: 16px;
  height: 28px;
  width: 28px;
}
.tag-icon.tag-risky :deep(.hint-button) {
  background: color-mix(in srgb, var(--grade-mid) 12%, #fff);
  border-color: color-mix(in srgb, var(--grade-mid) 40%, #fff);
  color: var(--grade-mid);
}
.tag-icon.tag-info :deep(.hint-button) {
  background: var(--surface);
  border-color: var(--border-hover);
  color: var(--text-dim);
}
.tag-icon :deep(.hint-button)::after {
  inset: -8px;
}
.tag-icon :deep(.hint-button:hover),
.tag-icon :deep(.hint-button[aria-expanded='true']) {
  border-color: var(--accent);
}
.risk-notes {
  background: color-mix(in srgb, var(--grade-mid) 10%, #fff);
  border-radius: var(--radius-sm);
  color: var(--text);
  display: grid;
  font-size: 12.5px;
  gap: 4px;
  line-height: 1.4;
  list-style: none;
  padding: 8px 10px;
}

.hint-ai {
  align-items: center;
  color: var(--text-dim);
  display: flex;
  font-size: 12px;
  gap: 6px;
}
.tag-ai {
  align-items: center;
  display: flex;
}
.tag-risky {
  background: color-mix(in srgb, var(--grade-mid) 12%, #fff);
  border-color: color-mix(in srgb, var(--grade-mid) 40%, #fff);
  color: var(--grade-mid);
}

.card-note,
.card-condition {
  color: var(--text-dim);
  font-size: 12.5px;
}
.design-mark {
  background: var(--accent-soft);
  border-radius: 6px;
  color: var(--accent);
  font-weight: 600;
  margin-right: 6px;
  padding: 2px 6px;
}

.card-footer {
  align-items: center;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  display: flex;
  flex-wrap: wrap;
  font-size: 12px;
  gap: 6px 12px;
  justify-content: space-between;
  padding: 10px 16px;
}
.card-dates {
  display: flex;
  flex-wrap: wrap;
  gap: 2px 6px;
}
.source-link {
  align-items: center;
  color: var(--text-dim);
  display: inline-flex;
  font-weight: 600;
  gap: 4px;
  text-decoration: none;
}
.source-link:hover {
  color: var(--text);
  text-decoration: underline;
}
</style>
