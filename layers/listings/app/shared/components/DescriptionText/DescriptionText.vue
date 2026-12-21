<template>
  <div class="description">
    <p
      ref="paragraph"
      class="description-text"
      :class="{ clamped: !full && !expanded }"
      :lang="language.code ?? undefined">
      {{ text }}
    </p>
    <div
      v-if="canToggle || translationUrl"
      class="description-actions">
      <button
        v-if="canToggle"
        :aria-expanded="expanded"
        class="description-action"
        type="button"
        @click="expanded = !expanded">
        {{ expanded ? t('less') : t('more') }}
      </button>
      <a
        v-if="translationUrl"
        class="description-action"
        :href="translationUrl"
        rel="noopener"
        target="_blank"
        :title="t('translateHint')">
        {{ t('translate') }}
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'

import { getDescriptionLanguage, getTranslationUrl } from '../../description'

const props = withDefaults(
  defineProps<{
    // The whole text with no clamp, as the page of the flat shows it.
    full?: boolean
    // The address of the page of the flat: a translation opens that page, Google reads it from there.
    pageUrl: string
    text: string
  }>(),
  { full: false },
)

const { locale, t } = useI18n({
  en: {
    less: 'Show less',
    more: 'Show more',
    translate: 'Translate',
    translateHint: 'Opens the page translated by Google in a new tab',
  },
  ka: {
    less: 'ნაკლების ჩვენება',
    more: 'მეტის ჩვენება',
    translate: 'თარგმნა',
    translateHint: 'გახსნის Google-ის მიერ თარგმნილ გვერდს ახალ ჩანართში',
  },
  ru: {
    less: 'Свернуть',
    more: 'Показать полностью',
    translate: 'Перевести',
    translateHint: 'Откроется страница с переводом Google в новой вкладке',
  },
})

const language = computed(() => getDescriptionLanguage(props.text))
const translationUrl = computed(() => getTranslationUrl(props.text, props.pageUrl, locale.value))

const paragraph = ref<HTMLElement | null>(null)
const expanded = ref(false)
// Whether the text is longer than its three lines: known in the browser only, after it is laid out.
const overflows = ref(false)
const canToggle = computed(() => !props.full && overflows.value)

function measure() {
  const element = paragraph.value
  if (element && !expanded.value) {
    overflows.value = element.scrollHeight > element.clientHeight + 1
  }
}

let observer: null | ResizeObserver = null

onMounted(() => {
  measure()
  // The width changes the number of lines: a phone turned around, a window resized.
  if (paragraph.value && typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure)
    observer.observe(paragraph.value)
  }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped>
.description-text {
  color: var(--text-dim);
  font-size: 13px;
  overflow-wrap: anywhere;
  white-space: pre-line;
}
.description-text.clamped {
  -webkit-box-orient: vertical;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}

.description-actions {
  display: flex;
  flex-wrap: wrap;
  font-size: 12.5px;
  gap: 4px 14px;
  margin-top: 4px;
}
.description-action {
  background: none;
  border: 0;
  color: var(--accent);
  cursor: pointer;
  font: inherit;
  padding: 0;
  text-decoration: none;
}
.description-action:hover {
  text-decoration: underline;
}
</style>
