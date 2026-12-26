import { BasicText, Link, rememberLocale, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { cars } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { Container } from "../shared/container.ts";
import { formatList, formatRupiah } from "../shared/format.ts";
import { PageHead } from "../shared/page-head.ts";
import { VariantTable } from "../shared/variant-table.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = async ({ locale, signal }: LoadContext) => {
  const [list, colors] = await Promise.all([cars.list(locale, signal), cars.colors(locale, signal)]);
  return {
    variants: list.flatMap((car) => car.variants.map((v) => ({ ...v, car: car.slug }))),
    extraColors: colors.filter((c) => c.priceIdr > 0),
  };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_prices")} | Teduh`,
  description: getString(locale, "prices_meta_description"),
});

const PricesPage = ({ data }: PageProps<typeof load>) => {
  const locale = rememberLocale();
  PageHead({ title: stringResource("prices_page_title"), intro: stringResource("prices_page_intro"), shortTitle: stringResource("nav_prices") });
  Container(() => {
    VariantTable({
      caption: stringResource("prices_caption_all"), variants: data.variants, sortable: true,
      nameCell: (v) => Link({ href: `/models/${v.car}`, modifier: Modifier.padding({ vertical: 6 }).css({ display: "inline-block" }) }, () => BasicText(v.name, { style: theme.text.label })),
    });
    BasicText(stringResource("prices_note"), { as: "p", style: theme.text.note, color: theme.colors.soft });
    BasicText(stringResource("prices_colors", formatList(data.extraColors.map((c) => c.name), locale), formatRupiah(data.extraColors[0].priceIdr, locale)), { as: "p", style: theme.text.note, color: theme.colors.soft });
    ActionLink(stringResource("nav_offer"), { href: "/offer", modifier: Modifier.margin({ top: 12 }) });
  }, Modifier.css({ "padding-bottom": theme.space.section, gap: "14px", "align-items": "flex-start" }));
};
export default PricesPage;
