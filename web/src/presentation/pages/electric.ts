import { BasicText, Column, lazyComposable, rememberLocale, rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { Skeleton, Table } from "compose-typescript/ui";
import { cars } from "../../di/container.ts";
import { baseVariant, type CarSummary } from "../../domain/cars/car.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { HomeCharging } from "../electric/home-charging.ts";
import { RangeViewModel } from "../electric/range-view-model.ts";
import { ActionLink } from "../shared/action.ts";
import { Section } from "../shared/container.ts";
import { formatMinutes, formatNumber } from "../shared/format.ts";
import { Scene } from "../shared/picture.ts";
import { PictureStage, Stage } from "../shared/stage.ts";
import { onlyWithRoom } from "../shared/variant-table.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

const RangeCalculator = lazyComposable(() => import("../electric/range-calculator.ts").then((m) => m.RangeCalculator), {
  placeholder: () => Skeleton({ height: 620 }),
});

export const load = ({ locale, signal }: LoadContext) => cars.list(locale, signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_electric")} | Teduh`,
  description: getString(locale, "electric_meta_description"),
});

const Heading = (id: string, title: string, text: string) => {
  Column({ modifier: Modifier.css({ gap: "14px" }).margin({ bottom: theme.space.xl }) }, () => {
    BasicText(title, { as: "h2", style: theme.text.title, modifier: Modifier.id(id).css({ "text-wrap": "balance", "max-width": "12.2em" }) });
    BasicText(text, { as: "p", style: theme.text.lead, color: theme.colors.soft, modifier: Modifier.widthIn({ max: "32.9em" }) });
  });
};

const ElectricPage = ({ data }: PageProps<typeof load>) => {
  const locale = rememberLocale();
  const vm = rememberViewModel(() => new RangeViewModel(data));
  PictureStage({ labelledBy: "electric", behind: () => Scene({ name: "platform", alt: stringResource("electric_platform_alt"), tall: false, priority: true, modifier: Modifier.cover() }) }, () => {
    Column({ modifier: Modifier.widthIn({ max: 760 }).css({ gap: theme.space.m }) }, () => {
      BasicText(stringResource("electric_title"), { as: "h1", style: theme.text.hero, modifier: Modifier.id("electric") });
      BasicText(stringResource("electric_intro"), { as: "p", style: theme.text.lead, modifier: Modifier.widthIn({ max: "28.1em" }) });
    });
  });
  Section({ labelledBy: "range", id: "range-section" }, () => {
    Heading("range", stringResource("range_title"), stringResource("range_intro"));
    RangeCalculator(vm);
  });
  Stage({ id: "at-home-stage", picture: "charge", alt: stringResource("home_charge_alt"), title: stringResource("home_title_charging"), text: stringResource("home_intro_charging") });
  Section({}, () => HomeCharging(vm));
  Section({ background: theme.colors.mist, labelledBy: "on-the-way" }, () => {
    Heading("on-the-way", stringResource("way_title"), stringResource("way_intro"));
    Table<CarSummary>({
      caption: stringResource("way_caption"), rows: data, rowKey: (c) => c.slug, modifier: Modifier.fillMaxWidth().digits(),
      columns: [
        { header: stringResource("prices_model"), cell: (c) => c.name },
        { header: stringResource("data_dc"), align: "end", cell: (c) => `${c.facts.dcKw} kW`, ...onlyWithRoom },
        { header: stringResource("measure_fast_charging"), align: "end", cell: (c) => formatMinutes(c.facts.dcMinutes, locale) },
        { header: stringResource("way_gain"), align: "end", cell: (c) => `${formatNumber(Math.round((baseVariant(c).rangeKm * 0.7) / 10) * 10, locale)} km` },
      ],
    });
    ActionLink(stringResource("way_action"), { href: "/dealers?fast=1", modifier: Modifier.margin({ top: 32 }) });
  });
};
export default ElectricPage;
