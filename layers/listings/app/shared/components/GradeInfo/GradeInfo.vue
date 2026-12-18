<template>
  <details class="grade-info">
    <summary>
      <AppIcon name="info" />
      {{ t('summary') }}
    </summary>
    <div class="grade-info-body">
      <p>{{ t('how') }}</p>
      <ul>
        <li>{{ t('high') }}</li>
        <li>{{ t('good') }}</li>
        <li>{{ t('mid') }}</li>
      </ul>
      <p>{{ t('caveat') }}</p>
    </div>
  </details>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'
import AppIcon from '#layers/core/app/ui/components/AppIcon.vue'

const { t } = useI18n({
  en: {
    caveat:
      'The grade is automatic. It is less certain when the photos do not show the kitchen and the bathroom, and the card says so.',
    good: '4 and above: a basic finish.',
    high: '5 and above: a good finish; 6 is a designer finish.',
    how: 'An image model grades each photo of the flat on a scale up to 6. The kitchen and the bathroom count double, the other rooms once, the hallway half.',
    mid: '3 and above: a cosmetic finish.',
    summary: 'How is the renovation grade set?',
  },
  ru: {
    caveat:
      'Оценка автоматическая. Она менее надёжна, если на фото не видно кухню и ванную; карточка об этом сообщает.',
    good: 'От 4: базовый ремонт.',
    high: 'От 5: хороший ремонт; 6 — дизайнерский.',
    how: 'Модель распознавания изображений оценивает каждое фото квартиры по шкале до 6. Кухня и ванная учитываются дважды, остальные комнаты один раз, прихожая вполовину.',
    mid: 'От 3: косметический ремонт.',
    summary: 'Как ставится оценка ремонта?',
  },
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
.grade-info-body ul {
  padding-left: 18px;
}
</style>
