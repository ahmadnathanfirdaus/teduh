export type ArticleBlock =
  | { type: "paragraph" | "heading"; text: string }
  | { type: "list"; items: string[] };

export interface ArticleSummary {
  slug: string;
  title: string;
  summary: string;
  /** Name of a picture in the website, without its size. */
  picture: string;
  alt: string;
  /** ISO date, e.g. "2026-11-02". */
  publishedOn: string;
  minutes: number;
}
export interface Article extends ArticleSummary {
  body: ArticleBlock[];
}
