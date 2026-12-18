# Frontend Architecture

## Core principle

A page in a layer's `app/pages` is a thin Nuxt integration point. It reads route parameters, creates
the API client and dependency implementations, passes them to a page section, and handles
navigation. It does not contain business rules, API-data mapping, or UI state.

The frontend is one Nuxt application and deployment. It has one product area and a layer for what
the pages share:

- `layers/listings/` — the product: the listing of Tbilisi flats ranked by the finish seen on their
  photos. District and flat pages are added here (APR-10).
- `layers/core/` — what the pages share: the root `app.vue`, the base styles and tokens, the UI kit
  and the texts about the site.

Nuxt registers the folders in `layers/` automatically. Import a layer's code through its alias,
`#layers/<name>/app/...` (the alias points to the layer's root); `~` is not used, because inside a
layer it points to the host instead. The product imports only itself and `#layers/core`; the
`architecture/import-boundaries` ESLint rule checks this.

## Ownership and directories

```text
layers/
  core/
    app/
      app.vue                    The root: renders the current page.
      assets/css/                Design tokens and the base page styles.
      constants/                 The title, description and links of the site.
      ui/components/             Generic UI kit: components that know no application domain.
    nuxt.config.ts               Viewport, fonts and the base styles.
  listings/
    app/
      pages/                     Routes: create dependencies and render a page section.
      sections/<page>/           A page and its private implementation.
    nuxt.config.ts
server/                          Host-level server code: plugins, the sitemap source (APR-12).
infrastructure/
  api/                           The transport to the apartments API and its shapes.
tools/eslint/                    The import-boundaries rule and its tests.
```

Each page section owns its implementation. Keep its components, composables, dependency contracts,
implementations, and tests together. Do not import another page's private components or helpers.
Move code with several consumers to the section's `shared/` directory, or to the UI kit when it
knows nothing about flats. Do not create a generic shared bucket.

The UI kit knows nothing about application domains. A page-specific helper stays next to its page. A
component gets a dependency contract when it needs external operations; ordinary child components do
not need empty contracts or factories.

Component styles are scoped and live with their owner. The design tokens (`--bg`, `--accent`, ...)
and the base page styles live in `layers/core/app/assets/css/main.css`. See `DESIGN.md`.

Computations such as price comparison, titles, date formatting and filter-to-request mapping are
plain functions with explicit inputs. Small composables adapt these functions to the framework only
when a genuinely shared UI concern needs it.

## Explicit imports

All dependencies use explicit imports, including UI-kit components, composables, utilities, Vue
APIs, Nuxt APIs (`nuxt/app`), and server helpers. Nuxt composable scanning, automatic import
injection, project component discovery, and Nitro auto-imports are disabled. Vue compiler macros
such as `defineProps` remain compiler syntax and need no imports.

Import project components and helpers from their files. `#components` is reserved for explicit
imports of Nuxt built-ins such as `NuxtLink` and `NuxtPage`. `#imports` is reserved for external
module exports, such as `useGtag` and the Nuxt i18n composables. Do not use either registry for
project code or resolve a component by its global name.

ESLint validates resolved local paths for static imports, re-exports, dynamic imports, and import
types. The same boundaries apply to aliases and relative paths. The product cannot be imported by
core; the UI kit cannot import anything but itself; server and infrastructure code cannot import the
client or the Nuxt runtime. Dynamic module paths must be literals so the rule can identify the
target. The rule and its regression cases live in `tools/eslint/`.

## Rendering

The app renders in the browser only (`ssr: false`) and is published as a static site, so a crawler
gets only the static head from `nuxt.config.ts`. Moving to server rendering, the URL tree and the
SEO rules are the work of APR-10; this file is updated with it. Until then do not add pages that
need server data to be indexable.

## Language and SEO

User-facing text is English and written in the components. APR-13 adds `@nuxtjs/i18n` locales with
`prefix_except_default` (English `/...`, Russian `/ru/...`), `useLocalePath` for internal links and
hreflang through `useLocaleHead`. Canonical, og tags and the title template come from
`nuxt-seo-utils`, structured data from `nuxt-schema-org` (APR-10, APR-11). Until the modules are
installed the page head comes from `useSeoMeta` in the page and from `nuxt.config.ts`.

## Data flow

```
route/page → page section → .deps.ts contract → .deps.impl.ts implementation → API
route/page ← navigation callback ← page section ← result/view model
```

## Page section structure

A typical page section contains:

- `<Feature>.vue` — UI and user flow.
- `<Feature>.deps.ts` — everything related to the dependency contract: external operations, their
  inputs, results, view models, and nested dependency contracts.
- `<Feature>.deps.impl.ts` — dependency implementations: API requests, data mapping, and composition
  of the dependency object.
- `<Feature>.types.ts` — optional public component types that are not part of the dependency
  contract. Keep local-only types in the component.
- `<Feature>.deps.impl.test.ts` — a unit test for mapping and response handling when an
  implementation contains meaningful transformation or branching.
- Plain helper modules next to the component (`advertisementFormat.ts`, `listingFilter.ts`) with
  their own tests.

A nested component lives in its parent's `components/` directory, in a PascalCase directory of its
own (`components/FilterBar/FilterBar.vue`). Its direct child components live in its own
`components/` directory. Nested components receive data as props and may edit an object their parent
owns in place (the filter), when the parent watches it.

## Component code conventions

Each Vue component that has mutable UI state keeps it in one `reactive` object named `state`.
Computed values, template refs, model refs, and refs returned by composables are not component-owned
mutable state and remain separate.

Separate logical groups of top-level declarations, functions, watchers, and style rules with blank
lines. Keep lines that form one declaration or one control-flow block together.

## Contracts and API boundary

Components do not know about the API client, URLs, DTOs, or HTTP details. They receive functions
through `deps` and work with their own inputs and view models.

`.deps.impl.ts` files form the API boundary. They send requests through
`infrastructure/api/apartments.ts`, map the API shapes to the view models described by the
dependency contract (dropping what the page does not show), and build the request from what the
visitor chose (for example prices typed in thousands become dollars). The transport in
`infrastructure/api/apartmentsClient.ts` is created from the base address in the runtime config.

## Adding a page section

1. Create the root page section component and describe the page UI there.
2. Define only required external operations and all dependency-related types in `<Feature>.deps.ts`.
3. Implement the operations and map API data in `<Feature>.deps.impl.ts`.
4. Add a thin Nuxt page in `layers/listings/app/pages`: route values, the API client, dependency
   creation, SEO tags. Import Nuxt APIs from `nuxt/app` explicitly.
5. Add a unit test next to a dependency implementation when it maps API data, handles multiple
   response paths, or normalizes values. TypeScript cannot verify semantic mapping such as a wrong
   fallback, a unit conversion or a filtered item. Skip a unit test for trivial passthrough
   implementations.

Tests stay next to the code they cover. When moving code between layers or into `server/` or
`infrastructure/`, keep its tests included in `vitest.config.ts` and `tsconfig.test.json`, and
update relative fixture paths. Component tests (a Nuxt or browser environment) are not set up yet;
add the project to `vitest.config.ts` when the first one is needed.
