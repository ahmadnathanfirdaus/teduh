import { BasicText, Column } from "compose-typescript";
import { stringResource } from "../../resources/strings.ts";
import { theme } from "../theme/theme.ts";
import { Modifier } from "../theme/modifier.ts";
import { ActionButton } from "./action.ts";
import { Container } from "./container.ts";

/** Instead of a page that could not be loaded or shown. */
export const ErrorPage = (retry: () => void) => {
  Container(() => {
    Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start", "padding-block": theme.space.section }) }, () => {
      BasicText(stringResource("error_title"), { as: "h1", style: theme.text.title });
      BasicText(stringResource("error_body"), { as: "p", style: theme.text.lead });
      ActionButton(stringResource("retry"), { onClick: retry });
    });
  });
};
