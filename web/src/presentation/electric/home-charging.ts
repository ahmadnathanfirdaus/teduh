import { BasicText, Column, Grid, rememberLocale } from "compose-typescript";
import { RadioGroup, Slider } from "compose-typescript/ui";
import { stringResource } from "../../resources/strings.ts";
import { Facts } from "../shared/facts.ts";
import { formatNumber, formatRupiah } from "../shared/format.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { SOCKETS, type RangeViewModel } from "./range-view-model.ts";

const SOCKET_LABEL = { 1.3: "socket_small", 2.2: "socket_normal", 7.4: "socket_wall" } as const;

export const HomeCharging = (vm: RangeViewModel) => {
  const locale = rememberLocale();
  const { hoursPerNight, fits, costPerMonthIdr, kwhPerDay } = vm.home.value;
  Grid({ columns: { base: 1, lg: "minmax(280px, 1fr) 2fr" }, gap: "clamp(44px, 6vw, 112px)" }, () => {
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "28px" }) }, () => {
      Slider({
        label: stringResource("home_km"), value: vm.kmPerDay.value, min: 10, max: 150, step: 5, valueText: () => `${vm.kmPerDay.value} km`,
        onValueChange: (km) => { vm.kmPerDay.value = km; },
      });
      RadioGroup({
        label: stringResource("home_socket"), value: String(vm.socketKw.value), options: SOCKETS.map((kw) => ({ value: String(kw), label: stringResource(SOCKET_LABEL[kw]) })),
        onValueChange: (kw) => { vm.socketKw.value = Number(kw); }, parts: { options: Modifier.css({ "flex-direction": "column", "align-items": "flex-start", gap: "0" }) },
      });
    });
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: theme.space.m }) }, () => {
      Facts([
        { label: stringResource("home_hours"), value: stringResource("home_hours_value", formatNumber(hoursPerNight, locale, 1)), note: stringResource(fits ? "home_fits" : "home_does_not_fit") },
        { label: stringResource("home_cost"), value: formatRupiah(costPerMonthIdr, locale), note: stringResource("home_cost_note", formatNumber(kwhPerDay, locale, 1)) },
      ], { base: 1, sm: 2 });
      BasicText(stringResource("home_same_car", vm.car.value.name), { as: "p", style: theme.text.note, color: theme.colors.soft });
    });
  });
};
