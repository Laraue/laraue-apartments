<template>
  <div id="filter-bar">
    <div class="filter-bar-inner">
      <div class="filter-top">
        <span class="filter-title">{{ t('title') }}</span>
        <LanguageSwitch />
      </div>

      <input
        id="search-input"
        v-model="filter.searchString"
        :placeholder="t('search')"
        type="search" />

      <div class="range-row select-row">
        <select
          v-model="selectedArea"
          :aria-label="t('district')"
          class="range-input">
          <option value="">{{ t('allDistricts') }}</option>
          <optgroup
            v-for="district in districts"
            :key="district.name"
            :label="district.name">
            <option :value="district.name">
              {{ t('allOfDistrict', { count: district.count, name: district.name }) }}
            </option>
            <option
              v-for="area in district.subdistricts"
              :key="area.subdistrict!"
              :value="area.subdistrict">
              {{ area.subdistrict }} ({{ area.count }})
            </option>
          </optgroup>
        </select>
        <select
          v-model="selectedStation"
          :aria-label="t('metroStation')"
          class="range-input">
          <option :value="0">{{ t('anyMetro') }}</option>
          <option
            v-for="station in metroStations"
            :key="station.id"
            :value="station.id">
            {{ station.name }}
          </option>
        </select>
      </div>

      <div class="filter-row-label">{{ t('rooms') }}</div>
      <div class="filter-scroll">
        <span
          v-for="option in roomsOptions"
          :key="option.value"
          class="pill"
          :class="{ active: filter.roomsCount.includes(option.value) }"
          @click="toggleRoomsCount(option.value)">
          {{ t(option.key) }}
        </span>
      </div>

      <div class="filter-row-label filter-row-label-spaced">{{ t('renovationRating') }}</div>
      <div
        id="reno-filter"
        class="filter-scroll">
        <span
          v-for="option in ratingOptions"
          :key="option.key"
          class="pill"
          :class="{ active: filter.minRenovationRating === option.value }"
          @click="filter.minRenovationRating = option.value">
          {{ t(option.key) }}
        </span>
      </div>

      <div class="range-row">
        <span class="range-label">{{ t('price') }}</span>
        <input
          id="price-min"
          v-model="filter.minPrice"
          class="range-input"
          min="0"
          :placeholder="t('min')"
          type="number" />
        <span class="range-sep">–</span>
        <input
          id="price-max"
          v-model="filter.maxPrice"
          class="range-input"
          min="0"
          :placeholder="t('max')"
          type="number" />
      </div>

      <div
        id="sort-bar"
        class="sort-row">
        <span
          v-for="ordering in orderings"
          :key="ordering.value"
          class="sort-pill"
          :class="{ active: filter.sortBy === ordering.value }"
          @click="toggleSortOrder(ordering.value)">
          {{ t(ordering.key) }}
          {{ filter.sortBy === ordering.value && filter.sortOrder === 0 ? '↑' : '↓' }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import LanguageSwitch from '#layers/core/app/i18n/LanguageSwitch.vue'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import { groupDistricts } from '../../groupDistricts'
import type { Area, ListingFilter, MetroStationOption } from '../../ListingPage.deps'
import { filterMessages } from './FilterBar.i18n'
import { orderings, ratingOptions, roomsOptions } from './filterOptions'

// `filter` belongs to the listing page, which reloads the flats when it changes; this bar edits it
// in place.
const props = defineProps<{
  areas: Area[]
  filter: ListingFilter
  metroStations: MetroStationOption[]
}>()

const { t } = useI18n(filterMessages)

const districts = computed(() => groupDistricts(props.areas))

const selectedArea = computed({
  get: () => props.filter.areas[0] ?? '',
  set: (value: string) => {
    props.filter.areas = value ? [value] : []
  },
})

const selectedStation = computed({
  get: () => props.filter.metroIds[0] ?? 0,
  set: (value: number) => {
    props.filter.metroIds = value ? [value] : []
  },
})

function toggleRoomsCount(roomsCount: number) {
  const index = props.filter.roomsCount.indexOf(roomsCount)
  if (index >= 0) {
    props.filter.roomsCount.splice(index, 1)
  } else {
    props.filter.roomsCount.push(roomsCount)
  }
}

function toggleSortOrder(ordering: number) {
  if (props.filter.sortBy === ordering) {
    props.filter.sortOrder = props.filter.sortOrder === 0 ? 1 : 0
  } else {
    props.filter.sortBy = ordering
    props.filter.sortOrder = 0
  }
}
</script>

<style scoped>
#filter-bar {
  backdrop-filter: blur(12px);
  background: rgba(15, 14, 11, 0.92);
  border-bottom: 1px solid var(--border);
  padding: 10px 16px;
  position: sticky;
  top: 0;
  z-index: 100;
}

