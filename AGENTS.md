# Working rules

- Never run `pnpm install`, `pnpm i`, or `pnpm add`; the user installs dependencies. Note that
  `pnpm <script>` can start an install when `package.json` changed; run tools with `pnpm exec` after
  you edit dependencies.
- Don't run any commands to run checks until I ask you to. If I ask you to run a full check, run
  `pnpm pre-commit`.
- The apartments API (Laraue.Apps.RealEstate) is not generated yet: its shapes are written by hand
  in `infrastructure/api/apartments.ts`. Change them only to follow the backend.
- Do not use the `in` operator for runtime checks or type narrowing. Use a typed discriminator,
  status field, or an explicit type-safe helper instead.
- Pages and components are independent: keep their types, deps, implementations, and helpers with
  their owner. Reusable components belong in `layers/core/app/ui/components`; shared constants
  belong in `layers/core/app/constants`. API mapping belongs in the owner's `.deps.impl.ts`. Do not
  import another page into a page.
- A component used by one parent belongs in that parent's `components/` directory, together with its
  types, deps, implementation, and tests. Promote it to the UI kit only when multiple independent
  parents use it; tests and deps wiring do not count as extra parents.
- Every dependency is an explicit import: Vue and Nuxt APIs, components, composables. Auto-imports
  are off. See `ARCHITECTURE.md`.
- User-facing text is English and Russian. Keep both in a typed message object (`useI18n`,
  `createTranslator`), never a literal string in a template or a language check in a component. Link
  with `localizedPath`. See "Languages" in `ARCHITECTURE.md`.
- Indexing rules of the site (APR-10): filters stay in the query string and the page keeps its
  canonical address and `noindex`; a district or rooms page with fewer than 10 flats is `noindex`;
  an unknown address answers 404 and a removed flat 410. Build page addresses only with
  `layers/listings/shared/urls.ts`, and set a page's head with `usePageSeo`. Do not add a page that
  breaks these rules.
