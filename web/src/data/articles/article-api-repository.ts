import type { HttpClient } from "compose-typescript/network";
import type { Article, ArticleRepository, ArticleSummary } from "../../domain/articles/article.ts";
import { findOrNull } from "../http/find-or-null.ts";

export const createArticleApiRepository = (http: HttpClient): ArticleRepository => ({
  search: (query, locale, signal) => http.get<ArticleSummary[]>("/api/articles", { query: { query, locale }, signal }),
  find: (slug, locale, signal) => findOrNull(http.get<Article>(`/api/articles/${encodeURIComponent(slug)}`, { query: { locale }, signal })),
});
