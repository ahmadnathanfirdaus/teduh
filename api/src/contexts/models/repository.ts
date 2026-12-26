import type { Database } from "bun:sqlite";
import type { Locale } from "../../shared/locale.ts";
import type { Car, CarSummary, Color, Variant } from "./model.ts";

type Row = Omit<Car, "facts" | "variants" | "story" | "colors"> & { facts: string; story: string };

export const createCarRepository = (db: Database) => {
  const variants = (locale: Locale): (Variant & { model: string })[] =>
    db.query<Variant & { model: string }, [string]>(`
      SELECT v.slug, v.model, t.name, v.battery_kwh AS batteryKwh, v.range_km AS rangeKm, v.price_idr AS priceIdr
      FROM variants v JOIN variant_texts t ON t.slug = v.slug AND t.locale = ? ORDER BY v.position
    `).all(locale);
  const colors = (locale: Locale): Color[] =>
    db.query<Color, [string]>(`
      SELECT c.slug, t.name, c.hex, c.price_idr AS priceIdr
      FROM colors c JOIN color_texts t ON t.slug = c.slug AND t.locale = ? ORDER BY c.position
    `).all(locale);
  const rows = (locale: Locale): Row[] =>
    db.query<Row, [string]>(`
      SELECT m.slug, m.body, m.facts, t.name, t.meaning, t.tagline, t.intro, t.story
      FROM models m JOIN model_texts t ON t.slug = m.slug AND t.locale = ? ORDER BY m.position
    `).all(locale);
  const withVariants = ({ slug, body, facts, name, meaning, tagline, intro }: Row, all: ReturnType<typeof variants>): CarSummary => ({
    slug, body, name, meaning, tagline, intro, facts: JSON.parse(facts),
    variants: all.filter((v) => v.model === slug).map(({ model: _, ...variant }) => variant),
  });

  return {
    list: (locale: Locale): CarSummary[] => {
      const all = variants(locale);
      return rows(locale).map((row) => withVariants(row, all));
    },
    find: (slug: string, locale: Locale): Car | null => {
      const row = rows(locale).find((r) => r.slug === slug);
      return row ? { ...withVariants(row, variants(locale)), story: JSON.parse(row.story), colors: colors(locale) } : null;
    },
    colors,
    has: (table: "models" | "variants" | "colors", slug: string): boolean =>
      db.query(`SELECT 1 FROM ${table} WHERE slug = ?`).get(slug) !== null,
  };
};
export type CarRepository = ReturnType<typeof createCarRepository>;
