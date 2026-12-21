<template>
  <div class="grade-help">
    <p>{{ t('how') }}</p>
    <ul>
      <li>{{ t('high') }}</li>
      <li>{{ t('good') }}</li>
      <li>{{ t('mid') }}</li>
    </ul>
    <p>{{ t('caveat') }}</p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from '#layers/core/app/i18n/useI18n'

// How the renovation grade is set: the text of the grade help, shown in a fold-out or in a hint.
const { t } = useI18n({
  en: {
    caveat:
      'The grade is automatic. It is less certain when the photos do not show the kitchen and the bathroom, and the card says so.',
    good: '4 and above: a basic finish.',
    high: '5 and above: a good finish; 6 is a designer finish.',
    how: 'An image model grades each photo of the flat on a scale up to 6. The kitchen and the bathroom count double, the other rooms once, the hallway half.',
    mid: '3 and above: a cosmetic finish.',
  },
  ka: {
    caveat:
      'შეფასება ავტომატურია. ის ნაკლებად საიმედოა, როცა ფოტოებზე არ ჩანს სამზარეულო და სააბაზანო, და ბარათზე ეს წერია.',
    good: '4 და მეტი: საბაზისო რემონტი.',
    high: '5 და მეტი: კარგი რემონტი; 6 არის დიზაინერული რემონტი.',
    how: 'გამოსახულების მოდელი ბინის თითოეულ ფოტოს აფასებს 6-ბალიან სკალაზე. სამზარეულო და სააბაზანო ორმაგად ითვლება, დანარჩენი ოთახები — ერთხელ, შესასვლელი — ნახევრად.',
    mid: '3 და მეტი: კოსმეტიკური რემონტი.',
  },
  ru: {
    caveat:
      'Оценка автоматическая. Она менее надёжна, если на фото не видно кухню и ванную; карточка об этом сообщает.',
    good: 'От 4: базовый ремонт.',
    high: 'От 5: хороший ремонт; 6 — дизайнерский.',
    how: 'Модель распознавания изображений оценивает каждое фото квартиры по шкале до 6. Кухня и ванная учитываются дважды, остальные комнаты один раз, прихожая вполовину.',
    mid: 'От 3: косметический ремонт.',
  },
})
</script>

<style scoped>
.grade-help {
  display: grid;
  gap: 8px;
}
.grade-help ul {
  padding-left: 18px;
}
</style>
