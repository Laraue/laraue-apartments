<template>
  <div class="filter-panel">
    <section
      aria-labelledby="ai-title"
      class="ai-group">
      <h3
        id="ai-title"
        class="ai-title">
        <AiMark />
        {{ t('aiTitle') }}
        <InfoHint :label="t('more')">{{ t('aiHint') }}</InfoHint>
      </h3>

      <fieldset class="field">
        <legend class="label">
          {{ t('renovationRating') }}
          <InfoHint :label="t('more')">
            <GradeHelp />
          </InfoHint>
        </legend>
        <div class="choices">
          <button
            v-for="option in ratingOptions"
            :key="option.key"
            :aria-pressed="filter.minRenovationRating === option.value"
            class="choice"
            type="button"
            @click="filter.minRenovationRating = option.value">
            {{ t(option.key) }}
          </button>
        </div>
      </fieldset>

      <fieldset class="field">
        <legend class="label">{{ t('descriptionLegend') }}</legend>
        <div class="choices">
          <button
            v-for="name in filterableTags"
            :key="name"
            :aria-pressed="filter.tags.includes(name)"
            class="choice"
            type="button"
            @click="toggleTag(name)">
            {{ getTagLabel(name, locale) }}
          </button>
        </div>
      </fieldset>

      <fieldset class="field">
        <legend class="label">
          {{ t('riskFlags') }}
          <InfoHint :label="t('more')">{{ t('riskFlagsHint') }}</InfoHint>
        </legend>
        <div class="choices">
          <button
            :aria-pressed="filter.showRisky"
            class="choice"
            type="button"
            @click="filter.showRisky = !filter.showRisky">
            {{ t('showRisky') }}
          </button>
        </div>
      </fieldset>
    </section>

    <div class="field">
      <label
        class="label"
        for="search-input">
        {{ t('search') }}
      </label>
      <input
        id="search-input"
        v-model="filter.searchString"
        class="control"
        :placeholder="t('searchPlaceholder')"
        type="search" />
    </div>

    <div class="field">
      <label
        class="label"
        for="district-select">
        {{ t('district') }}
      </label>
      <select
        id="district-select"
        v-model="selectedArea"
        class="control">
        <option value="">{{ t('allDistricts') }}</option>
        <optgroup
          v-for="district in districts"
          :key="district.name"
          :label="districtLabel(district.name, locale)">
          <option :value="district.name">
            {{
              t('allOfDistrict', {
                count: district.count,
                name: districtLabel(district.name, locale),
              })
            }}
          </option>
          <option
            v-for="area in district.subdistricts"
            :key="area.subdistrict!"
            :value="area.subdistrict">
            {{ districtLabel(area.subdistrict!, locale) }} ({{ area.count }})
          </option>
        </optgroup>
      </select>
    </div>

    <div class="field">
      <label
        class="label"
        for="metro-select">
        {{ t('metroStation') }}
      </label>
      <select
        id="metro-select"
        v-model="selectedStation"
        class="control">
        <option :value="0">{{ t('anyMetro') }}</option>
        <option
          v-for="station in metroStations"
          :key="station.id"
          :value="station.id">
          {{ station.name }}
        </option>
      </select>
    </div>

    <fieldset class="field">
      <legend class="label">{{ t('rooms') }}</legend>
      <div class="choices">
        <button
          v-for="option in roomsOptions"
          :key="option.value"
          :aria-pressed="filter.roomsCount.includes(option.value)"
          class="choice"
          type="button"
          @click="toggleRoomsCount(option.value)">
          {{ t(option.key) }}
        </button>
      </div>
    </fieldset>

    <fieldset class="field">
      <legend class="label">{{ t('price') }}</legend>
      <div class="range">
        <input
          v-model="filter.minPrice"
          :aria-label="`${t('price')}: ${t('min')}`"
          class="control"
          inputmode="numeric"
          min="0"
          :placeholder="t('min')"
          type="number" />
        <span aria-hidden="true">–</span>
        <input
          v-model="filter.maxPrice"
          :aria-label="`${t('price')}: ${t('max')}`"
          class="control"
          inputmode="numeric"
          min="0"
          :placeholder="t('max')"
          type="number" />
      </div>
    </fieldset>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import InfoHint from '#layers/core/app/ui/components/InfoHint.vue'

import { districtLabel } from '../../../../../shared/urls'
import { filterableTags, getTagLabel } from '../../../../shared/advertisementTags'
import AiMark from '../../../../shared/components/AiMark/AiMark.vue'
import GradeHelp from '../../../../shared/components/GradeInfo/GradeHelp.vue'
import { groupDistricts } from '../../groupDistricts'
import type { Area, ListingFilter, MetroStationOption } from '../../ListingPage.deps'
import { filterMessages } from './FilterBar.i18n'
import { ratingOptions, roomsOptions } from './filterOptions'

// `filter` belongs to the listing page, which reloads the flats when it changes; this panel edits
// it in place.
const props = defineProps<{
  areas: Area[]
  filter: ListingFilter
  metroStations: MetroStationOption[]
}>()

const { locale, t } = useI18n(filterMessages)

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

function toggleTag(name: string) {
  const index = props.filter.tags.indexOf(name)
  if (index >= 0) {
    props.filter.tags.splice(index, 1)
  } else {
    props.filter.tags.push(name)
  }
}

function toggleRoomsCount(roomsCount: number) {
  const index = props.filter.roomsCount.indexOf(roomsCount)
  if (index >= 0) {
    props.filter.roomsCount.splice(index, 1)
  } else {
    props.filter.roomsCount.push(roomsCount)
  }
}
</script>

<style scoped>
.filter-panel {
  display: grid;
  gap: 18px;
}

.field {
  border: 0;
  display: grid;
  gap: 8px;
  min-width: 0;
}

.label {
  align-items: center;
  color: var(--text-dim);
  display: flex;
  font-size: 12px;
  font-weight: 600;
  gap: 6px;
  letter-spacing: 0.04em;
  line-height: 16px;
  margin-bottom: 8px;
  padding: 0;
  text-transform: uppercase;
}

.control {
  appearance: none;
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-sm);
  color: var(--text);
  font: inherit;
  font-size: 15px;
  min-height: 44px;
  padding: 0 12px;
  width: 100%;
}
select.control {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%235a5547' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E");
  background-position: right 14px center;
  background-repeat: no-repeat;
  padding-right: 36px;
}
.control::placeholder {
  color: var(--text-muted);
}

.choices {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.choice {
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: 999px;
  color: var(--text);
  font-size: 14px;
  min-height: 40px;
  padding: 0 14px;
}
.choice:hover {
  border-color: var(--ink);
}
.choice[aria-pressed='true'] {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--on-ink);
}

.range {
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 1fr auto 1fr;
}

.ai-group {
  background: var(--accent-soft);
  border-radius: var(--radius-sm);
  display: grid;
  gap: 14px;
  padding: 14px;
}
.ai-title {
  align-items: center;
  display: flex;
  font-size: 15px;
  gap: 8px;
  margin-bottom: 6px;
}
</style>
