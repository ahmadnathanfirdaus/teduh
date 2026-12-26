import { rememberLocale } from "compose-typescript";
import { Table, type TableColumn } from "compose-typescript/ui";
import type { Variant } from "../../domain/cars/car.ts";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { formatNumber, formatRupiah } from "./format.ts";

const onPhones = (base: Record<string, string>, wide: Record<string, string>) => Modifier.css(base).sm((m) => m.css(wide));
const inBoth = (modifier: ReturnType<typeof onPhones>) => ({ headerModifier: modifier, cellModifier: modifier });

/** A phone has no room for every column. The price is what people came for, so it is next to the name. */
export const onlyWithRoom = inBoth(onPhones({ display: "none" }, { display: "table-cell" }));
const tight = onPhones({ "padding-inline": "4px" }, { "padding-inline": "12px" });

export interface VariantTableProps<V extends Variant> {
  caption: string;
  variants: V[];
  sortable?: boolean;
  /** Instead of only the name. */
  nameCell?: TableColumn<V>["cell"];
}
export const VariantTable = <V extends Variant>({ caption, variants, sortable = false, nameCell = (v) => v.name }: VariantTableProps<V>) => {
  const locale = rememberLocale();
  const by = (value: (variant: V) => string | number) => (sortable ? { sortBy: value } : {});
  // A header that sorts has its room inside of its button.
  const cells = { cellModifier: tight, ...(!sortable && { headerModifier: tight }) };
  Table<V>({
    caption, rows: variants, rowKey: (v) => v.slug, verticalAlign: "middle", modifier: Modifier.fillMaxWidth().digits(), parts: { sortButton: tight },
    columns: [
      { header: stringResource("prices_model"), cell: nameCell, ...by((v) => v.name), ...cells },
      { header: stringResource("measure_price"), align: "end", cell: (v) => formatRupiah(v.priceIdr, locale), ...by((v) => v.priceIdr), ...cells },
      { header: stringResource("measure_range"), align: "end", descendingFirst: true, cell: (v) => `${formatNumber(v.rangeKm, locale)}\u00a0km`, ...by((v) => v.rangeKm), ...cells },
      { header: stringResource("measure_battery"), align: "end", cell: (v) => `${formatNumber(v.batteryKwh, locale, 1)}\u00a0kWh`, ...by((v) => v.batteryKwh), ...onlyWithRoom },
    ],
  });
};