.filter-top {
  align-items: center;
  display: flex;
  gap: 10px;
  margin-bottom: 8px;
}

.filter-title {
  color: var(--accent);
  flex: 1;
  font-family: 'Spectral', serif;
  font-size: 17px;
  font-style: italic;
  font-weight: 300;
  white-space: nowrap;
}

#search-input {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  font-family: 'Sora', sans-serif;
  font-size: 13px;
  margin-bottom: 8px;
  outline: none;
  padding: 8px 12px;
  transition: border-color 0.2s;
  width: 100%;
}
#search-input:focus {
  border-color: var(--accent-dim);
}
#search-input::placeholder {
  color: var(--text-muted);
}

/* Scrollable pill rows */
.filter-scroll {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
}
.filter-scroll::-webkit-scrollbar {
  display: none;
}

.pill {
  background: var(--pill-bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  color: var(--text-dim);
  cursor: pointer;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 500;
  padding: 5px 12px;
  transition: all 0.15s;
  user-select: none;
  white-space: nowrap;
}
.pill:active {
  transform: scale(0.96);
}
.pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #0f0e0b;
}

.filter-row-label {
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  margin-bottom: 4px;
  margin-top: 6px;
  text-transform: uppercase;
}
.filter-row-label-spaced {
  margin-top: 8px;
}

/* Sort row */
.sort-row {
  display: flex;
  gap: 6px;
  margin-top: 6px;
  overflow-x: auto;
  scrollbar-width: none;
}
.sort-row::-webkit-scrollbar {
  display: none;
}

.sort-pill {
  align-items: center;
  background: var(--pill-bg);
  border: 1px solid var(--border);
  border-radius: 20px;
  color: var(--text-dim);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  font-size: 11px;
  gap: 4px;
  padding: 5px 10px;
  transition: all 0.15s;
  white-space: nowrap;
}
.sort-pill.active {
  background: var(--surface);
  border-color: var(--border-hover);
  color: var(--text);
}

/* Price range row */
.range-row {
  align-items: center;
  display: flex;
  gap: 6px;
  margin-top: 6px;
}
.select-row {
  margin-top: 0;
}
.range-input {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text);
  flex: 1;
  font-family: 'Sora', sans-serif;
  font-size: 12px;
  min-width: 0;
  outline: none;
  padding: 6px 10px;
  transition: border-color 0.2s;
}
.range-input:focus {
  border-color: var(--accent-dim);
}
.range-input::placeholder {
  color: var(--text-muted);
}
.range-sep {
  color: var(--text-muted);
  flex-shrink: 0;
  font-size: 11px;
}
.range-label {
  color: var(--text-muted);
  flex-shrink: 0;
  font-size: 10px;
}

/* on a phone the filters would cover much of the screen, so they scroll away */
@media (max-width: 639px) {
  #filter-bar {
    position: static;
  }
}

@media (min-width: 640px) {
  .filter-bar-inner {
    margin: 0 auto;
    max-width: 900px;
  }
}

@media (min-width: 1024px) {
  #filter-bar {
    padding: 12px 24px;
  }
}
</style>
