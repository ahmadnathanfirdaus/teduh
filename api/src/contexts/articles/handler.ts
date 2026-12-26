import type { Routes } from "../../shared/http/endpoint.ts";
import type { ArticleService } from "./service.ts";

export const articleRoutes = (service: ArticleService): Routes => ({
  "GET /api/articles": ({ locale, query }) => service.search(locale, query.get("query") ?? ""),
  "GET /api/articles/:slug": ({ params, locale }) => service.find(params.slug, locale),
});
