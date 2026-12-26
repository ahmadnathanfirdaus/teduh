import { BasicRadio, BasicRadioGroup, BasicText, Column, Element, Row, key, mutableStateOf, remember, rememberLocale } from "compose-typescript";
import type { Car } from "../../domain/cars/car.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { Section } from "../shared/container.ts";
import { formatRupiah } from "../shared/format.ts";
import { CarPicture, cutout } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { ThemeScope, theme } from "../theme/theme.ts";

/** Always on a light ground, also on dark pages: paint is judged by daylight. */
export const ColorViewer = (car: Car) => {
  const locale = rememberLocale();
  const chosen = remember(() => mutableStateOf(car.facts.launchColor));
  const color = car.colors.find((c) => c.slug === chosen.value)!;
  ThemeScope({ mode: "light" }, () => Element("div", { modifier: Modifier.color(theme.colors.ink) }, () => Section({ background: theme.colors.mist, labelledBy: "colors" }, () => {
    BasicText(stringResource("colors_title"), { as: "h2", style: theme.text.title, modifier: Modifier.id("colors") });
    Element("div", { modifier: Modifier.fillMaxWidth().widthIn({ max: 1180 }).css({ "margin-inline": "auto" }) }, () => {
      key(color.slug, () => CarPicture({
        name: cutout(car.slug, color.slug), alt: stringResource("colors_alt", car.name, color.name), sizes: "(max-width: 1280px) 92vw, 1180px",
      }));
    });
    Row({ wrap: true, modifier: Modifier.fillMaxWidth().css({ "justify-content": "space-between", "align-items": "flex-end", gap: "28px" }) }, () => {
      Column({ modifier: Modifier.css({ gap: "16px" }) }, () => {
        Row({ wrap: true, modifier: Modifier.css({ gap: "4px 16px", "align-items": "baseline" }).attr("aria-live", "polite") }, () => {
          BasicText(color.name, { style: theme.text.item });
          BasicText(color.priceIdr ? stringResource("colors_extra", formatRupiah(color.priceIdr, locale)) : stringResource("colors_included"), { color: theme.colors.soft });
        });
        BasicRadioGroup({
          label: stringResource("colors_title"), value: chosen.value, onValueChange: (slug) => { chosen.value = slug; },
          modifier: Modifier.css({ border: "0", padding: "0", margin: "0", display: "flex", "flex-wrap": "wrap", gap: "8px" }),
        }, () => {
          for (const c of car.colors) {
            key(c.slug, () => BasicRadio({ value: c.slug, contentDescription: c.name }, ({ isSelected }) => {
              Element("span", {
                modifier: Modifier.size("clamp(44px, 12vw, 52px)").background(c.hex).css({
                  display: "block", cursor: "pointer", border: `1px solid ${theme.colors.control}`,
                  "box-shadow": isSelected ? `0 -6px 0 -1px ${theme.colors.mist}, 0 -11px 0 0 ${theme.colors.ink}` : "none",
                }),
              });
            }));
          }
        });
      });
      ActionLink(stringResource("colors_action"), { href: `/offer?car=${car.variants[0].slug}&color=${color.slug}` });
    });
  })));
};
