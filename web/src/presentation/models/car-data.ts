import { BasicText, Column, Element, Grid, key, rememberLocale } from "compose-typescript";
import type { Car } from "../../domain/cars/car.ts";
import { stringResource, type StringKey } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { Section } from "../shared/container.ts";
import { formatCm, formatExactCm, formatMinutes, formatNumber, formatSeconds, formatSpeed } from "../shared/format.ts";
import { VariantTable } from "../shared/variant-table.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

const rowsOf = ({ facts }: Car, locale: string): { title: StringKey; rows: [StringKey, string][] }[] => {
  const n = (value: number, digits = 0) => formatNumber(value, locale, digits);
  return [
    { title: "data_size", rows: [
      ["measure_length", formatCm(facts.lengthMm, locale)], ["measure_width", formatCm(facts.widthMm, locale)], ["data_height", formatCm(facts.heightMm, locale)],
      ["data_wheelbase", formatCm(facts.wheelbaseMm, locale)], ["measure_clearance", formatExactCm(facts.clearanceMm, locale)], ["measure_wading", formatCm(facts.wadingMm, locale)],
      ["measure_luggage", `${n(facts.luggageL)} L`], ["data_weight", `${n(facts.weightKg)} kg`],
    ] },
    { title: "data_driving", rows: [
      ["measure_power", `${n(facts.powerKw)} kW`], ["data_torque", `${n(facts.torqueNm)} Nm`], ["measure_acceleration", formatSeconds(facts.accelerationS, locale)],
      ["data_top_speed", formatSpeed(facts.topSpeedKmh, locale)], ["measure_turning_circle", `${n(facts.turningCircleM, 1)} m`],
    ] },
    { title: "data_charging", rows: [
      ["data_ac", `${n(facts.acKw, 1)} kW`], ["data_dc", `${n(facts.dcKw)} kW`], ["measure_fast_charging", formatMinutes(facts.dcMinutes, locale)], ["data_cooling", `${n(facts.coolingKw, 1)} kW`],
    ] },
  ];
};

export const CarData = (car: Car) => {
  const locale = rememberLocale();
  useEaveCss();
  Section({ labelledBy: "data" }, () => {
    BasicText(stringResource("data_title"), { as: "h2", style: theme.text.title, modifier: Modifier.id("data").margin({ bottom: theme.space.xl }) });
    Grid({ columns: { base: 1, lg: 3 }, gap: "clamp(48px, 5vw, 88px)" }, () => {
      for (const group of rowsOf(car, locale)) {
        key(group.title, () => Element("div", { modifier: Modifier.eave("clamp(8px, 1.2vw, 18px)") }, () => {
          BasicText(stringResource(group.title), { as: "h3", style: theme.text.item, modifier: Modifier.margin({ bottom: 10 }) });
          Element("dl", { modifier: Modifier.css({ margin: "0" }) }, () => {
            for (const [label, value] of group.rows) {
              key(label, () => Element("div", { modifier: Modifier.css({ display: "flex", "justify-content": "space-between", gap: "20px", "border-bottom": `1px solid ${theme.colors.line}` }).padding({ vertical: 11 }) }, () => {
                BasicText(stringResource(label), { as: "dt", color: theme.colors.soft });
                BasicText(value, { as: "dd", modifier: Modifier.digits().css({ margin: "0", "text-align": "end", "white-space": "nowrap" }) });
              }));
            }
          });
        }));
      }
    });
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: theme.space.l, "align-items": "flex-start" }).margin({ top: "clamp(64px, 8vw, 112px)" }) }, () => {
      BasicText(stringResource("prices_title"), { as: "h2", style: theme.text.title });
      VariantTable({ caption: stringResource("prices_caption", car.name), variants: car.variants });
      BasicText(stringResource("prices_note"), { as: "p", style: theme.text.note, color: theme.colors.soft });
      ActionLink(stringResource("car_compare"), { href: `/compare?cars=${car.slug}`, kind: "other" });
    });
  });
};
