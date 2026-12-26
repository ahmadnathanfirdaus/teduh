import { rememberViewModel, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { articles } from "../../../di/container.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { NewsScreen } from "../../news/news-screen.ts";
import { NewsViewModel } from "../../news/news-view-model.ts";
import { Container } from "../../shared/container.ts";
import { PageHead } from "../../shared/page-head.ts";
import { Modifier } from "../../theme/modifier.ts";
import { theme } from "../../theme/theme.ts";

export const load = ({ locale, signal }: LoadContext) => articles.search("", locale, signal);

export const meta: PageMetaBuilder<typeof load> = ({ locale }) => ({
  title: `${getString(locale, "nav_news")} | Teduh`,
  description: getString(locale, "news_meta_description"),
});

const NewsPage = ({ data, locale }: PageProps<typeof load>) => {
  const vm = rememberViewModel(() => new NewsViewModel(data, articles, locale));
  PageHead({ title: stringResource("nav_news") });
  Container(() => NewsScreen(vm), Modifier.css({ "padding-bottom": theme.space.section }));
};
export default NewsPage;
