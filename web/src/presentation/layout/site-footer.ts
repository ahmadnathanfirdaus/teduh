import { BasicText, Column, Element, Grid, Link, key } from "compose-typescript";
import type { Company } from "../../domain/company/company.ts";
import { stringResource } from "../../resources/strings.ts";
import { Container } from "../shared/container.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";
import { MENU, TASKS } from "./navigation.ts";

const link = Modifier.bare().css({ display: "inline-block" }).padding({ vertical: 9 }).hover((m) => m.css({ "text-decoration": "underline" }));

export const SiteFooter = (company: Company) => {
  Element("footer", { modifier: Modifier.fillMaxWidth().background(theme.colors.mist).css({ "padding-block": "clamp(56px, 7vw, 96px) 40px" }) }, () => Container(() => {
    Grid({ columns: { base: 2, md: "1.6fr 1fr 1fr" }, gap: "40px 24px" }, () => {
      Column({ modifier: Modifier.css({ gap: theme.space.m, "grid-column": "1 / -1" }).md((m) => m.css({ "grid-column": "auto" })) }, () => {
        BasicText(company.tagline, { as: "p", style: theme.text.section, modifier: Modifier.widthIn({ max: "9.8em" }) });
        Column({ as: "address", modifier: Modifier.css({ "font-style": "normal", gap: "2px" }) }, () => {
          BasicText(company.address);
          BasicText(company.phone);
          BasicText(company.email);
        });
      });
      for (const [at, links] of [MENU, TASKS].entries()) {
        key(at, () => Column({ as: "ul", modifier: Modifier.css({ margin: "0", padding: "0", "list-style": "none" }) }, () => {
          for (const item of links) key(item.href, () => Element("li", {}, () => Link({ href: item.href, modifier: link }, () => BasicText(stringResource(item.label)))));
        }));
      }
    });
    // The most important line of the site: it looks like a real company, and is none.
    Element("p", { modifier: Modifier.margin({ top: "clamp(40px, 6vw, 80px)" }).padding({ top: 20 }).css({ "border-top": `1px solid ${theme.colors.control}` }).widthIn({ max: "none" }) }, () => {
      BasicText(stringResource("footer_sample"), { as: "strong", style: theme.text.label });
      BasicText(` ${stringResource("footer_sample_more")}`, { style: theme.text.body });
    });
  }));
};
