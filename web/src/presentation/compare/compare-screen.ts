import { BasicText, Element, Link, Row, key, rememberLocale, visuallyHidden } from "compose-typescript";
import { Select } from "compose-typescript/ui";
import { stringResource } from "../../resources/strings.ts";
import { ActionButton } from "../shared/action.ts";
import { MEASURE_LABEL } from "../shared/labels.ts";
import { measureText } from "../shared/measure-text.ts";
import { CarPicture, profile } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import type { CompareViewModel } from "./compare-view-model.ts";

const cell = Modifier.padding({ vertical: 14, horizontal: "clamp(6px, 1.4vw, 20px)" }).css({ "text-align": "start", "vertical-align": "top", "border-bottom": `1px solid ${theme.colors.line}` });

export const CompareScreen = (vm: CompareViewModel) => {
  const locale = rememberLocale();
  const cars = vm.cars.value;
  const hasThree = cars.length === 3;

  // With three cars, a phone scrolls sideways and keeps nothing from the reader: the table is wider than the screen.
  // The position holds the hidden labels for screen readers, which would widen the page otherwise.
  Element("div", { modifier: Modifier.fillMaxWidth().position("relative").css({ "overflow-x": "auto" }), attrs: { tabindex: hasThree ? 0 : null, role: "group", "aria-label": stringResource("compare_title") } }, () => {
    Element("table", { modifier: Modifier.fillMaxWidth().digits().css({ "border-collapse": "collapse", "table-layout": "fixed", "min-width": hasThree ? "620px" : "0" }) }, () => {
      Element("caption", { modifier: Modifier.then(visuallyHidden), text: stringResource("compare_caption") });
      Element("thead", {}, () => Element("tr", {}, () => {
        cars.forEach((car, at) => key(at, () => Element("th", { modifier: cell.css({ "border-bottom": "0" }), attrs: { scope: "col" } }, () => {
          Select({
            label: stringResource("compare_choose", at + 1), value: car.slug, options: vm.all.map((c) => ({ value: c.slug, label: c.name })),
            onValueChange: (slug) => vm.replace(at, slug), modifier: Modifier.fillMaxWidth(),
          });
          CarPicture({ name: profile(car.slug), alt: "", sizes: `(max-width: 767px) ${hasThree ? 200 : 180}px, 30vw`, modifier: Modifier.margin({ top: 24 }) });
          Link({ href: `/models/${car.slug}`, modifier: Modifier.css({ display: "inline-block" }).padding({ vertical: 10 }) }, () => BasicText(stringResource("compare_open", car.name)));
        })));
      }));
      Element("tbody", {}, () => {
        for (const row of vm.rows.value) {
          key(row.measure, () => {
            Element("tr", {}, () => Element("th", {
              modifier: cell.css({ "border-bottom": "0", "font-weight": "400" }).padding({ bottom: 0, top: 18 }).color(theme.colors.soft), attrs: { scope: "rowgroup", colspan: cars.length },
            }, () => BasicText(stringResource(MEASURE_LABEL[row.measure]), { style: theme.text.note })));
            Element("tr", {}, () => {
              row.values.forEach((value, at) => key(at, () => Element("td", { modifier: cell.padding({ top: 2 }) }, () => {
                const isBest = row.best.includes(at);
                BasicText(measureText(row.measure, value, locale), {
                  style: theme.text.item, modifier: isBest ? Modifier.css({ "box-shadow": `inset 0 -0.42em 0 ${theme.colors.signal}` }).color(theme.colors.ink) : Modifier.css({ "font-weight": "400" }),
                });
                if (isBest) BasicText(stringResource("compare_best"), { modifier: Modifier.then(visuallyHidden) });
              })));
            });
          });
        }
      });
    });
  });
  BasicText(stringResource("compare_note"), { as: "p", style: theme.text.note, color: theme.colors.soft, modifier: Modifier.padding({ vertical: 20 }) });
  Row({ wrap: true, modifier: Modifier.css({ gap: "14px" }) }, () => {
    if (vm.canAdd) ActionButton(stringResource("compare_add"), { kind: "other", onClick: () => vm.add() });
    if (hasThree) ActionButton(stringResource("compare_remove", cars[2].name), { kind: "other", onClick: () => vm.removeLast() });
  });
};
