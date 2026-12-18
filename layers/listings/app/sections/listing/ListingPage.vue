<template>
  <h1 class="heading">{{ heading }}</h1>

  <FilterBar
    :areas="state.areas"
    :filter="filter"
    :metro-stations="state.metroStations" />

  <div id="listings">
    <p
      v-if="state.isLoading"
      class="no-results">
      <span>⏳</span>
      {{ t('loading') }}
    </p>
    <p
      v-if="!state.isLoading && state.advertisements.length === 0"
      class="no-results">
      {{ t('noResults') }}
    </p>

    <AdvertisementCard
      v-for="advertisement in state.advertisements"
      :key="getCardKey(advertisement)"
      :advertisement="advertisement" />

    <!-- sentinel that triggers infinite scroll -->
    <div
      ref="sentinel"
      class="sentinel"></div>
  </div>

  <nav
    :aria-label="t('browse')"
    class="browse">
    <template v-if="district">
      <NuxtLink :to="localizedPath(listingPath(), locale)">{{ t('allCity') }}</NuxtLink>
      <NuxtLink :to="localizedPath(listingPath(district), locale)">
        {{ t('allInDistrict', { district: districtLabel(district, locale) }) }}
      </NuxtLink>
      <NuxtLink
        v-for="rooms in roomsOptions"
        :key="rooms"
        :to="localizedPath(listingPath(district, rooms), locale)">
        {{
          t('roomsInDistrict', {
            district: districtLabel(district, locale),
            rooms: roomsLinkLabel(rooms, locale),
          })
        }}
      </NuxtLink>
    </template>
    <template v-else>
      <NuxtLink
        v-for="item in districts"
        :key="item.name"
        :to="localizedPath(listingPath(item.name), locale)">
        {{ districtLabel(item.name, locale) }} ({{ item.count }})
      </NuxtLink>
    </template>
  </nav>
</template>

<script setup lang="ts">
import { useInfiniteScroll } from '@vueuse/core'
import { onMounted, reactive, ref, watch } from 'vue'

import { NuxtLink } from '#components'
import { useI18n } from '#layers/core/app/i18n/useI18n'

import { districtLabel, listingPath, localizedPath } from '../../../shared/urls'
import { getCardKey } from '../../shared/advertisementFormat'
import AdvertisementCard from '../../shared/components/AdvertisementCard/AdvertisementCard.vue'
import FilterBar from './components/FilterBar/FilterBar.vue'
import { groupDistricts } from './groupDistricts'
import { listingPageSize } from './listingFilter'
import type { ListingDeps, ListingFilter, ListingInitialData } from './ListingPage.deps'
import { buildListingHeading, roomsLinkLabel } from './listingSeo'
import { listingMessages } from './listingSeo.i18n'

// The first page of flats comes with the route (it is rendered on the server); the rest loads as the
// visitor scrolls or changes the filter.
const props = defineProps<{
  deps: ListingDeps
  // The district of the address, when it has one: the page then links to its rooms pages.
  district: null | string
  filter: ListingFilter
  initial: ListingInitialData
  rooms: null | number
}>()

const roomsOptions = [1, 2, 3, 4]

const { locale, t } = useI18n(listingMessages)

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
const sentinel = ref<HTMLElement | null>(null)
const districts = groupDistricts(props.initial.areas)
const heading = buildListingHeading({ district: props.district, rooms: props.rooms }, locale.value)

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

onMounted(() => {
  useInfiniteScroll(sentinel.value, loadNextPage, { distance: 50 })
})
</script>

<style scoped>
#listings {
  padding: 12px 12px 80px;
}

.no-results {
  color: var(--text-muted);
  font-size: 14px;
  padding: 60px 20px;
  text-align: center;
}
.no-results span {
  display: block;
  font-size: 32px;
  margin-bottom: 12px;
}

.sentinel {
  height: 1px;
  margin-top: 10px;
}

.heading {
  color: var(--accent);
  font-family: 'Spectral', serif;
  font-size: 22px;
  font-style: italic;
  font-weight: 300;
  margin: 0 auto;
  max-width: 1200px;
  padding: 16px 16px 0;
}

.browse {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 0 auto;
  max-width: 1200px;
  padding: 0 16px 40px;
}
.browse a {
  color: var(--text-dim);
  font-size: 12px;
  text-decoration: none;
}
.browse a:hover {
  color: var(--accent);
}

.browse {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin: 0 auto;
  max-width: 1200px;
  padding: 0 16px 40px;
}
.browse a {
  color: var(--text-dim);
  font-size: 12px;
  text-decoration: none;
}
.browse a:hover {
  color: var(--accent);
}

@media (min-width: 640px) {
  #listings {
    display: grid;
    gap: 12px;
    grid-template-columns: 1fr 1fr;
    padding: 16px;
  }
  .no-results {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1024px) {
  #listings {
    grid-template-columns: 1fr 1fr 1fr;
    margin: 0 auto;
    max-width: 1200px;
  }
}
</style>
