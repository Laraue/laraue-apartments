<template>
  <main class="listing">
    <div class="listing-head">
      <h1>{{ heading }}</h1>
      <p
        aria-live="polite"
        class="count">
        {{ countText }}
      </p>
    </div>

    <div
      v-if="filtersOpen"
      class="backdrop"
      @click="closeFilters"></div>

    <div class="layout">
      <aside
        id="filters"
        :aria-label="filterText('filters')"
        class="filters"
        :class="{ open: filtersOpen }"
        :role="filtersOpen ? 'dialog' : undefined"
        @keydown.esc="closeFilters">
        <div class="sheet-head">
          <h2>{{ filterText('filters') }}</h2>
          <button
            ref="closeButton"
            :aria-label="filterText('close')"
            class="icon-button"
            type="button"
            @click="closeFilters">
            <AppIcon name="close" />
          </button>
        </div>
        <FilterBar
          :areas="state.areas"
          :filter="filter"
          :metro-stations="state.metroStations" />
        <div class="sheet-foot">
          <button
            class="primary-button"
            type="button"
            @click="closeFilters">
            {{ filterText('apply') }}
          </button>
        </div>
      </aside>

      <section class="results">
        <div class="toolbar">
          <button
            aria-controls="filters"
            :aria-expanded="filtersOpen"
            class="filters-toggle"
            type="button"
            @click="openFilters">
            <AppIcon name="filter" />
            {{
              activeFilters.length > 0
                ? filterText('filtersCount', { count: activeFilters.length })
                : filterText('filters')
            }}
          </button>
          <SortControl :filter="filter" />
        </div>

        <ActiveFilters
          :filters="activeFilters"
          @clear="clearAllFilters(filter)"
          @remove="(id) => clearActiveFilter(filter, id)" />

        <p
          v-if="hiddenText"
          class="hidden-note">
          {{ hiddenText }}
          <button
            type="button"
            @click="filter.showRisky = true">
            {{ t('showRisky') }}
          </button>
        </p>

        <div id="listings">
          <p
            v-if="!state.isLoading && state.advertisements.length === 0"
            class="no-results">
            <strong>{{ t('noResults') }}</strong>
            {{ t('noResultsHint') }}
          </p>

          <AdvertisementCard
            v-for="advertisement in state.advertisements"
            :key="getCardKey(advertisement)"
            :advertisement="advertisement" />
        </div>

        <p
          v-if="state.isLoading"
          class="loading"
          role="status">
          {{ t('loading') }}
        </p>
        <button
          v-else-if="!state.lastPageLoaded"
          class="show-more"
          type="button"
          @click="loadNextPage">
          {{ t('showMore') }}
        </button>
      </section>
    </div>

    <AnalysisStats
      v-if="initial.stats"
      :stats="initial.stats" />

    <nav
      :aria-label="t('browse')"
      class="browse">
      <h2>{{ t('browseDistricts') }}</h2>
      <ul>
        <template v-if="district">
          <li>
            <NuxtLink :to="localizedPath(listingPath(), locale)">{{ t('allCity') }}</NuxtLink>
          </li>
          <li>
            <NuxtLink :to="localizedPath(listingPath(district), locale)">
              {{ t('allInDistrict', { district: districtLabel(district, locale) }) }}
            </NuxtLink>
          </li>
          <li
            v-for="rooms in roomsOptions"
            :key="rooms">
            <NuxtLink :to="localizedPath(listingPath(district, rooms), locale)">
              {{
                t('roomsInDistrict', {
                  district: districtLabel(district, locale),
                  rooms: roomsLinkLabel(rooms, locale),
                })
              }}
            </NuxtLink>
          </li>
        </template>
        <template v-else>
          <li
            v-for="item in districts"
            :key="item.name">
            <NuxtLink :to="localizedPath(listingPath(item.name), locale)">
              {{ districtLabel(item.name, locale) }} ({{ item.count }})
            </NuxtLink>
          </li>
        </template>
      </ul>
    </nav>
  </main>
</template>

<script setup lang="ts">
import { useHead } from 'nuxt/app'
import { computed, nextTick, reactive, ref, watch } from 'vue'

import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

