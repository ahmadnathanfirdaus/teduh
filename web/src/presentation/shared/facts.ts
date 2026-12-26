import { BasicText, Element, Grid, key, type GridProps } from "compose-typescript";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export interface Fact {
  label: string;
  value: string;
  /** What the number leaves out. */
  note?: string;
}
/** Numbers under one roof, as a description list. */
export const Facts = (facts: Fact[], columns: GridProps["columns"]) => {
  useEaveCss();
  Grid({ as: "dl", columns, gap: 32, modifier: Modifier.eave("clamp(8px, 1.5vw, 24px)").css({ margin: "0" }) }, () => {
    for (const f of facts) {
      key(f.label, () => Element("div", { modifier: Modifier.css({ display: "flex", "flex-direction": "column", gap: "4px" }) }, () => {
        BasicText(f.label, { as: "dt", style: theme.text.note, color: theme.colors.soft });
        BasicText(f.value, { as: "dd", style: theme.text.figure, modifier: Modifier.digits().css({ margin: "0" }) });
        if (f.note) BasicText(f.note, { as: "dd", style: theme.text.note, color: theme.colors.soft, modifier: Modifier.css({ margin: "0" }) });
      }));
    }
  });
};
