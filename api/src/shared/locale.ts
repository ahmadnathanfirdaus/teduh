export const LOCALES = ["id", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Falls back to Indonesian, so an unknown language never breaks a page. */
export const parseLocale = (value: string | null): Locale =>
  LOCALES.find((l) => l === value) ?? "id";
