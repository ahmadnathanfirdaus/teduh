import type { Database } from "bun:sqlite";
import type { Offer } from "./model.ts";

export const createOfferRepository = (db: Database) => ({
  save: (offer: Offer): void => {
    db.query(`
      INSERT INTO offers (code, received_at, locale, variant, color, dealer, down_payment_percent, months, name, phone, email)
      VALUES ($code, $receivedAt, $locale, $variant, $color, $dealer, $downPaymentPercent, $months, $name, $phone, $email)
    `).run({ ...offer });
  },
  latest: (limit: number): Offer[] =>
    db.query<Offer, [number]>(`
      SELECT code, received_at AS receivedAt, locale, variant, color, dealer, down_payment_percent AS downPaymentPercent, months, name, phone, email
      FROM offers ORDER BY received_at DESC LIMIT ?
    `).all(limit),
});
export type OfferRepository = ReturnType<typeof createOfferRepository>;
