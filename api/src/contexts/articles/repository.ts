import type { Database } from "bun:sqlite";
import type { Locale } from "../../shared/locale.ts";
import type { Article, ArticleSummary } from "./model.ts";

const SUMMARY = "a.slug, t.title, t.summary, t.alt, a.picture, a.published_on AS publishedOn, a.minutes";
const FROM = "FROM articles a JOIN article_texts t ON t.slug = a.slug AND t.locale = $locale";

/** Makes %, _ and \ match literally inside LIKE. */
const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

export const createArticleRepository = (db: Database) => ({
  search: (locale: Locale, text: string): ArticleSummary[] =>
    db.query<ArticleSummary, { locale: string; pattern: string }>(`
      SELECT ${SUMMARY} ${FROM}
      WHERE t.title LIKE $pattern ESCAPE '\\' OR t.summary LIKE $pattern ESCAPE '\\' OR t.body LIKE $pattern ESCAPE '\\'
      ORDER BY a.published_on DESC
    `).all({ locale, pattern: `%${escapeLike(text)}%` }),

  find: (slug: string, locale: Locale): Article | null => {
    const row = db.query<ArticleSummary & { body: string }, { locale: string; slug: string }>(
      `SELECT ${SUMMARY}, t.body ${FROM} WHERE a.slug = $slug`,
    ).get({ locale, slug });
    return row && { ...row, body: JSON.parse(row.body) };
  },
});
export type ArticleRepository = ReturnType<typeof createArticleRepository>;
