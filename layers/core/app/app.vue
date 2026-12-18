<template>
  <SiteHeader />
  <NuxtPage />
  <SiteFooter />
</template>

<script setup lang="ts">
import { NuxtPage } from '#components'

import SiteFooter from './shell/SiteFooter.vue'
import SiteHeader from './shell/SiteHeader.vue'
</script>
