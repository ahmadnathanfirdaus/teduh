import { NotFound } from "../../shared/http/errors.ts";
import type { Locale } from "../../shared/locale.ts";
import type { Article, ArticleSummary } from "./model.ts";
import type { ArticleRepository } from "./repository.ts";

const MAX_QUERY_LENGTH = 100;

export const createArticleService = (repository: ArticleRepository) => ({
  search: (locale: Locale, query: string): ArticleSummary[] =>
    repository.search(locale, query.trim().slice(0, MAX_QUERY_LENGTH)),
  find: (slug: string, locale: Locale): Article => {
    const article = repository.find(slug, locale);
    if (!article) throw new NotFound();
    return article;
  },
});
export type ArticleService = ReturnType<typeof createArticleService>;
