<template>
  <div class="img-slider">
    <img
      v-for="(image, i) in images"
      :key="i"
      alt=""
      :class="{ active: i === active }"
      loading="lazy"
      :src="image.url" />
    <div class="img-nav">
      <span
        v-for="(image, i) in images"
        :key="i"
        class="img-dot"
        :class="{ active: i === active }"></span>
    </div>
    <button
      class="img-btn prev"
      @click="previous">
      ‹
    </button>
    <button
      class="img-btn next"
      @click="next">
      ›
    </button>
    <div class="img-badges">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface Image {
  url: string
}

const props = defineProps<{
  images: Image[]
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
/* Image slider */
.img-slider {
  background: #111;
  height: 200px;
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
  bottom: 8px;
  display: flex;
  gap: 4px;
  justify-content: center;
  left: 0;
  position: absolute;
  right: 0;
  z-index: 2;
}
.img-dot {
  background: rgba(255, 255, 255, 0.35);
  border-radius: 50%;
  cursor: pointer;
  height: 5px;
  transition: background 0.2s;
  width: 5px;
}
.img-dot.active {
  background: rgba(255, 255, 255, 0.9);
}

.img-btn {
  align-items: center;
  background: rgba(0, 0, 0, 0.45);
  border: none;
  border-radius: 50%;
  color: #fff;
  cursor: pointer;
  display: flex;
  font-size: 14px;
  height: 32px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  transition: opacity 0.2s;
  width: 32px;
  z-index: 2;
}
.img-slider:hover .img-btn {
  opacity: 1;
}
/* a touch screen has no hover */
@media (hover: none) {
  .img-btn {
    opacity: 1;
  }
}
.img-btn.prev {
  left: 8px;
}
.img-btn.next {
  right: 8px;
}

/* Badges on image */
.img-badges {
  display: flex;
  gap: 4px;
  left: 8px;
  position: absolute;
  top: 8px;
  z-index: 2;
}
</style>
