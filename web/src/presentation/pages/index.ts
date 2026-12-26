import { BasicText, Column, Grid, Row, key, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { articles, cars, companies } from "../../di/container.ts";
import { getString, stringResource } from "../../resources/strings.ts";
import { FilmButton, FilmPicture, rememberFilm } from "../home/film.ts";
import { Lineup } from "../home/lineup.ts";
import { Tasks } from "../home/tasks.ts";
import { ArticleTeaser } from "../news/article-teaser.ts";
import { ActionLink } from "../shared/action.ts";
import { Section } from "../shared/container.ts";
import { PictureStage, Stage } from "../shared/stage.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const load = async ({ locale, signal }: LoadContext) => {
  const [company, carList, news] = await Promise.all([companies.profile(locale, signal), cars.list(locale, signal), articles.search("", locale, signal)]);
  return { company, cars: carList, news: news.slice(0, 3) };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale, data: { company } }) => ({
  title: getString(locale, "home_meta_title"),
  description: getString(locale, "home_meta_description"),
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    description: getString(locale, "footer_sample"),
    url: import.meta.env.VITE_SITE_URL,
    logo: `${import.meta.env.VITE_SITE_URL}/favicon.svg`,
  },
});

const HomePage = ({ data }: PageProps<typeof load>) => {
  const film = rememberFilm();
  PictureStage({ height: "screen", behind: () => FilmPicture(film), over: () => FilmButton(film), labelledBy: "opening" }, () => {
    Column({ modifier: Modifier.css({ gap: theme.space.m, "align-items": "flex-start" }).padding({ right: 64 }) }, () => {
      BasicText(stringResource("home_title"), { as: "h1", style: theme.text.hero, modifier: Modifier.id("opening").widthIn({ max: "6.7em" }) });
      ActionLink(stringResource("home_see_selasar"), { href: "/models/selasar", modifier: Modifier.margin({ top: 8 }) });
    });
  });
  Tasks();
  Stage({
    id: "stage-eave", picture: "eave", alt: stringResource("home_eave_alt"), title: stringResource("home_eave_title"), text: stringResource("home_eave_text"),
    action: { label: stringResource("home_eave_action"), href: "/news/why-our-roof-is-wider-than-the-glass" },
  });
  Lineup(data.cars);
  Stage({
    id: "stage-lane", picture: "lane", alt: stringResource("home_lane_alt"), title: stringResource("home_lane_title"), text: stringResource("home_lane_text"),
    action: { label: stringResource("home_lane_action"), href: "/models/payung" },
  });
  Stage({
    id: "stage-charge", picture: "charge", alt: stringResource("home_charge_alt"), title: stringResource("home_charge_title"), text: stringResource("home_charge_text"),
    action: { label: stringResource("home_charge_action"), href: "/electric" },
  });
  Section({ labelledBy: "news" }, () => {
    Row({ wrap: true, modifier: Modifier.fillMaxWidth().css({ "justify-content": "space-between", "align-items": "end", gap: "20px", "margin-bottom": theme.space.xl }) }, () => {
      BasicText(stringResource("home_news_title"), { as: "h2", style: theme.text.title, modifier: Modifier.id("news") });
      ActionLink(stringResource("home_news_all"), { href: "/news", kind: "other" });
    });
    Grid({ columns: { base: 1, md: 3 }, gap: "clamp(32px, 3.5vw, 56px)" }, () => {
      for (const article of data.news) key(article.slug, () => ArticleTeaser({ article }));
    });
  });
  Stage({
    id: "stage-dealers", picture: "showroom", alt: stringResource("home_dealers_alt"), title: stringResource("home_dealers_title"), text: stringResource("home_dealers_text"),
    action: { label: stringResource("home_dealers_action"), href: "/dealers" },
  });
};
export default HomePage;
