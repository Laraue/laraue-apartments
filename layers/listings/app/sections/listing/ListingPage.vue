<template>
  <FilterBar
    :areas="state.areas"
    :filter="filter"
    :metro-stations="state.metroStations" />

  <div id="listings">
    <p
      v-if="state.isLoading"
      class="no-results">
      <span>⏳</span>
      Loading…
    </p>
    <p
      v-if="!state.isLoading && state.advertisements.length === 0"
      class="no-results">
      No results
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
</template>

<script setup lang="ts">
import { useInfiniteScroll } from '@vueuse/core'
import { onMounted, reactive, ref, watch } from 'vue'

import { getCardKey } from './advertisementFormat'
import AdvertisementCard from './components/AdvertisementCard/AdvertisementCard.vue'
import FilterBar from './components/FilterBar/FilterBar.vue'
import type { ListingQuery } from './listingFilter'
import { applyListingQuery, createListingFilter } from './listingFilter'
import type { Advertisement, Area, ListingDeps, MetroStationOption } from './ListingPage.deps'

const props = defineProps<{
  deps: ListingDeps
  query: ListingQuery
}>()

const perPage = 21

const state = reactive({
  advertisements: [] as Advertisement[],
  areas: [] as Area[],
  isLoading: false,
  lastLoadedOffset: null as null | number,
  lastPageLoaded: false,
  metroStations: [] as MetroStationOption[],
})

const filter = reactive(applyListingQuery(createListingFilter(), props.query))
const sentinel = ref<HTMLElement | null>(null)

async function appendNextPagesBatch() {
  try {
    state.isLoading = true
    const nextOffset = state.lastLoadedOffset === null ? 0 : state.lastLoadedOffset + 1
    const nextBatch = await props.deps.loadAdvertisements(filter, nextOffset, perPage)
    state.advertisements.push(...nextBatch)
    state.lastLoadedOffset = nextOffset
    if (nextBatch.length < perPage) {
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

try {
  const [areas, metroStations] = await Promise.all([
    props.deps.loadAreas(),
    props.deps.loadMetroStations(),
  ])
  state.areas = areas
  state.metroStations = metroStations.toSorted((a, b) => a.name.localeCompare(b.name))
} catch (error) {
  console.error(error)
}

await loadAdvertisements()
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
