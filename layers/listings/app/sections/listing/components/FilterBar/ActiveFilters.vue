<template>
  <ul
    v-if="filters.length > 0"
    class="chips">
    <li
      v-for="item in filters"
      :key="item.id">
      <button
        :aria-label="t('removeFilter', { name: item.label })"
        class="chip"
        type="button"
        @click="emit('remove', item.id)">
        {{ item.label }}
        <AppIcon name="close" />
      </button>
    </li>
    <li>
      <button
        class="clear"
        type="button"
        @click="emit('clear')">
        {{ t('clearAll') }}
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

import type { ActiveFilter } from '../../activeFilters'
import { filterMessages } from './FilterBar.i18n'

defineProps<{ filters: ActiveFilter[] }>()

const emit = defineEmits<{
  clear: []
  remove: [id: string]
}>()

const { t } = useI18n(filterMessages)
</script>

<style scoped>
.chips {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  list-style: none;
}
.chip {
  align-items: center;
  background: var(--accent-soft);
  border: 1px solid transparent;
  border-radius: 999px;
  color: var(--text);
  display: inline-flex;
  font-size: 13px;
  gap: 6px;
  min-height: 34px;
  padding: 0 10px 0 12px;
}
.chip:hover {
  border-color: var(--accent);
}
.clear {
  background: none;
  border: 0;
  color: var(--accent);
  font-size: 13px;
  font-weight: 600;
  min-height: 34px;
  padding: 0 6px;
  text-decoration: underline;
}
</style>
