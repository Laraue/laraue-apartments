<template>
  <svg
    aria-hidden="true"
    class="icon"
    fill="none"
    focusable="false"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    stroke-width="2"
    viewBox="0 0 24 24">
    <path
      v-for="(path, index) in paths[name]"
      :key="index"
      :d="path" />
  </svg>
</template>

<script setup lang="ts">
// A small set of outline icons (24x24, drawn with the text colour), instead of emoji that look
// different on every device.
export type IconName =
  | 'area'
  | 'bed'
  | 'building'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'external'
  | 'filter'
  | 'info'
  | 'metro'
  | 'pin'
  | 'price'
  | 'sort-down'
  | 'sort-up'

defineProps<{ name: IconName }>()

const paths: Record<IconName, string[]> = {
  area: ['M4 4h16v16H4z', 'M4 9h5', 'M9 4v5'],
  bed: ['M3 18v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8', 'M3 15h18', 'M7 11h4'],
  building: ['M5 21V4h9v17', 'M14 9h5v12', 'M3 21h18', 'M8 8h3', 'M8 12h3', 'M8 16h3'],
  check: ['M5 12l5 5L20 7'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  filter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
  info: ['M12 8h.01', 'M11 12h1v5h1', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
  metro: ['M5 18L9 6l3 7 3-7 4 12'],
  pin: [
    'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z',
    'M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  ],
  price: [
    'M12 3v18',
    'M16 7.5c-.6-1.2-2-2-4-2-2.4 0-4 1.2-4 3s1.6 2.6 4 3 4 1.2 4 3-1.6 3-4 3c-2 0-3.4-.8-4-2',
  ],
  'sort-down': ['M12 5v14', 'M6 13l6 6 6-6'],
  'sort-up': ['M12 19V5', 'M6 11l6-6 6 6'],
}
</script>

<style scoped>
.icon {
  flex: none;
  height: 1.1em;
  vertical-align: -0.15em;
  width: 1.1em;
}
</style>
