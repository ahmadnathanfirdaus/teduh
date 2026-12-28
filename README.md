# Teduh

The website of an electric car maker from Indonesia, built with [compose-typescript](https://github.com/ahmadnathanfirdaus/compose-typescript).

![The first page: a yellow car under a bridge in heavy rain, and the words "Shelter that moves."](docs/pictures/home.webp)

**This is a sample project. The company Teduh does not exist.** Its cars, prices, addresses, phone numbers, and people are made up. The forms only write to the database of this project, and every page says so.

*Teduh* means sheltered from sun and rain. The cars have a roof that reaches out over their windows, like the eave of a Javanese house. The design of the site takes that up: a thick line that is wider than what is below it.

## Run it

You need [Bun](https://bun.sh) and a copy of the framework that is registered with `bun link`.

```bash
bun install
bun run dev         # website on :5480, API on :8790
bun run build       # HTML in web/dist
bun run preview     # the build on :5481
bun run test
bun run typecheck
```

`build` needs the API, because the content comes from there. It is started automatically when it is not running. Some tests look at the exported pages, so run them after a build; without one they are skipped.

With Docker you need neither Bun nor the framework, which then comes from npm:

```bash
docker compose up --build     # website on :8202, API on :8790
docker compose exec api bun scripts/list-bookings.ts
```

`bun run bookings` lists the test drives and offers that were sent. They are not available over HTTP on purpose.

## What it shows

| Page | Worth a look |
|---|---|
| `/` | A film that starts after the first picture is there, with a pause button. It stays a picture for people who asked for less motion or less data, and on slow connections |
| `/models` | Filters in a ViewModel. The picture of a car moves to its page |
| `/models/[slug]` | Colors to choose, structured data, tables |
| `/compare` | Two or three cars. The address follows the choice |
| `/electric` | A calculator for the range with the air conditioning on, and for charging at home |
| `/dealers` | A map without a map service |
| `/test-drive` | A form in four steps, with free times from the API |
| `/offer` | Monthly payments, worked out while people choose. The page takes the form itself, so it can be sent without JavaScript |
| `/news` | Search on the server, articles |

All of it in English and, below `/id`, in Indonesian. Everything is exported to HTML, with a sitemap, except `/offer`, which is made for every request.

### Parts of the framework

| Part | Where |
|---|---|
| `defineTheme`, `ThemeScope`, `extendModifier`, `widgetCss` | `web/src/presentation/theme`. The stages are dark on light pages, and the color viewer is light on dark ones |
| Font files with `?font` | `theme.ts`: nothing jumps when the typeface arrives |
| Basic components | Buttons, radio buttons with a look of their own, the menu on phones |
| Compose UI with a theme of its own | Fields, selects, tables, sliders, the calendar |
| `rememberFormState` | `/test-drive`, with errors from the API |
| `formAction`, `rememberPageForm` | `/offer`: the page and the server check the same rules |
| `createServer`, `contentSecurityPolicy` | `web/src/server.ts` |
| `Stepper`, `SearchableSelect`, `DatePicker` | `/test-drive` |
| `QrCode` | The ticket after sending a form |
| `Breadcrumbs`, `Timeline`, `NumberStepper` | Page heads, `/about`, `/electric` |
| `lazyComposable` | The calculator, the calendar, and the ticket are downloaded when they are needed |
| `SharedTransitionLayout`, `PageTransition` | Between the pages |
| `ErrorBoundary` | Around the film and the map: without them the page still has everything |
| `Log` | Set up in `main.ts`; the ViewModels of `/news` and `/test-drive` write what failed |

## The API

Bun and SQLite. The content is in `api/seed/*.json`; edit it, restart the API, and build again. The database is made and brought up to date when the API starts, and what people sent stays in it.

| Address | Content |
|---|---|
| `GET /api/models`, `/api/models/:slug`, `/api/colors` | cars |
| `GET /api/dealers` | dealers |
| `GET /api/articles?query=`, `/api/articles/:slug` | news and search |
| `GET /api/company` | about the company |
| `GET /api/test-drives/times?dealer=&model=&date=` | free times |
| `POST /api/test-drives`, `POST /api/offers` | forms |

Texts are in English. With `?locale=id` they are in Indonesian. Settings come from the environment: `API_PORT`, `API_DATABASE`, `API_ALLOWED_ORIGINS`. Behind a proxy, the limit on sending forms has to read the visitor's address from that proxy; it now uses the address of the direct connection.

To put the site online, set `VITE_API_URL` and `VITE_SITE_URL` in `web/.env` and add the address of the site to `API_ALLOWED_ORIGINS`.

## Pictures, film, and typeface

The cars were modeled in Python for this project and rendered with Cycles, the renderer of [Blender](https://www.blender.org). There are no photos in here, and no pictures of real cars. `web/public/img` has every picture as AVIF and WebP in several widths, and most scenes a second time for phones that are held upright.

The map in `web/src/presentation/dealers/indonesia.ts` was drawn by hand and is not exact.

The typeface is [Gantari](https://github.com/Lafontype/Gantari) by Lafontype, a type foundry from Indonesia, under the [SIL Open Font License 1.1](https://openfontlicense.org). It comes from the package `@fontsource-variable/gantari` and is served from the site itself.

## License

Copyright 2026 Ahmad Nathan Firdaus. The code, texts, and pictures are under the [Apache License 2.0](LICENSE), so you may use parts of them in projects of your own. The typeface Gantari has its own license, as said above.
