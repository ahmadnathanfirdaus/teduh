import { BasicText, Column, Element, Grid, key, rememberLocale } from "compose-typescript";
import { NumberStepper, RadioGroup, Select, Switch } from "compose-typescript/ui";
import { baseVariant } from "../../domain/cars/car.ts";
import type { Reach, Road } from "../../domain/range/estimate-range.ts";
import { stringResource } from "../../resources/strings.ts";
import { formatNumber } from "../shared/format.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import type { RangeViewModel } from "./range-view-model.ts";

const ROADS = ["jam", "city", "toll"] as const satisfies Road[];
const ROAD_LABEL = { jam: "road_jam", city: "road_city", toll: "road_toll" } as const;
const REACH_LABEL = { return: "reach_return", "one-way": "reach_one_way", stop: "reach_stop" } as const satisfies Record<Reach, string>;

/** Names of cities are the same in both languages. */
const cities = (route: string) => route.split("-").map((city) => city[0].toUpperCase() + city.slice(1));

const Questions = (vm: RangeViewModel) => {
  const trip = vm.trip.value;
  Column({ modifier: Modifier.fillMaxWidth().css({ gap: "26px" }) }, () => {
    Select({
      label: stringResource("range_car"), value: vm.car.value.slug, options: vm.cars.map((c) => ({ value: c.slug, label: c.name })),
      onValueChange: (slug) => { vm.slug.value = slug; }, modifier: Modifier.fillMaxWidth(),
    });
    RadioGroup({
      label: stringResource("range_road"), value: trip.road, options: ROADS.map((value) => ({ value, label: stringResource(ROAD_LABEL[value]) })),
      onValueChange: (road) => vm.changeTrip({ road: road as Road }), parts: { options: Modifier.css({ "flex-direction": "column", "align-items": "flex-start", gap: "0" }) },
    });
    NumberStepper({
      label: stringResource("range_people"), value: trip.people, min: 1, max: vm.car.value.facts.seats, onValueChange: (people) => vm.changeTrip({ people }),
      decreaseLabel: stringResource("range_people_fewer"), increaseLabel: stringResource("range_people_more"),
    });
    Switch({ label: stringResource("range_cooling"), checked: trip.cooling, onCheckedChange: (cooling) => vm.changeTrip({ cooling }) });
    Switch({ label: stringResource("range_rain"), checked: trip.rain, onCheckedChange: (rain) => vm.changeTrip({ rain }) });
  });
};

const Result = (vm: RangeViewModel) => {
  const locale = rememberLocale();
  const { km, kwhPer100Km, coolingShare } = vm.estimate.value;
  const laboratory = baseVariant(vm.car.value).rangeKm;
  Column({ modifier: Modifier.fillMaxWidth().css({ gap: "14px" }) }, () => {
    Element("p", { modifier: Modifier.digits().css({ margin: "0", display: "flex", "align-items": "baseline", gap: "14px" }), attrs: { "aria-live": "polite", "aria-atomic": "true" } }, () => {
      BasicText(formatNumber(km, locale), { style: theme.text.result });
      BasicText("km", { style: theme.text.section });
    });
    // The road that is left of the number from the laboratory.
    Element("div", { modifier: Modifier.fillMaxWidth().height(14).background(theme.colors.line), attrs: { "aria-hidden": "true" } }, () => {
      Element("div", { modifier: Modifier.height("100%").background(theme.colors.signal).css({ transition: `width ${theme.motion.quick}` }).style({ width: `${vm.share.value * 100}%` }) });
    });
    BasicText(stringResource("range_laboratory", formatNumber(laboratory, locale)), { as: "p", color: theme.colors.soft });
    BasicText(
      coolingShare > 0
        ? stringResource("range_use_cooling", formatNumber(kwhPer100Km, locale, 1), Math.round(coolingShare * 100))
        : stringResource("range_use", formatNumber(kwhPer100Km, locale, 1)),
      { as: "p", color: theme.colors.soft },
    );
  });
};

const Routes = (vm: RangeViewModel) => {
  useEaveCss();
  Element("div", { modifier: Modifier.fillMaxWidth().eave("clamp(8px, 1.2vw, 18px)") }, () => {
    BasicText(stringResource("range_routes"), { as: "h3", style: theme.text.item, modifier: Modifier.margin({ bottom: 8 }) });
    Element("ul", { modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }) }, () => {
      for (const route of vm.routes.value) {
        key(route.id, () => Element("li", {
          modifier: Modifier.digits().css({ display: "grid", "grid-template-columns": "1fr auto", gap: "2px 20px", "border-bottom": `1px solid ${theme.colors.line}` }).padding({ vertical: 11 })
            .sm((m) => m.css({ "grid-template-columns": "1fr 5rem 12.5rem" })),
        }, () => {
          BasicText(stringResource("route", ...cities(route.id)));
          BasicText(`${route.km} km`, { modifier: Modifier.css({ "text-align": "end" }) });
          BasicText(stringResource(REACH_LABEL[route.reach]), { style: route.reach === "stop" ? theme.text.body : theme.text.label, color: route.reach === "stop" ? theme.colors.soft : undefined });
        }));
      }
    });
    BasicText(stringResource("range_routes_note"), { as: "p", style: theme.text.note, color: theme.colors.soft, modifier: Modifier.margin({ top: 14 }) });
  });
};

export const RangeCalculator = (vm: RangeViewModel) => {
  Grid({ columns: { base: 1, lg: "minmax(280px, 1fr) 2fr" }, gap: "clamp(44px, 6vw, 112px)" }, () => {
    Questions(vm);
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "clamp(44px, 5vw, 72px)", "min-width": "0" }) }, () => {
      Result(vm);
      Routes(vm);
    });
  });
};
