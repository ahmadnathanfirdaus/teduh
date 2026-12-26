import { BasicText, Column, type PageMetaBuilder } from "compose-typescript";
import { getString, stringResource } from "../../resources/strings.ts";
import { ActionLink } from "../shared/action.ts";
import { Container } from "../shared/container.ts";
import { Scene } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const meta: PageMetaBuilder = ({ locale }) => ({ title: `${getString(locale, "not_found_title")} | Teduh`, noindex: true });

const NotFoundPage = () => {
  Container(() => {
    Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start", "padding-block": "clamp(32px, 6vw, 88px)" }) }, () => {
      BasicText(stringResource("not_found_title"), { as: "h1", style: theme.text.hero, modifier: Modifier.widthIn({ max: "8.5em" }) });
      BasicText(stringResource("not_found_text"), { as: "p", style: theme.text.lead, color: theme.colors.soft });
      ActionLink(stringResource("not_found_home"), { href: "/" });
    });
  });
  Scene({ name: "glass", alt: "", tall: false, modifier: Modifier.fillMaxWidth().css({ display: "block", height: "clamp(240px, 42vw, 640px)", background: theme.colors.night }) });
};
export default NotFoundPage;
