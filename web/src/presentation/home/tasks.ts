import { BasicText, Element, Grid, Icon, Link, key } from "compose-typescript";
import { stringResource } from "../../resources/strings.ts";
import { Section } from "../shared/container.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

const TASKS = [
  { href: "/prices", title: "task_prices", text: "task_prices_text" },
  { href: "/test-drive", title: "task_test_drive", text: "task_test_drive_text" },
  { href: "/offer", title: "task_offer", text: "task_offer_text" },
] as const;
const ARROW = "M4 12h15M13 6l6 6-6 6";

/** The three things that most people come for, each below a roof of its own. */
export const Tasks = () => {
  useEaveCss();
  Section({}, () => {
    Grid({ as: "ul", columns: { base: 1, md: 3 }, gap: "clamp(44px, 5vw, 84px)", modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }) }, () => {
      for (const task of TASKS) {
        key(task.href, () => Element("li", { modifier: Modifier.css({ display: "grid" }) }, () => {
          Link({ href: task.href, modifier: Modifier.bare().eave("clamp(8px, 1.2vw, 18px)").css({ display: "flex", "flex-direction": "column", gap: "10px" }) }, () => {
            BasicText(stringResource(task.title), { as: "h2", style: theme.text.title });
            BasicText(stringResource(task.text), { as: "p", style: theme.text.body, color: theme.colors.soft, modifier: Modifier.widthIn({ max: "19.5em" }) });
            Icon(ARROW, { size: 30, strokeWidth: 2, modifier: Modifier.margin({ top: 12 }) });
          });
        }));
      }
    });
  });
};
