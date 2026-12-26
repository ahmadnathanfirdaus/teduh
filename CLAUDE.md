# Teduh

A sample website on top of compose-typescript: a car maker that does not exist. `api/` (Bun, SQLite) and `web/` (exported to HTML). Use bun.

- MVVM with three layers in `web/src`; only files in `pages/` take things from `di/container.ts`.
- Interface text in `strings.json` in both languages; content in `api/seed/`, in both languages too.
- API: one folder per context, `handler` → `service` → `repository`. SQL only in repositories. Rules for dates and people exist twice on purpose, in `api/` and in `web/src/domain`; change both.
- Names, comments, error messages, constants, tests, and documentation in English.
- Nothing may look like a real car maker: no logos, names, or shapes of others. The line in the footer and the note on forms stay.
- Numbers of a car have to fit together. `api/tests` checks consumption and charging time.

## Design

- Everything comes from `web/src/presentation/theme/theme.ts`. No colors anywhere else, except paint and what lies on the film.
- The eave: a thick line that is wider than what is below it (`Modifier.eave()`, `useEaveCss()`). It opens a block. Do not use it for decoration, and not twice in the same block.
- Turmeric (`signal`) is for the main action and for what is chosen. One yellow button per screen.
- Sharp corners, no shadows, few words. No label above a heading.
- Text on pictures only through `PictureStage`, which brings the shade. The scenes have their car on the right on wide screens and in the upper half on phones, so text goes to the lower left.
- `lang` decides about units: "menit" and "min", "km/jam" and "km/h" (`shared/format.ts`).

## Pictures

- `Scene` for scenes, `CarPicture` for cars that are cut out. Both expect the widths listed in `shared/picture.ts`; a new picture needs all of them.
- The largest picture of a page gets `priority`, all others load late.
- The film is `web/public/film/teduh-{wide,tall}.{webm,mp4}`, below 3 MB each. Its first frame has to look like the scene `shelter`, which is shown until it plays.
