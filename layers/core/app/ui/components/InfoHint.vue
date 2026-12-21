<template>
  <span class="hint">
    <button
      ref="button"
      :aria-controls="open ? id : undefined"
      :aria-expanded="open"
      :aria-label="label"
      class="hint-button"
      type="button"
      @click="toggle"
      @pointerenter="onPointerEnter"
      @pointerleave="onPointerLeave">
      <slot name="trigger"><AppIcon name="info" /></slot>
    </button>
    <Teleport
      v-if="open"
      to="body">
      <div
        :id="id"
        ref="card"
        class="hint-card"
        :style="{ left: `${position.left}px`, top: `${position.top}px` }">
        <slot></slot>
      </div>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId } from 'vue'

import { getHintPosition } from '../hintPosition'
import AppIcon from './AppIcon.vue'

// A small "i" that shows a short explanation in a card next to it. A tap or a click opens and closes
// it; a mouse over the icon opens it too. A tap outside, Escape, a scroll or a resize close it. The
// card is drawn in the body at a fixed position, so a block with `overflow: hidden` (a flat card)
// does not cut it, and its place is kept inside the screen. The slot `trigger` replaces the "i"
// (a page can draw the button as something else, for example a tag).
defineProps<{
  // What a screen reader says for the button ("More information"): the page gives it in its language.
  label: string
}>()

const id = useId()
const open = ref(false)
// opened by a mouse over the icon: leaving closes it, a click keeps it open
let openedByHover = false
const position = ref({ left: 0, top: 0 })
const button = ref<HTMLButtonElement | null>(null)
const card = ref<HTMLDivElement | null>(null)

async function show() {
  open.value = true
  await nextTick()
  place()
  document.addEventListener('pointerdown', onOutsidePress)
  document.addEventListener('keydown', onKey)
  window.addEventListener('scroll', hide, { capture: true, passive: true })
  window.addEventListener('resize', hide)
}

function hide() {
  open.value = false
  openedByHover = false
  document.removeEventListener('pointerdown', onOutsidePress)
  document.removeEventListener('keydown', onKey)
  window.removeEventListener('scroll', hide, { capture: true })
  window.removeEventListener('resize', hide)
}

function toggle() {
  if (open.value && openedByHover) {
    openedByHover = false
  } else if (open.value) {
    hide()
  } else {
    void show()
  }
}

function place() {
  if (!button.value || !card.value) {
    return
  }
  const anchor = button.value.getBoundingClientRect()
  const box = card.value.getBoundingClientRect()
  position.value = getHintPosition(
    { height: anchor.height, left: anchor.left, top: anchor.top, width: anchor.width },
    { height: box.height, width: box.width },
    { height: window.innerHeight, width: window.innerWidth },
  )
}

// A mouse opens the card by hovering; a finger has no hover, and its tap is the click.
function onPointerEnter(event: PointerEvent) {
  if (event.pointerType === 'mouse' && !open.value) {
    openedByHover = true
    void show()
  }
}

function onPointerLeave(event: PointerEvent) {
  if (event.pointerType === 'mouse' && open.value && openedByHover) {
    hide()
  }
}

function onOutsidePress(event: PointerEvent) {
  const target = event.target as Node
  if (!button.value?.contains(target) && !card.value?.contains(target)) {
    hide()
  }
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    hide()
    button.value?.focus()
  }
}

onBeforeUnmount(hide)
</script>

<style scoped>
.hint {
  display: inline-flex;
  flex: none;
  height: 16px;
  vertical-align: middle;
}

.hint-button {
  align-items: center;
  background: none;
  border: 0;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  font-size: 16px;
  height: 16px;
  justify-content: center;
  padding: 0;
  position: relative;
  width: 16px;
}
.hint-button:hover,
.hint-button[aria-expanded='true'] {
  color: var(--accent);
}
/* 44 px is a comfortable target for a finger. */
.hint-button::after {
  content: '';
  inset: -12px;
  position: absolute;
}

.hint-card {
  background: var(--surface);
  border: 1px solid var(--border-hover);
  border-radius: var(--radius-sm);
  box-shadow: 0 6px 24px rgb(0 0 0 / 16%);
  color: var(--text);
  display: grid;
  font-size: 13px;
  font-weight: 400;
  gap: 8px;
  letter-spacing: normal;
  line-height: 1.45;
  max-width: min(300px, calc(100vw - 16px));
  padding: 10px 12px;
  position: fixed;
  text-align: left;
  text-transform: none;
  width: max-content;
  z-index: 100;
}
</style>
