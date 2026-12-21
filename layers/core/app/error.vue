<template>
  <SiteHeader />
  <main class="error">
    <h1>{{ title }}</h1>
    <p>{{ message }}</p>
    <NuxtLink
      :to="localePath('/tbilisi')"
      @click="clearError()">
      {{ t('home') }}
    </NuxtLink>
  </main>
</template>

<script setup lang="ts">
import { clearError, useSeoMeta } from 'nuxt/app'

import { NuxtLink } from '#components'
import { useLocalePath } from '#imports'
import { useI18n } from '#layers/core/app/i18n/useI18n'
import SiteHeader from '#layers/core/app/shell/SiteHeader.vue'

const props = defineProps<{
  error: { statusCode: number; statusMessage?: string }
}>()

const localePath = useLocalePath()
const { t } = useI18n({
  en: {
    goneMessage: 'This flat is not for sale any more.',
    goneTitle: 'Flat removed',
    home: 'All Tbilisi flats',
    missingMessage: 'There is no such page.',
    missingTitle: 'Page not found',
    otherMessage: 'Try again in a minute.',
    otherTitle: 'Something went wrong',
  },
  ka: {
    goneMessage: 'ეს ბინა აღარ იყიდება.',
    goneTitle: 'ბინა ამოღებულია',
    home: 'თბილისის ყველა ბინა',
    missingMessage: 'ასეთი გვერდი არ არსებობს.',
    missingTitle: 'გვერდი ვერ მოიძებნა',
    otherMessage: 'სცადეთ ერთ წუთში.',
    otherTitle: 'რაღაც არასწორად წავიდა',
  },
  ru: {
    goneMessage: 'Эта квартира больше не продаётся.',
    goneTitle: 'Квартира снята с продажи',
    home: 'Все квартиры в Тбилиси',
    missingMessage: 'Такой страницы нет.',
    missingTitle: 'Страница не найдена',
    otherMessage: 'Попробуйте ещё раз через минуту.',
    otherTitle: 'Что-то пошло не так',
  },
})

// 410: the flat was for sale and is removed; 404: there is no such page.
const texts = {
  404: { message: t('missingMessage'), title: t('missingTitle') },
  410: { message: t('goneMessage'), title: t('goneTitle') },
} as Record<number, { message: string; title: string }>
const { message, title } = texts[props.error.statusCode] ?? {
  message: t('otherMessage'),
  title: t('otherTitle'),
}

useSeoMeta({ robots: 'noindex', title })
</script>

<style scoped>
.error {
  color: var(--text-dim);
  padding: 80px 20px;
  text-align: center;
}
.error h1 {
  color: var(--text);
  font-family: 'Spectral', 'Noto Serif Georgian', serif;
  font-size: 24px;
  font-weight: 500;
  margin-bottom: 12px;
}
.error p {
  font-size: 14px;
  margin-bottom: 20px;
}
.error a {
  color: var(--accent);
  font-size: 13px;
}
</style>
