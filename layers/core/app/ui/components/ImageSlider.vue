<template>
  <div
    class="img-slider"
    role="group">
    <img
      v-for="(image, i) in images"
      :key="i"
      :alt="i === active ? alt : ''"
      :class="{ active: i === active }"
      :loading="i === 0 ? 'eager' : 'lazy'"
      :src="image.url" />
    <template v-if="images.length > 1">
      <div class="img-nav">
        <span
          v-for="(image, i) in images"
          :key="i"
          class="img-dot"
          :class="{ active: i === active }"></span>
      </div>
      <button
        :aria-label="previousLabel"
        class="img-btn prev"
        type="button"
        @click="previous">
        <AppIcon name="chevron-left" />
      </button>
      <button
        :aria-label="nextLabel"
        class="img-btn next"
        type="button"
        @click="next">
        <AppIcon name="chevron-right" />
      </button>
    </template>
    <div class="img-badges">
      <slot></slot>
    </div>
    <span
      v-if="captions?.[active]"
      class="img-caption">
      {{ captions[active] }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import AppIcon from './AppIcon.vue'

interface Image {
  url: string
}

const props = defineProps<{
  alt: string
  // A short text for each image, shown in the corner while the image is in front; null for none.
  captions?: (null | string)[]
  images: Image[]
  nextLabel: string
  previousLabel: string
}>()

const active = ref(0)

const next = () => {
  active.value = props.images.length > active.value + 1 ? active.value + 1 : 0
}

const previous = () => {
  active.value = active.value - 1 >= 0 ? active.value - 1 : props.images.length - 1
}
</script>

<style scoped>
.img-slider {
  aspect-ratio: 4 / 3;
  background: var(--pill-bg);
  overflow: hidden;
  position: relative;
}
.img-slider img {
  height: 100%;
  object-fit: cover;
  opacity: 0;
  pointer-events: none;
  position: absolute;
  transition: opacity 0.3s;
  width: 100%;
}
.img-slider img.active {
  opacity: 1;
}

.img-nav {
  bottom: 10px;
  display: flex;
  gap: 5px;
  justify-content: center;
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
}
.img-dot {
  background: rgb(255 255 255 / 55%);
  border-radius: 50%;
  box-shadow: 0 0 2px rgb(0 0 0 / 40%);
  height: 6px;
  width: 6px;
}
.img-dot.active {
  background: #fff;
}

/* 40 px is a comfortable target for a finger. */
.img-btn {
  align-items: center;
  background: rgb(255 255 255 / 92%);
  border: 0;
  border-radius: 50%;
  box-shadow: 0 1px 4px rgb(0 0 0 / 25%);
  color: var(--text);
  display: flex;
  font-size: 18px;
  height: 40px;
  justify-content: center;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
}
.img-btn.prev {
  left: 8px;
}
.img-btn.next {
  right: 8px;
}

.img-caption {
  background: rgb(0 0 0 / 62%);
  border-radius: 6px;
  bottom: 24px;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  left: 10px;
  padding: 3px 8px;
  pointer-events: none;
  position: absolute;
}

.img-badges {
  display: flex;
  gap: 6px;
  left: 10px;
  position: absolute;
  top: 10px;
}
</style>
