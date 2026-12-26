import { BasicText, Column } from "compose-typescript";
import { Breadcrumbs } from "compose-typescript/ui";
import { stringResource } from "../../resources/strings.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { Container } from "./container.ts";

interface PageHeadProps {
  title: string;
  intro?: string;
  /** Pages between the start page and this one. */
  path?: { label: string; href: string }[];
  /** In the path, when the title is too long for it. */
  shortTitle?: string;
}
export const PageHead = ({ title, intro, path = [], shortTitle = title }: PageHeadProps) => {
  Container(() => {
    Breadcrumbs({
      label: stringResource("breadcrumbs"), moreLabel: stringResource("breadcrumbs_more"),
      items: [{ label: stringResource("home"), href: "/" }, ...path, { label: shortTitle }],
    });
    Column({ modifier: Modifier.css({ gap: theme.space.m, "padding-block": "clamp(24px, 4vw, 56px) clamp(36px, 5vw, 72px)" }) }, () => {
      BasicText(title, { as: "h1", style: theme.text.hero, modifier: Modifier.widthIn({ max: "10.4em" }).css({ "text-wrap": "balance" }) });
      if (intro) BasicText(intro, { as: "p", style: theme.text.lead, color: theme.colors.soft, modifier: Modifier.widthIn({ max: "31.7em" }).css({ "text-wrap": "pretty" }) });
    });
  }, Modifier.padding({ top: 20 }));
};
