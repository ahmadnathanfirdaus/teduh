import { createHttpClient } from "compose-typescript/network";
import { createOfferApiRepository } from "../data/offers/offer-api-repository.ts";
import type { OfferRepository } from "../domain/offers/offer.ts";

/**
 * Offers that this server sends on for a visitor. The API limits how often somebody may ask, so it has to know who that is. It only
 * believes that from a server with the same secret.
 */
export const offersOf = (visitor: string | null): OfferRepository => createOfferApiRepository(createHttpClient({
  baseUrl: process.env.API_URL ?? import.meta.env.VITE_API_URL,
  headers: (): Record<string, string> => (process.env.API_SECRET && visitor ? { "X-Api-Secret": process.env.API_SECRET, "X-Visitor": visitor } : {}),
}));
