<template>
  <details class="grade-info">
    <summary>
      <AppIcon name="info" />
      {{ t('summary') }}
    </summary>
    <div class="grade-info-body">
      <GradeHelp />
    </div>
  </details>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

import GradeHelp from './GradeHelp.vue'

const { t } = useI18n({
  en: { summary: 'How is the renovation grade set?' },
  ka: { summary: 'როგორ დგინდება რემონტის შეფასება?' },
  ru: { summary: 'Как ставится оценка ремонта?' },
})
</script>

<style scoped>
.grade-info {
  color: var(--text-dim);
  font-size: 13px;
}
.grade-info summary {
  align-items: center;
  cursor: pointer;
  display: inline-flex;
  gap: 6px;
}
.grade-info summary:hover {
  color: var(--text);
}
.grade-info-body {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: grid;
  gap: 8px;
  margin-top: 8px;
  padding: 12px 14px;
}
</style>
