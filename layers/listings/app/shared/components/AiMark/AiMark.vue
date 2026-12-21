<template>
  <span
    class="ai-mark"
    :title="t('hint')">
    {{ t('text') }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'

// Marks a fact that a model found (the renovation grade, the tags of a description), so a visitor
// can tell it from the data the seller typed in. The mark is the same everywhere.
const { t } = useI18n({
  en: {
    hint: 'Found by a model. It can be wrong.',
    text: 'AI',
  },
  ka: {
    hint: 'ნაპოვნია მოდელის მიერ. მას შეუძლია შეცდომა.',
    text: 'AI',
  },
  ru: {
    hint: 'Найдено моделью. Она может ошибаться.',
    text: 'ИИ',
  },
})
</script>

<style scoped>
.ai-mark {
  background: var(--pill-bg);
  border-radius: 4px;
  color: var(--text-dim);
  cursor: help;
  display: inline-block;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1;
  padding: 3px 5px;
  text-transform: none;
}
</style>
