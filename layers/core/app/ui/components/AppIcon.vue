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
  | 'blank-page'
  | 'building'
  | 'calendar'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'clock'
  | 'close'
  | 'coin-plus'
  | 'external'
  | 'filter'
  | 'hard-hat'
  | 'info'
  | 'key'
  | 'metro'
  | 'paint-roller'
  | 'pin'
  | 'price'
  | 'price-tag'
  | 'shop'
  | 'sofa'
  | 'sort-down'
  | 'sort-up'
  | 'subway'
  | 'trend-down'
  | 'trend-up'
  | 'user'
  | 'warning'

defineProps<{ name: IconName }>()

const paths: Record<IconName, string[]> = {
  area: ['M4 4h16v16H4z', 'M4 9h5', 'M9 4v5'],
  bed: ['M3 18v-8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8', 'M3 15h18', 'M7 11h4'],
  'blank-page': ['M6 3h8l4 4v14H6z', 'M14 3v4h4'],
  building: ['M5 21V4h9v17', 'M14 9h5v12', 'M3 21h18', 'M8 8h3', 'M8 12h3', 'M8 16h3'],
  calendar: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v4', 'M16 3v4'],
  check: ['M5 12l5 5L20 7'],
  'chevron-left': ['M15 6l-6 6 6 6'],
  'chevron-right': ['M9 6l6 6-6 6'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 7v5l3 2'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  'coin-plus': ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M12 8v8', 'M8 12h8'],
  external: ['M14 4h6v6', 'M20 4l-9 9', 'M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
  filter: ['M4 6h16', 'M7 12h10', 'M10 18h4'],
  'hard-hat': ['M5 16a7 7 0 0 1 14 0', 'M3 16h18v3H3z', 'M12 9v7'],
  info: ['M12 8h.01', 'M11 12h1v5h1', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
  key: ['M8 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M11 12h9', 'M17 12v3', 'M20 12v2'],
  metro: ['M5 18L9 6l3 7 3-7 4 12'],
  'paint-roller': ['M5 4h12v5H5z', 'M17 6.5h2V11h-7v3', 'M10 14h4v6h-4z'],
  pin: [
    'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z',
    'M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  ],
  price: [
    'M12 3v18',
    'M16 7.5c-.6-1.2-2-2-4-2-2.4 0-4 1.2-4 3s1.6 2.6 4 3 4 1.2 4 3-1.6 3-4 3c-2 0-3.4-.8-4-2',
  ],
  'price-tag': ['M3 4h8l10 10-7 7L4 11z', 'M7.5 8h.01'],
  shop: ['M4 10v10h16V10', 'M3 10l2-6h14l2 6z', 'M10 20v-6h4v6'],
  sofa: [
    'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3',
    'M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3z',
    'M6 18v2',
    'M18 18v2',
  ],
  'sort-down': ['M12 5v14', 'M6 13l6 6 6-6'],
  'sort-up': ['M12 19V5', 'M6 11l6-6 6 6'],
  subway: [
    'M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2z',
    'M5 11h14',
    'M9 15h.01',
    'M15 15h.01',
    'M8 18l-2 3',
    'M16 18l2 3',
  ],
  'trend-down': ['M3 7l6 6 4-4 8 8', 'M21 11v6h-6'],
  'trend-up': ['M3 17l6-6 4 4 8-8', 'M21 13V7h-6'],
  user: ['M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M4 20a8 8 0 0 1 16 0'],
  warning: ['M12 4L3 20h18L12 4z', 'M12 10v4', 'M12 17h.01'],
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