import { districtLabel, listingPath, localizedPath } from '../../../shared/urls'
import { getCardKey } from '../../shared/advertisementFormat'
import type { DescriptionTag } from '../../shared/advertisementTags'
import { getTagLabel } from '../../shared/advertisementTags'
import AdvertisementCard from '../../shared/components/AdvertisementCard/AdvertisementCard.vue'
import { clearActiveFilter, clearAllFilters, getActiveFilters } from './activeFilters'
import AnalysisStats from './components/AnalysisStats/AnalysisStats.vue'
import ActiveFilters from './components/FilterBar/ActiveFilters.vue'
import { filterMessages } from './components/FilterBar/FilterBar.i18n'
import FilterBar from './components/FilterBar/FilterBar.vue'
import SortControl from './components/FilterBar/SortControl.vue'
import { groupDistricts } from './groupDistricts'
import { getListingCounts } from './listingCounts'
import { listingPageSize } from './listingFilter'
import type { ListingDeps, ListingFilter, ListingInitialData } from './ListingPage.deps'
import { buildListingHeading, roomsLinkLabel } from './listingSeo'
import { listingMessages } from './listingSeo.i18n'

// The first page of flats comes with the route (it is rendered on the server); the rest loads when
// the visitor asks for it or changes the filter.
const props = defineProps<{
  deps: ListingDeps
  // The district of the address, when it has one: the page then links to its rooms pages.
  district: null | string
  filter: ListingFilter
  initial: ListingInitialData
  rooms: null | number
}>()

const roomsOptions = [1, 2, 3, 4]

const { locale, t, tp } = useI18n(listingMessages)
const { t: filterText } = useI18n(filterMessages)

const state = reactive({
  advertisements: [...props.initial.advertisements],
  areas: props.initial.areas,
  isLoading: false,
  lastLoadedOffset: 0 as null | number,
  lastPageLoaded: props.initial.advertisements.length < listingPageSize,
  metroStations: props.initial.metroStations,
})

const filter = reactive<ListingFilter>({
  ...props.filter,
  areas: [...props.filter.areas],
  metroIds: [...props.filter.metroIds],
  roomsCount: [...props.filter.roomsCount],
})
const districts = groupDistricts(props.initial.areas)
const heading = buildListingHeading({ district: props.district, rooms: props.rooms }, locale.value)

// The chips: what the visitor has set, in the words of the page.
const activeFilters = computed(() =>
  getActiveFilters(filter, {
    area: (name) => districtLabel(name, locale.value),
    price: (min, max) =>
      min && max
        ? filterText('chipPriceRange', { max, min })
        : min
          ? filterText('chipPriceFrom', { min })
          : filterText('chipPriceTo', { max }),
    rating: (min) => filterText('chipRating', { min }),
    risky: () => filterText('chipRisky'),
    rooms: (count) => filterText(`rooms${count}` as 'rooms1'),
    search: (text) => filterText('chipSearch', { text }),
    station: (id) => state.metroStations.find((station) => station.id === id)?.name ?? String(id),
    tag: (name) => getTagLabel(name as DescriptionTag, locale.value),
  }),
)

const counts = computed(() =>
  getListingCounts({
    areas: state.areas,
    isNarrowed: activeFilters.value.some((item) => item.id !== 'risky'),
    showRisky: filter.showRisky,
    stats: props.initial.stats,
  }),
)

// The exact count once every page is loaded, the whole city's count while nothing narrows the
// list, otherwise "N+".
const countText = computed(() => {
  if (state.isLoading) {
    return t('loading')
  }
  if (state.lastPageLoaded) {
    return tp('flats', state.advertisements.length)
  }
  return counts.value.total === null
    ? t('countMore', { count: state.advertisements.length })
    : tp('flats', counts.value.total)
})

// Says that flats are left out, with their number when it is known.
const hiddenText = computed(() => {
  if (filter.showRisky || counts.value.hidden === 0) {
    return ''
  }
  return counts.value.hidden === null ? t('hiddenSome') : tp('hiddenFlats', counts.value.hidden)
})

async function appendNextPagesBatch() {
  try {
    state.isLoading = true
    const nextOffset = state.lastLoadedOffset === null ? 0 : state.lastLoadedOffset + 1
    const nextBatch = await props.deps.loadAdvertisements(filter, nextOffset, listingPageSize)
    state.advertisements.push(...nextBatch)
    state.lastLoadedOffset = nextOffset
    if (nextBatch.length < listingPageSize) {
      state.lastPageLoaded = true
    }
  } catch (error) {
    console.error(error)
  } finally {
    state.isLoading = false
  }
}

async function loadAdvertisements() {
  state.advertisements = []
  state.lastPageLoaded = false
  state.lastLoadedOffset = null
  await appendNextPagesBatch()
}

async function loadNextPage() {
  if (!state.lastPageLoaded && !state.isLoading) {
    await appendNextPagesBatch()
  }
}

watch(filter, loadAdvertisements, { deep: true })

// On a phone the filters are a sheet over the page; the page behind it does not scroll, the
// Escape key and the close button shut it, and focus moves in and back.
const filtersOpen = ref(false)
const closeButton = ref<HTMLButtonElement | null>(null)

