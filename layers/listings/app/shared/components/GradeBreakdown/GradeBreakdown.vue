<template>
  <section
    aria-labelledby="breakdown-title"
    class="breakdown">
    <h2
      id="breakdown-title"
      class="breakdown-title">
      <AiMark />
      {{ t('title') }}
      <InfoHint :label="t('more')">
        <span>
          {{ t('looked', { analyzed: tp('photo', breakdown.analyzed), graded: breakdown.graded }) }}
        </span>
        <GradeHelp />
      </InfoHint>
    </h2>

    <ul class="rows">
      <li
        v-for="row in breakdown.rows"
        :key="row.kind"
        class="row"
        :class="{ 'row-missing': row.average === null }">
        <span class="row-name">{{ getPhotoKindLabel(row.kind, locale) }}</span>
        <template v-if="row.average !== null">
          <span
            aria-hidden="true"
            class="bar">
            <span
              class="bar-fill"
              :class="`grade-${getGradeLevel(row.average)}`"
              :style="{ width: `${(row.average / maxRenovationRating) * 100}%` }"></span>
          </span>
          <span class="row-grade">{{ formatNumber(row.average, locale) }}</span>
          <span class="row-note">
            {{ tp('photo', row.photos) }} · {{ t(`weight${weightKey(row.weight)}`) }}
          </span>
        </template>
        <span
          v-else
          class="row-missing-note">
          {{ t('missing') }}
        </span>
      </li>
    </ul>

    <p class="breakdown-sure">{{ sureText }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

import { useI18n } from '#layers/core/app/i18n/useI18n'
import InfoHint from '#layers/core/app/ui/components/InfoHint.vue'

import type { Advertisement } from '../../advertisement'
import { RatingConfidence } from '../../advertisement'
import { formatNumber, getGradeLevel, maxRenovationRating } from '../../advertisementFormat'
import type { GradeBreakdown } from '../../gradeBreakdown'
import { getPhotoKindLabel } from '../../photoKinds'
import AiMark from '../AiMark/AiMark.vue'
import GradeHelp from '../GradeInfo/GradeHelp.vue'

// How the grade of one flat was reached: what the photo model saw, the mean grade of each kind of
// room and how much it counts, and how sure the grade is. The flat page only: the list does not
// carry what the model saw on each photo.
const props = defineProps<{
  advertisement: Advertisement
  breakdown: GradeBreakdown
}>()

const { locale, t, tp } = useI18n({
  en: {
    high: 'Both the kitchen and the bathroom were seen, so the grade is reliable.',
    looked: 'The model looked at {analyzed} and graded {graded} of them (rooms only).',
    low: 'Neither the kitchen nor the bathroom was seen, so the grade is a rough guess.',
    lowNotBuilt:
      'The description says the flat is not built yet, so the photos may be renderings and the grade is uncertain.',
    medium: 'Only the kitchen or only the bathroom was seen, so the grade is less certain.',
    missing: 'not in the photos',
    more: 'More information',
    none: 'No photo of a room could be graded, so the flat has no grade.',
    noneUnfinished:
      'The seller lists the flat as unfinished (a frame, under renovation or under construction). Such photos are often renderings, so the flat gets no grade.',
    photo: 'photo|photos',
    title: 'How the grade was made',
    weightDouble: '×2',
    weightHalf: '×½',
    weightOnce: '×1',
  },
  ka: {
    high: 'სამზარეულოც და სააბაზანოც ჩანდა, ამიტომ შეფასება საიმედოა.',
    looked: 'მოდელმა გადაათვალიერა {analyzed} და შეაფასა {graded} (მხოლოდ ოთახები).',
    low: 'არც სამზარეულო ჩანდა და არც სააბაზანო, ამიტომ შეფასება ძალიან მიახლოებითია.',
    lowNotBuilt:
      'აღწერაში წერია, რომ ბინა ჯერ არ არის აშენებული: ფოტოები შეიძლება ვიზუალიზაცია იყოს, შეფასება არაზუსტია.',
    medium: 'ჩანდა მხოლოდ სამზარეულო ან მხოლოდ სააბაზანო, ამიტომ შეფასება ნაკლებად საიმედოა.',
    missing: 'ფოტოებზე არ ჩანს',
    more: 'დეტალურად',
    none: 'ვერც ერთი ოთახის ფოტო ვერ შეფასდა, ამიტომ ბინას შეფასება არ აქვს.',
    noneUnfinished:
      'გამყიდველი მიუთითებს, რომ ბინა დაუმთავრებელია (კარკასი, რემონტის პროცესში ან მშენებარე). ასეთი ფოტოები ხშირად ვიზუალიზაციაა, ამიტომ შეფასება არ ისმება.',
    photo: 'ფოტო|ფოტო',
    title: 'როგორ ჩამოყალიბდა შეფასება',
    weightDouble: '×2',
    weightHalf: '×½',
    weightOnce: '×1',
  },
  ru: {
    high: 'Видны и кухня, и ванная, поэтому оценка надёжна.',
    looked: 'Модель просмотрела {analyzed} и оценила {graded} (только комнаты).',
    low: 'Не видны ни кухня, ни ванная, поэтому оценка очень приблизительная.',
    lowNotBuilt:
      'В описании сказано, что квартира ещё не достроена: фото могут быть визуализациями, оценка неточна.',
    medium: 'Видна только кухня или только ванная, поэтому оценка менее надёжна.',
    missing: 'нет на фото',
    more: 'Подробнее',
    none: 'Ни одну комнату на фото оценить не удалось, поэтому оценки у квартиры нет.',
    noneUnfinished:
      'Продавец указал, что квартира не достроена (каркас, ремонт или стройка). На таких фото часто визуализации, поэтому оценка не ставится.',
    photo: 'фото',
    title: 'Как сложилась оценка',
    weightDouble: '×2',
    weightHalf: '×½',
    weightOnce: '×1',
  },
})

// 2 → Double, 1 → Once, 0.5 → Half.
function weightKey(weight: number): 'Double' | 'Half' | 'Once' {
  return weight >= 2 ? 'Double' : weight >= 1 ? 'Once' : 'Half'
}

const sureText = computed(() => {
  const { advertisement } = props
  switch (advertisement.ratingConfidence) {
    case RatingConfidence.High:
      return t('high')
    case RatingConfidence.Medium:
      return t('medium')
    case RatingConfidence.Low:
      return advertisement.tags.includes('not_built_yet') ? t('lowNotBuilt') : t('low')
    default:
      // photos were graded but the flat was not: the seller says it is not finished
      return props.breakdown.graded > 0 ? t('noneUnfinished') : t('none')
  }
})
</script>

<style scoped>
.breakdown {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  display: grid;
  gap: 12px;
  margin-top: 16px;
  padding: 16px;
}

.breakdown-title {
  align-items: center;
  display: flex;
  font-size: 16px;
  gap: 8px;
}

.breakdown-sure {
  color: var(--text);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.45;
}

.rows {
  display: grid;
  gap: 10px;
  list-style: none;
}
.row {
  align-items: center;
  column-gap: 10px;
  display: grid;
  grid-template-columns: 84px 1fr 28px;
  row-gap: 2px;
}
.row-name {
  font-size: 13.5px;
  font-weight: 600;
}
.bar {
  background: var(--pill-bg);
  border-radius: 999px;
  display: block;
  height: 8px;
  overflow: hidden;
}
.bar-fill {
  background: var(--grade-colour);
  border-radius: 999px;
  display: block;
  height: 100%;
}
.row-grade {
  font-size: 14px;
  font-weight: 600;
  text-align: right;
}
.row-note {
  color: var(--text-muted);
  font-size: 12px;
  grid-column: 2 / -1;
}
.row-missing .row-name {
  color: var(--text-muted);
}
.row-missing-note {
  color: var(--text-muted);
  font-size: 13px;
  grid-column: 2 / -1;
}

.grade-high {
  --grade-colour: var(--grade-high);
}
.grade-good {
  --grade-colour: var(--grade-good);
}
.grade-mid {
  --grade-colour: var(--grade-mid);
}
.grade-low {
  --grade-colour: var(--grade-low);
}
</style>
