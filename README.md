# Laraue Apartments (Frontend)

Tbilisi flats for sale, ranked by the finish seen on their photos, with the price compared to
similar flats. Live at <https://apartments.laraue.com>. The data, the crawlers and the AI grade come
from the backend, [Laraue.Apps.RealEstate](https://github.com/Laraue/Laraue.Apps.RealEstate); this
repository is the website.

Nuxt 4, Vue 3, TypeScript. The structure and the rules are in [ARCHITECTURE.md](ARCHITECTURE.md),
the look in [DESIGN.md](DESIGN.md), the working rules for contributors and AI agents in
[AGENTS.md](AGENTS.md).

## Local setup

Install the dependencies and start the dev server on `http://localhost:3000`:

```bash
pnpm install
pnpm dev
```

The site reads flats from the apartments API. By default it uses the production API at
`https://apartments.laraue.com/api/real-estate`, which a browser on `localhost` cannot call (CORS).
To work locally, run the backend's `Laraue.Apps.RealEstate.ApiHost` and point the site at it:

```bash
NUXT_PUBLIC_APARTMENTS_BASE_ADDRESS=http://localhost:5212/api pnpm dev
```

## Settings

| Variable                              | Default                                         | Use                                    |
| ------------------------------------- | ----------------------------------------------- | -------------------------------------- |
| `NUXT_PUBLIC_APARTMENTS_BASE_ADDRESS` | `https://apartments.laraue.com/api/real-estate` | Base address of the apartments API     |
| `NUXT_PUBLIC_SITE_URL`                | `https://apartments.laraue.com`                 | Public address: canonical and `og:url` |

## Scripts

| Command           | What it does                                            |
| ----------------- | ------------------------------------------------------- |
| `pnpm dev`        | Development server                                      |
| `pnpm build`      | Production build                                        |
| `pnpm generate`   | Static site in `.output/public` (what is deployed now)  |
| `pnpm lint`       | oxlint and ESLint (Vue templates and import boundaries) |
| `pnpm format`     | Check the formatting with oxfmt                         |
| `pnpm style`      | Stylelint for the CSS in components                     |
| `pnpm typecheck`  | `nuxt typecheck` and the tests' types                   |
| `pnpm test`       | Unit tests (Vitest)                                     |
| `pnpm fix`        | Fix what the linters and formatters can fix             |
| `pnpm pre-commit` | `fix`, `typecheck` and `test`                           |

## Deploy

A push to `main` runs the checks, builds the static site and uploads it to the server over SSH
(`.github/workflows/build-and-publish.yml`). The move to server rendering and a container, as for
Laraue Boards, is planned in APR-10.
