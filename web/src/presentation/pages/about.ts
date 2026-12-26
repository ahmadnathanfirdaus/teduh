import { BasicText, Column, Element, Grid, key, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { Timeline } from "compose-typescript/ui";
import { companies } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { Section } from "../shared/container.ts";
import { Scene } from "../shared/picture.ts";
import { PictureStage, Stage, besideText } from "../shared/stage.ts";
import { Modifier, useEaveCss } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = ({ locale, signal }: LoadContext) => companies.profile(locale, signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_about")} | Teduh`,
  description: getString(locale, "about_meta_description"),
});

const AboutPage = ({ data }: PageProps<typeof load>) => {
  useEaveCss();
  PictureStage({ labelledBy: "about", behind: () => Scene({ name: "shelter", alt: stringResource("home_film_alt"), priority: true, modifier: Modifier.cover().then(besideText) }) }, () => {
    BasicText(stringResource("about_title"), { as: "h1", style: theme.text.hero, modifier: Modifier.id("about").widthIn({ max: "7.9em" }) });
  });
  Section({}, () => {
    Grid({ columns: { base: 1, lg: 2 }, gap: "clamp(24px, 5vw, 96px)" }, () => {
      data.about.forEach((paragraph, at) => key(at, () => BasicText(paragraph, { as: "p", style: at ? theme.text.lead : theme.text.section, modifier: Modifier.css({ "text-wrap": "pretty", "font-weight": at ? "400" : "450" }) })));
    });
  });
  Section({ background: theme.colors.mist, labelledBy: "principles" }, () => {
    BasicText(stringResource("about_principles"), { as: "h2", style: theme.text.title, modifier: Modifier.id("principles").margin({ bottom: theme.space.xl }) });
    Column({ modifier: Modifier.fillMaxWidth().css({ gap: "clamp(36px, 4vw, 56px)" }) }, () => {
      for (const p of data.principles) {
        key(p.title, () => Element("div", { modifier: Modifier.fillMaxWidth().eave("clamp(8px, 1.5vw, 24px)") }, () => {
          Grid({ columns: { base: 1, md: "1fr 1.4fr" }, gap: "10px clamp(24px, 5vw, 96px)" }, () => {
            BasicText(p.title, { as: "h3", style: theme.text.section });
            BasicText(p.body, { as: "p", style: theme.text.lead, modifier: Modifier.widthIn({ max: "31.7em" }) });
          });
        }));
      }
    });
  });
  Stage({ id: "works", picture: "works", alt: stringResource("about_works_alt"), title: stringResource("about_works_title"), text: stringResource("about_works_text"), action: { label: stringResource("nav_dealers"), href: "/dealers" } });
  Section({ labelledBy: "years" }, () => {
    Grid({ columns: { base: 1, lg: "1fr 1.4fr" }, gap: "clamp(32px, 5vw, 96px)" }, () => {
      BasicText(stringResource("about_years"), { as: "h2", style: theme.text.title, modifier: Modifier.id("years") });
      Timeline({ label: stringResource("about_years"), items: data.timeline.map((t) => ({ title: t.title, time: t.year, dateTime: t.year, content: () => BasicText(t.body, { as: "p", color: theme.colors.soft }) })) });
    });
  });
};
export default AboutPage;
