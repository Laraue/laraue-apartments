import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import tsParser from '@typescript-eslint/parser'
import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'

import rule from './import-boundaries.mjs'

RuleTester.describe = describe
RuleTester.it = it

const root = fileURLToPath(new URL('../../', import.meta.url))
const listings = resolve(root, 'layers/listings/app/example.ts')
const common = resolve(root, 'layers/core/app/constants/example.ts')
const ui = resolve(root, 'layers/core/app/ui/components/example.ts')
const infrastructure = resolve(root, 'infrastructure/api/example.ts')
const server = resolve(root, 'server/plugins/example.ts')
const contracts = resolve(root, 'layers/listings/shared/example.ts')
const boundary = [{ messageId: 'boundary' }]

new RuleTester({ languageOptions: { parser: tsParser } }).run('import-boundaries', rule, {
  invalid: [
    {
      code: "import type { Advertisement } from '#layers/listings/app/Advertisement'",
      errors: boundary,
      filename: common,
    },
    {
      code: "import Page from '../../listings/app/Page.vue'",
      errors: boundary,
      filename: ui,
    },
    {
      code: "import type { Locale } from '#layers/core/app/constants/links'",
      errors: boundary,
      filename: ui,
    },
    { code: "export * from '@@/layers/listings/app/Page'", errors: boundary, filename: common },
    {
      code: "const page = import('#layers/listings/app/Page.vue')",
      errors: boundary,
      filename: ui,
    },
    {
      code: "import { useRuntimeConfig } from 'nuxt/app'",
      errors: boundary,
      filename: infrastructure,
    },
    { code: "import { useState } from '#app'", errors: boundary, filename: server },
    {
      code: "import page from '#layers/listings/app/Page'",
      errors: boundary,
      filename: infrastructure,
    },
    {
      code: "import { flatPath } from '#layers/listings/app/shared/advertisement'",
      errors: boundary,
      filename: server,
    },
    {
      code: "import { useRuntimeConfig } from 'nuxt/app'",
      errors: boundary,
      filename: contracts,
    },
    {
      code: "import { createApartmentsApi } from '#infrastructure/api/apartments'",
      errors: boundary,
      filename: contracts,
    },
    {
      code: 'const page = import(pagePath)',
      errors: [{ messageId: 'dynamic' }],
      filename: listings,
    },
    {
      code: "import { useSeoMeta } from '#imports'",
      errors: [{ messageId: 'registry' }],
      filename: listings,
    },
    {
      code: "import { ListingPage } from '#components'",
      errors: [{ messageId: 'registry' }],
      filename: listings,
    },
    {
      code: "import * as components from '#components'",
      errors: [{ messageId: 'registry' }],
      filename: listings,
    },
    {
      code: "import { useLocalePath } from '#imports'",
      errors: [{ messageId: 'registry' }],
      filename: ui,
    },
    {
      code: "const Page = resolveComponent('ListingPage')",
      errors: [{ messageId: 'registry' }],
      filename: listings,
    },
  ],
  valid: [
    {
      code: "import Slider from '#layers/core/app/ui/components/ImageSlider.vue'",
      filename: listings,
    },
    { code: "import { siteName } from '#layers/core/app/constants/site'", filename: listings },
    {
      code: "import { createApartmentsApi } from '#infrastructure/api/apartments'",
      filename: listings,
    },
    { code: "import { useLocalePath } from '#imports'", filename: listings },
    { code: "import { useGtag } from '#imports'", filename: common },
    { code: "import Button from '../components/ImageSlider.vue'", filename: ui },
    { code: "import { NuxtPage } from '#components'", filename: ui },
    {
      code: "import { createApartmentsApi } from '#infrastructure/api/apartments'",
      filename: server,
    },
    { code: "const issue = import('./sections/listing/ListingPage.vue')", filename: listings },
    { code: "import { flatPath } from '#layers/listings/shared/urls'", filename: listings },
    { code: "import { districtSlug } from '#layers/listings/shared/urls'", filename: server },
    { code: "import { toSlug } from './urls'", filename: contracts },
  ],
})
