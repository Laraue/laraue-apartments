# Frontend Architecture

## Core principle

A page in a layer's `app/pages` is a thin Nuxt integration point. It reads route parameters, creates
the API client and dependency implementations, passes them to a page section, and handles
navigation. It does not contain business rules, API-data mapping, or UI state.

The frontend is one Nuxt application and deployment. It has one product area and a layer for what
the pages share:

- `layers/listings/` — the product: the listing of Tbilisi flats ranked by the finish seen on their
  photos, its district and rooms pages, and the page of a single flat.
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
      error.vue                  The 404 and error page (noindex).
      seo/                       What a page tells search engines: head tags and `usePageSeo`.
      ui/components/             Generic UI kit: components that know no application domain.
    nuxt.config.ts               Viewport, fonts and the base styles.
  listings/
    app/
      pages/                     Routes: create dependencies and render a page section.
      sections/<page>/           A page and its private implementation (listing, flat).
      shared/                    What both pages use: the flat view model, formatting, the flat card.
    shared/                      Page addresses (`urls.ts`): no Vue and no Nuxt, the server uses it too.
    nuxt.config.ts
server/
  routes/                        `/sitemap.xml` and `/robots.txt`.
  utils/                         Building the sitemap.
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
core; the UI kit cannot import anything but itself; server, infrastructure and
`layers/listings/shared` code cannot import the client or the Nuxt runtime. Dynamic module paths
must be literals so the rule can identify the target. The rule and its regression cases live in
`tools/eslint/`.

## Rendering

The app renders on the server (`ssr: true`) and is deployed as the Nitro server in a container, as
Laraue Boards is. The first page of flats is loaded on the server with `useAsyncData`, so a crawler
gets the flats, the heading, the links and the head tags in the HTML; later pages load in the
browser as the visitor scrolls. In a container the server reaches the API through
`NUXT_APARTMENTS_SERVER_BASE_ADDRESS`, while the browser uses the public address.

### Addresses

| Address                        | Page                                                              |
| ------------------------------ | ----------------------------------------------------------------- |
| `/`, `/ru`, `/ka`              | 301 to `/tbilisi`, `/ru/tbilisi`, `/ka/tbilisi`                   |
| `/ru/...`, `/ka/...`           | The same pages in Russian and Georgian (see Languages)            |
| `/tbilisi`                     | All flats                                                         |
| `/tbilisi/{district}`          | A district (slug from the district name, `urls.ts`)               |
| `/tbilisi/{district}/{n}-room` | Rooms in a district (`1-room`, `2-room`, `3-room`, `4-plus-room`) |
| `/flat/{id}-{description}`     | A flat; a wrong description is redirected (301)                   |
| `/sitemap.xml`, `/robots.txt`  | Server routes (see Sitemap below)                                 |

### Look and layout

The site is light only. The colours are tokens in `layers/core/app/assets/css/main.css`; a component
uses a token, never a colour of its own (the only literals are white on image overlays). Every text
colour passes WCAG AA (4.5:1) on `--bg` and `--card`; check a new one before using it. The
renovation grade has four levels (`getGradeLevel`), each with its own token and a tint made with
`color-mix`.

The listing page (`ListingPage.vue`) is a column of filters (`FilterBar.vue`) and the flats on a
wide screen (1024 px), and on a phone the filters are a sheet opened by a "Filters (n)" button. The
chips (`ActiveFilters.vue`, `activeFilters.ts`) show what is set and remove it. More flats load with
a "Show more" button, not by scrolling, so the footer and the district links are reachable. The API
gives no total, so the count is exact when every page is loaded, the city's total when nothing is
filtered, and "N+" otherwise. Controls are real `button`s and labelled fields; icons are
`AppIcon.vue` (no emoji); the viewport can be zoomed.

### Languages

The site is in English (`/...`), Russian (`/ru/...`) and Georgian (`/ka/...`), by `@nuxtjs/i18n`
with `prefix_except_default`. The language comes from the address only: there is no redirect by the
browser's language, so a crawler or a shared link always gets the same page; the header has an EN |
RU | KA switch (`layers/core/app/i18n/LanguageSwitch.vue`). Slugs are the same in all languages;
Russian pages show the district names as the data has them (Russian), English and Georgian pages a
transliteration (`districtLabel(name, locale)`), since the data has no Georgian names yet. Georgian
has two plural forms, as English, and its numbers and dates use `ka-GE`; the Georgian pages load
Noto Sans and Serif Georgian next to the site fonts.

Every text lives in a typed message object next to the code that uses it (`*.i18n.ts`, or inline in
a small component) and is read with `useI18n(messages)` (components) or `createTranslator` (pure
functions, which take the `locale` as an argument). Both languages and every key are required by the
types; plurals use `Intl.PluralRules`. Numbers, money and dates go through `advertisementFormat.ts`
with the locale. Internal links are written with `localizedPath(path, locale)` (`urls.ts`). Listing
text from the source stays as it is.

Addresses have no trailing slash. An unknown district, an unknown rooms segment or an unknown flat
id answers 404 with `error.vue`. A flat that was shown and is removed answers 410 (the API answers
410, the page throws it): the same page with the text "This flat is not for sale any more",
`noindex`. The API answers 204 or 404 for an id it never showed; the client reads the status
(`getWithStatus`), since 410 is data here and not a failure.

### Sitemap

`/sitemap.xml` is an index of `/sitemap-pages.xml` (the city and the districts with enough flats)
and `/sitemap-flats.xml?page=n`, one file for each 10,000 shown flats, with `lastmod` from the
flat's `updatedAt`. The flats come from `GET advertisements/sitemap`, ordered by id, so a flat keeps
its file while newer ones are added after it. Each file is built from the same cached list (one
hour); the addresses come from `urls.ts`, as on the pages. `robots.txt` points to the index. Every
page is listed in English, Russian (`/ru/...`) and Georgian (`/ka/...`), each `<url>` with
`xhtml:link` alternates for `en`, `ru`, `ka` and `x-default`, so a flat file holds 30,000 addresses
(the limit is 50,000). A removed flat leaves the sitemap with the next refresh.

### Indexing

- Filters stay in the query string. A page with a query has the canonical address of the page
  without it and is `noindex, follow`.
- A district or rooms page with fewer than `minIndexableFlats` (10) flats on its first page is
  `noindex`. The sitemap lists the city and the districts with that many flats.
- Each page sets its title, description, canonical address, og and Twitter tags with `usePageSeo`
  (`layers/core/app/seo`); the text is built by a plain function (`listingSeo.ts`, `flatSeo.ts`). A
  page without a photo of its own shows `public/og-image.png` (1200x630, source in
  `tools/og-image/`).
- Structured data (JSON-LD, `seo/jsonLd.ts`) is built by the same functions and written into the
  head: `WebSite` (city page), `BreadcrumbList` and `ItemList` on the listings, `BreadcrumbList` and
  `Product` with an `Offer` on a flat. No ratings or reviews are written: the site has none.
- Dates are formatted in the page's language and the UTC zone, so the server and the browser write
  the same text.
- Every page has a canonical address in its own language and `hreflang` links for `en`, `ru`, `ka`
  and `x-default` (the English page); `og:locale` and `inLanguage` follow the language.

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
