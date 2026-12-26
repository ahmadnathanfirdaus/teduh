import { BasicText, Column, Element, Grid, Link, Row, key, rememberLocale } from "compose-typescript";
import { baseVariant, type CarSummary } from "../../domain/cars/car.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { Section } from "../shared/container.ts";
import { formatRupiah } from "../shared/format.ts";
import { CarPicture, profile } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

/** All cars from the side and to the same scale, so their size can be seen. */
export const Lineup = (cars: CarSummary[]) => {
  const locale = rememberLocale();
  Section({ background: theme.colors.mist, labelledBy: "lineup" }, () => {
    Row({ wrap: true, modifier: Modifier.fillMaxWidth().css({ "justify-content": "space-between", "align-items": "end", gap: "20px", "margin-bottom": theme.space.xl }) }, () => {
      BasicText(stringResource("home_lineup_title"), { as: "h2", style: theme.text.title, modifier: Modifier.id("lineup").widthIn({ max: "9.8em" }) });
      ActionLink(stringResource("home_lineup_compare"), { href: "/compare", kind: "other" });
    });
    Grid({ as: "ul", columns: { base: 1, sm: 2 }, gap: "clamp(36px, 5vw, 72px)", modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }) }, () => {
      for (const car of cars) {
        key(car.slug, () => Element("li", {}, () => {
          Link({ href: `/models/${car.slug}`, modifier: Modifier.bare().css({ display: "block" }) }, () => {
            CarPicture({ name: profile(car.slug), alt: "", sizes: "(max-width: 639px) 90vw, 44vw" });
            Column({ modifier: Modifier.css({ gap: "4px" }).padding({ top: 14 }) }, () => {
              BasicText(car.name, { as: "h3", style: theme.text.section });
              BasicText(car.tagline, { as: "p", color: theme.colors.soft });
              BasicText(stringResource("price_from", formatRupiah(baseVariant(car).priceIdr, locale)), { as: "p", style: theme.text.label, modifier: Modifier.digits().margin({ top: 6 }) });
            });
          });
        }));
      }
    });
  });
};
