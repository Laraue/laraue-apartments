<template>
  <div class="card">
    <ImageSlider :images="advertisement.images">
      <span
        v-if="isNew(advertisement, Date.now())"
        class="badge badge-new">
        {{ t('new') }}
      </span>
      <span class="badge badge-source">{{ advertisement.sourceName }}</span>
    </ImageSlider>

    <div class="card-body">
      <div class="card-price">
        <NuxtLink
          v-if="linkToFlat"
          :to="localizedPath(flatPath(advertisement), locale)">
          {{ formatMoney(advertisement.totalPrice, locale) }}
        </NuxtLink>
        <template v-else>{{ formatMoney(advertisement.totalPrice, locale) }}</template>
      </div>
      <a
        class="card-title"
        :href="advertisement.link"
        rel="nofollow"
        target="_blank">
        {{ getTitle(advertisement, locale) }} ↗
      </a>
      <div class="card-address">📍 {{ getAddressString(advertisement) }}</div>
      <div
        v-if="advertisement.metroStations.length > 0"
        class="metro-row">
        <div
          class="metro-dot"
          :style="{ background: advertisement.metroStations[0]!.color }"></div>
        <span>
          {{ advertisement.metroStations[0]!.name }} ·
          {{ advertisement.metroStations[0]!.distanceInMinutes }} {{ t('minutes') }}
          {{ advertisement.metroStations[0]!.distanceType == 0 ? '🚶' : '🚗' }}
        </span>
      </div>
      <div class="card-stats">
        <span class="stat">
          <span class="stat-icon">⬛</span>
          {{ formatNumber(advertisement.square, locale) }} {{ t('squareUnit') }}
        </span>
        <span class="stat">
          <span class="stat-icon">🛏</span>
          {{ advertisement.roomsCount > 0 ? tp('rooms', advertisement.roomsCount) : t('studio') }}
        </span>
        <span class="stat">
          <span class="stat-icon">🏢</span>
          {{ advertisement.floorNumber }}/{{ advertisement.totalFloorsNumber }}
        </span>
        <span class="stat">
          <span class="stat-icon">💲</span>
          {{ formatMoney(advertisement.squareMeterPrice, locale) }} / {{ t('squareUnit') }}
        </span>
      </div>
      <div
        v-if="advertisement.predictedMarketPrice"
        class="market-chip"
        :class="getPriceDifference(advertisement) <= 0 ? 'market-cheap' : 'market-exp'">
        {{ getPriceComparison(advertisement, locale) }}
      </div>
      <div
        v-if="getSellerState(advertisement)"
        class="card-condition">
        {{ t('seller', { state: getSellerState(advertisement) }) }}
      </div>
      <div
        v-if="advertisement.renovationRating === null"
        class="reno-row">
        <div class="reno-label">
          <span>{{ t('renovation') }}</span>
          <span class="reno-val">{{ t('notGraded') }}</span>
        </div>
      </div>
      <div
        v-else
        class="reno-row">
        <div class="reno-label">
          <span>
            {{ t('renovation') }}
            <span
              v-if="advertisement.isDesign"
              class="design-mark">
              {{ t('design') }}
            </span>
            <span
              v-if="advertisement.ratingConfidence < RatingConfidence.High"
              :title="getConfidenceTitle(advertisement, locale)">
              · {{ getConfidenceTitle(advertisement, locale) }}
            </span>
          </span>
          <span
            class="reno-val"
            :style="{ color: getRenovationColor(advertisement.renovationRating) }">
            {{ advertisement.renovationRating }}/6
          </span>
        </div>
        <div class="reno-bar">
          <div
            class="reno-fill"
            :style="{
              width: `${(advertisement.renovationRating / 6) * 100}%`,
              background: getRenovationColor(advertisement.renovationRating),
            }"></div>
        </div>
      </div>

      <details
        v-if="advertisement.shortDescription"
        class="card-description">
        <summary>{{ advertisement.shortDescription.slice(0, 90) }}…</summary>
        <p>{{ advertisement.shortDescription }}</p>
      </details>
    </div>

    <div class="card-footer">
      <span v-if="advertisement.publishedAt">
        {{ t('published', { date: formatDate(advertisement.publishedAt, locale) }) }}
      </span>
      <span>{{ t('updated', { date: formatDate(advertisement.updatedAt, locale) }) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import ImageSlider from '#layers/core/app/ui/components/ImageSlider.vue'

import { flatPath, localizedPath } from '../../../../shared/urls'
import type { Advertisement } from '../../advertisement'
import { RatingConfidence } from '../../advertisement'
import {
  formatDate,
  formatMoney,
  formatNumber,
  getAddressString,
  getConfidenceTitle,
  getPriceComparison,
  getPriceDifference,
  getRenovationColor,
  getSellerState,
  getTitle,
  isNew,
} from '../../advertisementFormat'
import { cardMessages } from './AdvertisementCard.i18n'

withDefaults(
  defineProps<{
    advertisement: Advertisement
    // The price opens the flat's own page; that page shows the card without the link.
    linkToFlat?: boolean
  }>(),
  { linkToFlat: true },
)

const { locale, t, tp } = useI18n(cardMessages)
</script>

<style scoped>
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-bottom: 12px;
  overflow: hidden;
  transition:
    border-color 0.2s,
    transform 0.15s;
}
.card:active {
  transform: scale(0.995);
}
.card:hover {
  border-color: var(--border-hover);
}

.badge {
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 2px 7px;
}
.badge-new {
  background: var(--green);
  color: #fff;
}
.badge-source {
  backdrop-filter: blur(4px);
  background: rgba(0, 0, 0, 0.55);
  color: var(--text-dim);
}

.card-body {
  padding: 12px 14px;
}

.card-price {
  color: var(--text);
  font-family: 'Spectral', serif;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -0.01em;
  margin-bottom: 4px;
}

.card-price a {
  color: inherit;
  text-decoration: none;
}
.card-price a:hover {
  color: var(--accent);
}

.card-price a {
  color: inherit;
  text-decoration: none;
}
.card-price a:hover {
  color: var(--accent);
}

.card-title {
  color: var(--accent);
  font-size: 12px;
  letter-spacing: 0.02em;
  text-decoration: none;
}
.card-title:hover {
  color: var(--text);
}

.card-address {
  color: var(--text-dim);
  font-size: 12px;
  line-height: 1.4;
  margin-top: 6px;
}

.card-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}
.stat {
  align-items: center;
  background: var(--surface);
  border-radius: 5px;
  color: var(--text-dim);
  display: flex;
  font-size: 11px;
  gap: 4px;
  padding: 3px 8px;
}
.stat-icon {
  font-size: 10px;
  opacity: 0.65;
}

