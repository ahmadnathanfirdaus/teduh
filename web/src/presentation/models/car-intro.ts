import { BasicText, Grid, Column, rememberLocale } from "compose-typescript";
import { baseVariant, type Car } from "../../domain/cars/car.ts";
import { estimateRange } from "../../domain/range/estimate-range.ts";
import { stringResource } from "../../resources/strings.ts";
import { Section } from "../shared/container.ts";
import { Facts } from "../shared/facts.ts";
import { formatMinutes, formatNumber } from "../shared/format.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const CarIntro = (car: Car) => {
  const locale = rememberLocale();
  const { batteryKwh, rangeKm } = baseVariant(car);
  const hot = estimateRange({ batteryKwh, rangeKm, coolingKw: car.facts.coolingKw }, { road: "city", cooling: true, rain: false, people: 2 });
  Section({}, () => {
    Grid({ columns: { base: 1, lg: "1.5fr 1fr" }, gap: "clamp(24px, 5vw, 96px)", modifier: Modifier.css({ "margin-bottom": theme.space.xl, "align-items": "end" }) }, () => {
      BasicText(car.intro, { as: "p", style: theme.text.section, modifier: Modifier.css({ "font-weight": "450", "text-wrap": "pretty", "max-width": "20.7em" }) });
      Column({ modifier: Modifier.css({ gap: "4px" }) }, () => {
        BasicText(stringResource("car_meaning"), { as: "p", style: theme.text.note, color: theme.colors.soft });
        BasicText(car.meaning, { as: "p", modifier: Modifier.widthIn({ max: "22em" }) });
      });
    });
    Facts([
      { label: stringResource("measure_range"), value: `${formatNumber(rangeKm, locale)} km`, note: stringResource("car_range_hot", formatNumber(hot.km, locale)) },
      { label: stringResource("measure_fast_charging"), value: formatMinutes(car.facts.dcMinutes, locale), note: stringResource("car_fast_note", car.facts.dcKw) },
      { label: stringResource("measure_seats"), value: String(car.facts.seats), note: stringResource("car_luggage_note", formatNumber(car.facts.luggageL, locale)) },
      { label: stringResource("measure_turning_circle"), value: `${formatNumber(car.facts.turningCircleM, locale, 1)} m`, note: stringResource("car_eave_note", formatNumber(car.facts.eaveMm / 10, locale, 1)) },
    ], { base: 1, sm: 2, lg: 4 });
  });
};
