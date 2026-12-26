import type { Database } from "bun:sqlite";
import type { Dealer } from "./model.ts";

export const createDealerRepository = (db: Database) => ({
  list: (): Dealer[] =>
    db.query<Dealer, []>(`
      SELECT slug, city, address, phone, latitude, longitude, fast_charging_kw AS fastChargingKw FROM dealers ORDER BY city
    `).all(),
  has: (slug: string): boolean => db.query("SELECT 1 FROM dealers WHERE slug = ?").get(slug) !== null,
});
export type DealerRepository = ReturnType<typeof createDealerRepository>;