useHead({ bodyAttrs: { class: computed(() => (filtersOpen.value ? 'sheet-open' : '')) } })

async function openFilters() {
  filtersOpen.value = true
  await nextTick()
  closeButton.value?.focus()
}

async function closeFilters() {
  filtersOpen.value = false
  await nextTick()
  document.querySelector<HTMLElement>('.filters-toggle')?.focus()
}
</script>

<style scoped>
.listing {
  margin: 0 auto;
  max-width: 1240px;
  padding: 20px 16px 0;
}

.listing-head {
  margin-bottom: 16px;
}
h1 {
  font-family: 'Spectral', 'Noto Serif Georgian', serif;
  font-size: 26px;
  font-weight: 600;
  line-height: 1.2;
}
.count {
  color: var(--text-dim);
  font-size: 14px;
  margin-top: 4px;
}
.hidden-note {
  color: var(--text-dim);
  font-size: 13px;
  margin-top: 8px;
}
.hidden-note button {
  background: none;
  border: 0;
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  padding: 4px;
}
.hidden-note button:hover {
  text-decoration: underline;
}

.layout {
  display: grid;
  gap: 16px;
}

.toolbar {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  justify-content: space-between;
  margin-bottom: 12px;
}

.filters-toggle {
  align-items: center;
  background: var(--ink);
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--on-ink);
  display: inline-flex;
  font-size: 14px;
  font-weight: 600;
  gap: 8px;
  min-height: 40px;
  padding: 0 16px;
}

#listings {
  display: grid;
  gap: 16px;
  grid-template-columns: 1fr;
  margin-top: 14px;
}

.no-results {
  background: var(--surface);
  border: 1px dashed var(--border-hover);
  border-radius: var(--radius);
  color: var(--text-dim);
  display: grid;
  font-size: 14px;
  gap: 4px;
  grid-column: 1 / -1;
  padding: 40px 20px;
  text-align: center;
}
.no-results strong {
  color: var(--text);
  font-size: 16px;
}

.loading {
  color: var(--text-dim);
  font-size: 14px;
  padding: 24px 0;
  text-align: center;
}

.show-more {
  background: var(--surface);
  border: 1px solid var(--ink);
  border-radius: var(--radius-sm);
  display: block;
  font-size: 15px;
  font-weight: 600;
  margin: 24px auto 0;
  min-height: 46px;
  padding: 0 32px;
}
.show-more:hover {
  background: var(--ink);
  color: var(--on-ink);
}

.browse {
  border-top: 1px solid var(--border);
  margin-top: 36px;
  padding-top: 24px;
}
.browse h2 {
  font-size: 14px;
  margin-bottom: 12px;
}
.browse ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  list-style: none;
}
.browse a {
  color: var(--accent);
  font-size: 14px;
  text-decoration: none;
}
.browse a:hover {
  text-decoration: underline;
}

/* The filters are a sheet on a phone and a column on a wide screen. */
.backdrop {
  background: rgb(31 29 24 / 45%);
  inset: 0;
  position: fixed;
  z-index: 20;
}
.filters {
  background: var(--bg);
  border-radius: 18px 18px 0 0;
  bottom: 0;
  display: none;
  flex-direction: column;
  gap: 18px;
  left: 0;
  max-height: 92dvh;
  overflow-y: auto;
  padding: 16px 16px 0;
  position: fixed;
  right: 0;
  z-index: 30;
}
.filters.open {
  display: flex;
}
.sheet-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
}
.sheet-head h2 {
  font-size: 18px;
}
.icon-button {
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: 50%;
  display: flex;
  height: 40px;
  justify-content: center;
  width: 40px;
}
.sheet-foot {
  background: var(--bg);
  bottom: 0;
  margin: 0 -16px;
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  position: sticky;
}
.primary-button {
  background: var(--ink);
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--on-ink);
  font-size: 15px;
  font-weight: 600;
  min-height: 48px;
  width: 100%;
}

@media (min-width: 700px) {
  #listings {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .layout {
    align-items: start;
    gap: 28px;
    grid-template-columns: 280px 1fr;
  }
  .filters,
  .filters.open {
    background: transparent;
    border-radius: 0;
    display: flex;
    max-height: calc(100dvh - 32px);
    padding: 0 4px 0 0;
    position: sticky;
    top: 16px;
    z-index: auto;
  }
  .backdrop,
  .sheet-head,
  .sheet-foot,
  .filters-toggle {
    display: none;
  }
  .toolbar {
    justify-content: flex-end;
  }
}

@media (min-width: 1360px) {
  #listings {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
