<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <p>{{ t('about') }}</p>
      <p class="muted">{{ t('sources') }}</p>
      <p v-if="telegramBotUsername">
        <a
          :href="`https://t.me/${telegramBotUsername}`"
          rel="noopener"
          target="_blank">
          {{ t('bot') }}
        </a>
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useRuntimeConfig } from 'nuxt/app'

import { useI18n } from '../i18n/useI18n'

const telegramBotUsername = useRuntimeConfig().public.telegramBotUsername

const { t } = useI18n({
  en: {
    about:
      'Laraue Apartments lists flats for sale in Tbilisi and ranks them by the finish seen on their photos. The grade is set automatically by an image model, so treat it as a guide, not an inspection.',
    bot: 'Telegram bot: find a flat and hear about new ones',
    sources: 'Listings come from ss.ge and tbilisi-rent.ge; each card links to the original.',
  },
  ka: {
    about:
      'Laraue Apartments აჩვენებს თბილისში გასაყიდ ბინებს და ალაგებს მათ ფოტოებზე ხილული რემონტის ხარისხის მიხედვით. შეფასებას ავტომატურად აყენებს გამოსახულების მოდელი, ამიტომ ის ორიენტირად მიიჩნიეთ და არა დათვალიერების შედეგად.',
    bot: 'Telegram-ბოტი: ბინის შერჩევა და შეტყობინებები ახალი ბინების შესახებ',
    sources:
      'განცხადებები მოდის ss.ge-დან და tbilisi-rent.ge-დან; თითოეული ბარათი ორიგინალზე მიუთითებს.',
  },
  ru: {
    about:
      'Laraue Apartments показывает квартиры на продажу в Тбилиси и сортирует их по качеству ремонта на фото. Оценку ставит модель распознавания изображений автоматически, поэтому это ориентир, а не осмотр.',
    bot: 'Telegram-бот: подбор квартир и уведомления о новых',
    sources: 'Объявления взяты с ss.ge и tbilisi-rent.ge; каждая карточка ведёт на оригинал.',
  },
})
</script>

<style scoped>
.site-footer {
  background: var(--surface);
  border-top: 1px solid var(--border);
  margin-top: 40px;
}
.site-footer-inner {
  color: var(--text-dim);
  display: grid;
  font-size: 13px;
  gap: 6px;
  margin: 0 auto;
  max-width: 1240px;
  padding: 24px 16px 32px;
}
.muted {
  color: var(--text-muted);
}
</style>
