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
            {{ t('renovation') }}
            <AiMark />
            <InfoHint :label="t('more')">
              <span>{{ t('gradeHint') }}</span>
              <span v-if="confidenceNote">{{ t('renovation') }}: {{ confidenceNote }}</span>
            </InfoHint>
          </span>
          <span class="grade-value">
            {{ formatNumber(advertisement.renovationRating, locale) }}
            <span class="grade-max">/{{ maxRenovationRating }}</span>
          </span>
        </div>
        <div
          v-else
          class="grade grade-none">
          <span class="grade-label">{{ t('renovation') }}</span>
          <span class="grade-none-text">{{ t('notGraded') }}</span>
        </div>
      </div>

      <h2
        v-if="linkToFlat"
        class="card-title">
        <NuxtLink :to="localizedPath(flatPath(advertisement), locale)">{{ title }}</NuxtLink>
      </h2>

      <p
        v-if="valuePosition"
        class="value-rank">
        {{ valuePosition }}
        <InfoHint :label="t('more')">{{ t('valueHint') }}</InfoHint>
      </p>

      <p
        v-if="verdict"
        class="market"
        :class="`market-${verdict}`">
        {{ getPriceComparison(advertisement, locale) }}
        <InfoHint :label="t('more')">{{ t('marketHint') }}</InfoHint>
      </p>

      <p class="card-address">
        <AppIcon name="pin" />
        {{ getAddressString(advertisement) }}
      </p>
      <p
        v-if="advertisement.metroStations[0]"
        class="metro-row">
        <span
          class="metro-dot"
          :style="{ background: advertisement.metroStations[0].color }"></span>
        {{ advertisement.metroStations[0].name }} ·
        {{
          t(advertisement.metroStations[0].distanceType == 0 ? 'walkMinutes' : 'driveMinutes', {
            minutes: advertisement.metroStations[0].distanceInMinutes,
          })
        }}
      </p>

      <ul class="card-stats">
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
        v-if="tagBadges.length"
        class="card-tags"
        :title="t('tagsHint')">
        <li class="tag-ai"><AiMark /></li>
        <li
          v-for="badge in tagBadges"
          :key="badge.name"
          class="tag"
          :class="{ 'tag-risky': badge.risky }">
          {{ badge.label }}
        </li>
        <li
          v-if="riskNotes.length && linkToFlat"
          class="tag-ai">
          <InfoHint :label="t('more')">
            <span
              v-for="note in riskNotes"
              :key="note">
              {{ note }}
            </span>
          </InfoHint>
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
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'
import ImageSlider from '#layers/core/app/ui/components/ImageSlider.vue'
import InfoHint from '#layers/core/app/ui/components/InfoHint.vue'

import { flatPath, localizedPath } from '../../../../shared/urls'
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
  getPriceVerdict,
  getSellerState,
  getTitle,
  getValuePosition,
  isNew,
  maxRenovationRating,
} from '../../advertisementFormat'
import { getRiskNotes, getTagBadges } from '../../advertisementTags'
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
const tagBadges = computed(() => getTagBadges(props.advertisement, locale.value))
const riskNotes = computed(() => getRiskNotes(props.advertisement, locale.value))
// What the model saw on each photo: only the flat page shows it, the list does not carry it.
const photoCaptions = computed(() =>
  props.linkToFlat
    ? []
    : props.advertisement.images.map((image) => getPhotoCaption(image, locale.value)),
)
const valuePosition = computed(() => getValuePosition(props.advertisement, locale.value))
const verdict = computed(() => getPriceVerdict(props.advertisement))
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
  font-family: 'Spectral', serif;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.1;
}
.card-per-meter {
  color: var(--text-dim);
  font-size: 13px;
  margin-top: 4px;
}

/* The grade is the point of the site: a large coloured badge beside the price. */
.grade {
  background: color-mix(in srgb, var(--grade-colour) 12%, #fff);
  border-radius: var(--radius-sm);
  color: var(--grade-colour);
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 2px;
  min-width: 84px;
  padding: 6px 10px 8px;
  text-align: right;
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
.grade-none {
  background: var(--pill-bg);
  color: var(--text-dim);
}
.grade-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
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
.grade-none-text {
  font-size: 13px;
  font-weight: 600;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}
.card-title a {
  color: var(--text);
  text-decoration: none;
}
.card-title a:hover {
  text-decoration: underline;
}

.value-rank {
  align-items: center;
  background: var(--accent-soft);
  border-radius: 8px;
  color: var(--accent);
  display: flex;
  font-size: 13px;
  font-weight: 600;
  gap: 8px;
  justify-content: space-between;
  padding: 6px 10px;
}

.market {
  align-items: center;
  border-radius: 8px;
  display: flex;
  font-size: 13px;
  font-weight: 600;
  gap: 8px;
  justify-content: space-between;
  padding: 6px 10px;
}
.market-below {
  background: color-mix(in srgb, var(--good) 12%, #fff);
  color: var(--good);
}
.market-above {
  background: color-mix(in srgb, var(--bad) 10%, #fff);
  color: var(--bad);
}
.market-same {
  background: var(--pill-bg);
  color: var(--text-dim);
}

.card-address,
.metro-row {
  align-items: center;
  color: var(--text-dim);
  display: flex;
  font-size: 13px;
  gap: 6px;
}
.metro-dot {
  border-radius: 50%;
  flex: none;
  height: 10px;
  width: 10px;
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
  background: var(--pill-bg);
  border-radius: 6px;
  color: var(--text-dim);
  font-size: 12px;
  font-weight: 600;
  padding: 3px 8px;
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

.tag-ai {
  align-items: center;
  display: flex;
}
.tag-risky {
  background: color-mix(in srgb, var(--grade-mid) 12%, #fff);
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
