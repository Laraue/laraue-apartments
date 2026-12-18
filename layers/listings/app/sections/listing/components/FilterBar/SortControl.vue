<template>
  <div class="sort">
    <label
      class="sort-label"
      for="sort-select">
      {{ t('sortBy') }}
    </label>
    <select
      id="sort-select"
      class="sort-select"
      :value="filter.sortBy"
      @change="changeOrdering">
      <option
        v-for="ordering in orderings"
        :key="ordering.value"
        :value="ordering.value">
        {{ t(ordering.key) }}
      </option>
    </select>
    <button
      :aria-label="`${t('reverseOrder')}: ${descending ? t('orderDescending') : t('orderAscending')}`"
      class="sort-direction"
      :title="t('reverseOrder')"
      type="button"
      @click="filter.sortOrder = descending ? 1 : 0">
      <AppIcon :name="descending ? 'sort-down' : 'sort-up'" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

import type { ListingFilter } from '../../ListingPage.deps'
import { filterMessages } from './FilterBar.i18n'
import { orderings } from './filterOptions'

// The order of the flats; the API sorts descending for 0 and ascending for 1.
const props = defineProps<{ filter: ListingFilter }>()

const { t } = useI18n(filterMessages)

const descending = computed(() => props.filter.sortOrder !== 1)

function changeOrdering(event: Event) {
  props.filter.sortBy = Number((event.target as HTMLSelectElement).value)
  props.filter.sortOrder = 0
}
</script>

<style scoped>
.sort {
  align-items: center;
  display: flex;
  gap: 8px;
}
.sort-label {
  color: var(--text-dim);
  font-size: 13px;
}
.sort-select {
  appearance: none;
  background: var(--surface)
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%235a5547' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E")
    no-repeat right 12px center;
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-sm);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  min-height: 40px;
  padding: 0 32px 0 12px;
}
.sort-direction {
  align-items: center;
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-sm);
  display: flex;
  height: 40px;
  justify-content: center;
  width: 40px;
}
.sort-direction:hover {
  border-color: var(--ink);
}
</style>
