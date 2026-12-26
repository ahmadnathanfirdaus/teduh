import { BasicText, Column, Element, Grid, key, notFound, type LoadContext, type PageMetaBuilder, type PageProps } from "compose-typescript";
import { articles } from "../../../di/container.ts";
import type { ArticleBlock } from "../../../domain/articles/article.ts";
import { getString, stringResource } from "../../../resources/strings.ts";
import { ArticleDate, ArticleTeaser } from "../../news/article-teaser.ts";
import { Container, Section } from "../../shared/container.ts";
import { PageHead } from "../../shared/page-head.ts";
import { Scene } from "../../shared/picture.ts";
import { Modifier } from "../../theme/modifier.ts";
import { theme } from "../../theme/theme.ts";

export const staticPaths = async ({ locale, signal }: { locale: string; signal: AbortSignal }) =>
  (await articles.search("", locale, signal)).map(({ slug }) => ({ slug }));

export const load = async ({ params, locale, signal }: LoadContext) => {
  const [article, all] = await Promise.all([articles.find(params.slug, locale, signal), articles.search("", locale, signal)]);
  if (!article) return notFound();
  return { article, others: all.filter((a) => a.slug !== article.slug).slice(0, 3) };
};

export const meta: PageMetaBuilder<typeof load> = ({ locale, data: { article } }) => ({
  title: `${article.title} | Teduh`,
  description: article.summary,
  type: "article",
  jsonLd: {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: `${article.summary} ${getString(locale, "footer_sample")}`,
    datePublished: article.publishedOn,
    inLanguage: locale,
    author: { "@type": "Organization", name: "Teduh" },
  },
});

const Block = (block: ArticleBlock) => {
  if (block.type !== "list") {
    const isHeading = block.type === "heading";
    return BasicText(block.text, { as: isHeading ? "h2" : "p", style: isHeading ? theme.text.section : theme.text.lead, modifier: isHeading ? Modifier.margin({ top: 24 }) : Modifier });
  }
  Element("ul", { modifier: Modifier.css({ margin: "0", "padding-inline-start": "1.2em", display: "grid", gap: "10px" }) }, () => {
    for (const item of block.items) key(item, () => BasicText(item, { as: "li", style: theme.text.lead, modifier: Modifier.css({ "padding-inline-start": "0.2em" }) }));
  });
};

const ArticlePage = ({ data: { article, others } }: PageProps<typeof load>) => {
  Element("article", {}, () => {
    PageHead({ title: article.title, intro: article.summary, path: [{ label: stringResource("nav_news"), href: "/news" }] });
    Scene({
      name: article.picture, alt: article.alt, tall: false, priority: true,
      modifier: Modifier.fillMaxWidth().css({ display: "block", height: "clamp(260px, 52vw, 860px)", background: theme.colors.night }),
    });
    Container(() => {
      Column({ modifier: Modifier.fillMaxWidth().widthIn({ max: theme.widths.text }).css({ gap: "22px", "margin-inline": "auto", "padding-block": "clamp(40px, 6vw, 88px)" }) }, () => {
        ArticleDate(article);
        article.body.forEach((block, at) => key(at, () => Block(block)));
      });
    });
  });
  Section({ background: theme.colors.mist, labelledBy: "more" }, () => {
    BasicText(stringResource("news_more"), { as: "h2", style: theme.text.title, modifier: Modifier.id("more").margin({ bottom: theme.space.xl }) });
    Grid({ columns: { base: 1, md: 3 }, gap: "clamp(32px, 3.5vw, 56px)" }, () => {
      for (const other of others) key(other.slug, () => ArticleTeaser({ article: other }));
    });
  });
};
export default ArticlePage;