.metro-row {
  align-items: center;
  color: var(--text-dim);
  display: flex;
  font-size: 11px;
  gap: 5px;
  margin-top: 8px;
}
.metro-dot {
  border-radius: 50%;
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

/* Rating bar */
.reno-row {
  margin-top: 10px;
}
.reno-label {
  color: var(--text-muted);
  display: flex;
  font-size: 11px;
  justify-content: space-between;
  margin-bottom: 4px;
}
.reno-val {
  color: var(--text-dim);
  font-weight: 600;
}
.card-condition {
  color: var(--text-dim);
  font-size: 11px;
  margin-top: 8px;
}
.card-description {
  color: var(--text-dim);
  font-size: 11px;
  line-height: 1.45;
  margin-top: 10px;
}
.card-description summary {
  cursor: pointer;
}
.card-description[open] summary {
  color: var(--text-muted);
}
.card-description p {
  margin: 6px 0 0;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
.design-mark {
  color: var(--accent);
  font-weight: 600;
}
.reno-bar {
  background: var(--border);
  border-radius: 2px;
  height: 3px;
  overflow: hidden;
}
.reno-fill {
  border-radius: 2px;
  height: 100%;
  transition: width 0.4s;
}

/* Market price */
.market-chip {
  align-items: center;
  border-radius: 5px;
  display: inline-flex;
  font-size: 11px;
  font-weight: 500;
  gap: 4px;
  margin-top: 8px;
  padding: 3px 8px;
}
.market-cheap {
  background: rgba(90, 158, 111, 0.15);
  color: #7ecfa1;
}
.market-exp {
  background: rgba(192, 90, 90, 0.15);
  color: #e8908a;
}

.card-footer {
  align-items: center;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  display: flex;
  font-size: 10px;
  justify-content: space-between;
  padding: 8px 14px;
}

@media (min-width: 640px) {
  .card {
    margin-bottom: 0;
  }
}
</style>
