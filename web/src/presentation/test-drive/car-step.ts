import { BasicRadio, BasicRadioGroup, BasicText, Element, key, type FormState } from "compose-typescript";
import type { CarSummary } from "../../domain/cars/car.ts";
import type { TestDriveRequest } from "../../domain/test-drives/test-drive.ts";
import { stringResource } from "../../resources/strings.ts";
import { CarPicture, profile } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const CarStep = (form: FormState<TestDriveRequest>, cars: CarSummary[]) => {
  const { value, onValueChange } = form.field("model");
  BasicRadioGroup({
    label: stringResource("step_car"), value, onValueChange,
    modifier: Modifier.fillMaxWidth().css({ border: "0", padding: "0", margin: "0", display: "grid", "grid-template-columns": "minmax(0, 1fr)", gap: "14px" })
      .sm((m) => m.css({ "grid-template-columns": "repeat(2, minmax(0, 1fr))" })),
  }, () => {
    for (const car of cars) {
      key(car.slug, () => BasicRadio({ value: car.slug, modifier: Modifier.css({ display: "block" }) }, ({ isSelected }) => {
        Element("span", {
          modifier: Modifier.background(theme.colors.mist).padding({ horizontal: 18, top: 26, bottom: 16 }).css({
            display: "grid", gap: "6px", cursor: "pointer",
            "box-shadow": isSelected ? `inset 0 8px 0 ${theme.colors.signal}, inset 0 0 0 2px ${theme.colors.ink}` : `inset 0 0 0 1px ${theme.colors.control}`,
          }),
        }, () => {
          CarPicture({ name: profile(car.slug), alt: "", sizes: "(max-width: 639px) 80vw, 320px" });
          BasicText(car.name, { style: theme.text.item });
        });
      }));
    }
  });
};
