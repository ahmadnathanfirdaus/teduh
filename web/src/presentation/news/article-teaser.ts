import { BasicText, Column, Link, rememberLocale } from "compose-typescript";
import type { ArticleSummary } from "../../domain/articles/article.ts";
import { stringResource } from "../../resources/strings.ts";
import { formatDay } from "../shared/format.ts";
import { Scene } from "../shared/picture.ts";
import { Modifier } from "../theme/modifier.ts";
import { theme } from "../theme/theme.ts";

export const ArticleDate = (article: ArticleSummary) => {
  BasicText(stringResource("article_date", formatDay(article.publishedOn, rememberLocale()), article.minutes), { as: "p", style: theme.text.note, color: theme.colors.soft });
};

export interface ArticleTeaserProps {
  article: ArticleSummary;
  headingAs?: "h2" | "h3";
  /** The first one of a list is larger. */
  isLarge?: boolean;
}
export const ArticleTeaser = ({ article, headingAs = "h3", isLarge = false }: ArticleTeaserProps) => {
  Link({
    href: `/news/${article.slug}`,
    modifier: Modifier.bare().css({ display: "grid", gap: "18px", "align-content": "start" })
      .md((m) => isLarge ? m.css({ "grid-template-columns": "1.5fr 1fr", gap: "clamp(28px, 4vw, 64px)", "align-items": "end" }) : m),
  }, () => {
    Scene({
      name: article.picture, alt: "", tall: false, sizes: isLarge ? "(max-width: 767px) 90vw, 58vw" : "(max-width: 767px) 90vw, 30vw",
      modifier: Modifier.fillMaxWidth().css({ height: "auto", "aspect-ratio": "16 / 9", background: theme.colors.night }),
    });
    Column({ modifier: Modifier.css({ gap: "8px" }) }, () => {
      BasicText(article.title, { as: headingAs, style: isLarge ? theme.text.title : theme.text.item, modifier: Modifier.css({ "text-wrap": "balance" }) });
      if (isLarge) BasicText(article.summary, { as: "p", color: theme.colors.soft, modifier: Modifier.widthIn({ max: "26.8em" }) });
      ArticleDate(article);
    });
  });
};
