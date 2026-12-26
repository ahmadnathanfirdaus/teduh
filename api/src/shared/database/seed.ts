import type { Database } from "bun:sqlite";
import articles from "../../../seed/articles.json";
import colors from "../../../seed/colors.json";
import company from "../../../seed/company.json";
import dealers from "../../../seed/dealers.json";
import models from "../../../seed/models.json";

type Row = Record<string, unknown>;
type Texts = Record<string, Row>;
const json = JSON.stringify;

/** The JSON files in seed/ are the source of truth, so content is rewritten on every start. What visitors sent is left alone. */
export const seedContent = (db: Database): void => {
  const insert = (table: string, row: Row) => {
    const columns = Object.keys(row);
    db.query(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map((c) => `$${c}`).join(", ")})`).run(row as never);
  };
  const eachLocale = (texts: Texts, write: (locale: string, text: Row) => void) =>
    Object.entries(texts).forEach(([locale, text]) => write(locale, text));

  db.transaction(() => {
    for (const table of ["company_texts", "colors", "models", "dealers", "articles"]) db.run(`DELETE FROM ${table}`);

    eachLocale(company, (locale, content) => insert("company_texts", { locale, content: json(content) }));

    colors.forEach(({ slug, hex, priceIdr, texts }, position) => {
      insert("colors", { slug, position, hex, price_idr: priceIdr });
      eachLocale(texts, (locale, t) => insert("color_texts", { slug, locale, ...t }));
    });
    models.forEach(({ slug, body, facts, variants, texts }, position) => {
      insert("models", { slug, position, body, facts: json(facts) });
      eachLocale(texts, (locale, t) => insert("model_texts", { slug, locale, ...t, story: json(t.story) }));
      variants.forEach((v, at) => {
        insert("variants", { slug: v.slug, model: slug, position: at, battery_kwh: v.batteryKwh, range_km: v.rangeKm, price_idr: v.priceIdr });
        eachLocale(v.texts, (locale, t) => insert("variant_texts", { slug: v.slug, locale, ...t }));
      });
    });
    dealers.forEach(({ fastChargingKw, ...dealer }) => insert("dealers", { ...dealer, fast_charging_kw: fastChargingKw }));
    articles.forEach(({ slug, texts, ...facts }) => {
      insert("articles", { slug, ...facts });
      eachLocale(texts, (locale, t) => insert("article_texts", { slug, locale, ...t, body: json(t.body) }));
    });
  })();
};
