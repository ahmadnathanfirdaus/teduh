import { Announcement, BasicText, Column, Element, Grid, Link, Row, key, rememberLocale } from "compose-typescript";
import { FilterChip, Select } from "compose-typescript/ui";
import { sharedElement } from "compose-typescript";
import { baseVariant, type CarSummary } from "../../domain/cars/car.ts";
import { isFiltered, longestRange, type SortBy } from "../../domain/cars/filter-cars.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { formatCm, formatRupiah } from "../shared/format.ts";
import { BODY_LABEL, SORT_LABEL } from "../shared/labels.ts";
import { CarPicture, cutout } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import type { ModelsViewModel } from "./models-view-model.ts";

const PRICES = [250, 400, 550] as const;
const MILLION = 1_000_000;

const Chips = (label: string, content: () => void) => {
  Element("fieldset", { modifier: Modifier.css({ border: "0", padding: "0", margin: "0", "min-width": "0" }) }, () => {
    BasicText(label, { as: "legend", style: theme.text.note, color: theme.colors.soft, modifier: Modifier.padding({ bottom: 8 }) });
    Row({ wrap: true, modifier: Modifier.css({ gap: "8px" }) }, content);
  });
};

const Filters = (vm: ModelsViewModel) => {
  const filter = vm.filter.value;
  Row({ wrap: true, modifier: Modifier.fillMaxWidth().css({ gap: "24px clamp(24px, 2.6vw, 40px)", "align-items": "flex-end" }) }, () => {
    Chips(stringResource("filter_body"), () => {
      for (const body of ["all", "city", "crossover", "family", "utility"] as const) {
        key(body, () => FilterChip({ label: stringResource(BODY_LABEL[body]), selected: filter.body === body, onClick: () => vm.change({ body }) }));
      }
    });
    Chips(stringResource("filter_seats"), () => {
      for (const seats of [0, 5, 7]) {
        key(seats, () => FilterChip({
          label: seats ? stringResource("filter_seats_from", seats) : stringResource("filter_any"), selected: filter.seats === seats, onClick: () => vm.change({ seats }),
        }));
      }
    });
    // The two stay together when there is no room for them beside the chips.
    Row({ modifier: Modifier.css({ gap: "16px" }) }, () => {
      Select({
        label: stringResource("filter_price"), value: String(filter.maxPriceIdr ?? ""), modifier: Modifier.width("min(168px, calc((100vw - 56px) / 2))"),
        options: [{ value: "", label: stringResource("filter_any") }, ...PRICES.map((p) => ({ value: String(p * MILLION), label: stringResource("filter_price_to", p) }))],
        onValueChange: (value) => vm.change({ maxPriceIdr: value ? Number(value) : null }),
      });
      Select({
        label: stringResource("sort_by"), value: filter.sortBy, modifier: Modifier.width("min(168px, calc((100vw - 56px) / 2))"),
        options: (Object.keys(SORT_LABEL) as SortBy[]).map((value) => ({ value, label: stringResource(SORT_LABEL[value]) })),
        onValueChange: (value) => vm.change({ sortBy: value as SortBy }),
      });
    });
  });
};

const CarEntry = (car: CarSummary) => {
  const locale = rememberLocale();
  Link({
    href: `/models/${car.slug}`,
    modifier: Modifier.bare().css({ display: "grid", gap: "8px", "border-top": `1px solid ${theme.colors.line}` }).padding({ vertical: "clamp(28px, 4vw, 56px)" })
      .md((m) => m.css({ "grid-template-columns": "1.35fr 1fr", "align-items": "center", gap: "clamp(32px, 5vw, 88px)" })),
  }, () => {
    CarPicture({
      name: cutout(car.slug, car.facts.launchColor), alt: "", sizes: "(max-width: 767px) 92vw, 54vw",
      modifier: Modifier.then(sharedElement({ key: `car-${car.slug}` })),
    });
    Column({ modifier: Modifier.css({ gap: "10px" }) }, () => {
      BasicText(car.name, { as: "h2", style: theme.text.title });
      BasicText(car.tagline, { as: "p", style: theme.text.lead, color: theme.colors.soft });
      BasicText(stringResource("models_facts", longestRange(car), car.facts.seats, formatCm(car.facts.lengthMm, locale)), { as: "p", modifier: Modifier.digits().margin({ top: 8 }) });
      BasicText(stringResource("price_from", formatRupiah(baseVariant(car).priceIdr, locale)), { as: "p", style: theme.text.item, modifier: Modifier.digits() });
    });
  });
};

export const ModelsScreen = (vm: ModelsViewModel) => {
  const cars = vm.shown.value;
  Filters(vm);
  Announcement(stringResource("models_count", cars.length));
  if (!cars.length) {
    Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start", "padding-block": theme.space.section }) }, () => {
      BasicText(stringResource("models_empty_title"), { as: "h2", style: theme.text.section });
      BasicText(stringResource("models_empty_text"), { as: "p" });
      if (isFiltered(vm.filter.value)) ActionButton(stringResource("filter_reset"), { kind: "other", onClick: () => vm.reset() });
    });
    return;
  }
  Grid({ as: "ul", columns: 1, modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }).padding({ top: 40 }) }, () => {
    for (const car of cars) key(car.slug, () => Element("li", {}, () => CarEntry(car)));
  });
};
