export type ArticleBlock =
  | { type: "paragraph" | "heading"; text: string }
  | { type: "list"; items: string[] };

export interface ArticleSummary {
  slug: string;
  title: string;
  summary: string;
  picture: string;
  alt: string;
  /** ISO date, e.g. "2026-11-02". */
  publishedOn: string;
  minutes: number;
}
export interface Article extends ArticleSummary {
  body: ArticleBlock[];
}

export interface ArticleRepository {
  search(query: string, locale: string, signal?: AbortSignal): Promise<ArticleSummary[]>;
  /** null when the article does not exist. */
  find(slug: string, locale: string, signal?: AbortSignal): Promise<Article | null>;
}
