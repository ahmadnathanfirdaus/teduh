import { BasicText, Column, Element, Form, Grid, rememberLocale, type FormState } from "compose-typescript";
import { Colors, RadioGroup, Select, Slider } from "compose-typescript/ui";
import type { Dealer } from "../../domain/dealers/dealer.ts";
import { DOWN_PAYMENT, MONTHS, type OfferRequest } from "../../domain/offers/offer.ts";
import { stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { formatRupiah } from "../shared/format.ts";
import { PersonFields } from "../shared/person-fields.ts";
import { CarPicture, cutout } from "../shared/picture.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import type { OfferViewModel } from "./offer-view-model.ts";

const Sum = (vm: OfferViewModel, form: FormState<OfferRequest>) => {
  const locale = rememberLocale();
  const { values } = form;
  const { downPaymentIdr, monthlyIdr } = vm.instalmentsOf(values);
  const color = vm.color(values.color);
  const car = vm.carOf(values.variant);
  Column({ modifier: Modifier.fillMaxWidth().background(theme.colors.mist).padding("clamp(20px, 3vw, 40px)").css({ gap: "14px" }).lg((m) => m.css({ position: "sticky", top: "24px" })) }, () => {
    CarPicture({ name: cutout(car.slug, color.slug), alt: stringResource("colors_alt", car.name, color.name), sizes: "(max-width: 1023px) 88vw, 560px" });
    Element("div", { attrs: { "aria-live": "polite", "aria-atomic": "true" } }, () => {
      BasicText(stringResource("offer_monthly", values.months), { as: "p", color: theme.colors.soft });
      BasicText(formatRupiah(monthlyIdr, locale), { as: "p", style: theme.text.title, modifier: Modifier.digits() });
    });
    Element("dl", { modifier: Modifier.digits().css({ margin: "0", display: "grid", "grid-template-columns": "1fr auto", gap: "6px 20px" }) }, () => {
      BasicText(stringResource("offer_price"), { as: "dt", color: theme.colors.soft });
      BasicText(formatRupiah(vm.priceOf(values), locale), { as: "dd", modifier: Modifier.css({ margin: "0" }) });
      BasicText(stringResource("offer_down_payment"), { as: "dt", color: theme.colors.soft });
      BasicText(formatRupiah(downPaymentIdr, locale), { as: "dd", modifier: Modifier.css({ margin: "0" }) });
    });
    BasicText(stringResource("offer_note"), { as: "p", style: theme.text.note, color: theme.colors.soft });
  });
};

const Part = (title: string, content: () => void) => {
  useEaveCss();
  Element("section", { modifier: Modifier.fillMaxWidth().eave("clamp(6px, 1vw, 14px)") }, () => {
    BasicText(title, { as: "h2", style: theme.text.section, modifier: Modifier.margin({ bottom: 24 }) });
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "26px" }) }, content);
  });
};

export interface OfferScreenProps {
  vm: OfferViewModel;
  form: FormState<OfferRequest>;
  dealers: Dealer[];
}
export const OfferScreen = ({ vm, form, dealers }: OfferScreenProps) => {
  const locale = rememberLocale();
  Grid({ columns: { base: 1, lg: "minmax(0, 1fr) minmax(0, 1fr)" }, gap: "clamp(40px, 6vw, 104px)", modifier: Modifier.css({ "align-items": "start" }) }, () => {
    Element("div", { modifier: Modifier.css({ order: "0" }).lg((m) => m.css({ order: "1", height: "100%" })) }, () => Sum(vm, form));
    Form({ state: form, label: stringResource("nav_offer"), modifier: Modifier.fillMaxWidth() }, () => {
      Column({ modifier: Modifier.fillMaxWidth().css({ gap: "clamp(48px, 6vw, 80px)" }) }, () => {
        Part(stringResource("offer_part_car"), () => {
          Select({
            label: stringResource("offer_car"), modifier: Modifier.fillMaxWidth(), ...form.field("variant"),
            options: vm.cars.flatMap((c) => c.variants).map((v) => ({ value: v.slug, label: `${v.name}, ${formatRupiah(v.priceIdr, locale)}` })),
          });
          Select({
            label: stringResource("offer_color"), modifier: Modifier.fillMaxWidth(), ...form.field("color"),
            options: vm.colors.map((c) => ({ value: c.slug, label: c.priceIdr ? `${c.name}, + ${formatRupiah(c.priceIdr, locale)}` : c.name })),
          });
        });
        Part(stringResource("offer_part_payment"), () => {
          Slider({
            label: stringResource("offer_down_payment"), ...DOWN_PAYMENT, valueText: () => `${form.values.downPaymentPercent}%`, ...form.field("downPaymentPercent"),
          });
          RadioGroup({
            label: stringResource("offer_months"), name: form.field("months").name, value: String(form.values.months), options: MONTHS.map((m) => ({ value: String(m), label: stringResource("offer_months_value", m) })),
            onValueChange: (v) => form.set("months", Number(v)), parts: { options: Modifier.css({ gap: "0 20px" }) },
          });
        });
        Part(stringResource("offer_part_person"), () => {
          // A list of the browser, because one that filters while people type needs JavaScript.
          Select({
            label: stringResource("place_label"), placeholder: stringResource("place_placeholder"), modifier: Modifier.fillMaxWidth(),
            options: dealers.map((d) => ({ value: d.slug, label: `${d.city}, ${d.address}` })), ...form.field("dealer"),
          });
          PersonFields(form);
          if (form.error) BasicText(form.error, { as: "p", color: Colors.error, style: theme.text.label, modifier: Modifier.attr("role", "alert") });
          ActionButton(stringResource("offer_send"), { type: "submit", loading: form.isSubmitting, loadingLabel: stringResource("form_sending"), modifier: Modifier.css({ "align-self": "flex-start" }) });
        });
      });
    });
  });
};
