import type { OfferRequest } from "../../domain/offers/offer.ts";

/** What the ticket shows. Not who asked, because it is part of the address of the page. */
export type ReceivedOffer = Pick<OfferRequest, "variant" | "color" | "dealer" | "downPaymentPercent" | "months"> & { code: string };

export const addressOf = ({ code, variant, color, dealer, downPaymentPercent, months }: ReceivedOffer): string =>
  `/offer/received?${new URLSearchParams({ code, variant, color, dealer, down: String(downPaymentPercent), months: String(months) })}`;

/** null when somebody opened the page without having sent anything. */
export const readReceived = (query: URLSearchParams): ReceivedOffer | null => {
  const text = (name: string) => query.get(name) ?? "";
  if (!/^[A-Z]{2}-[A-Z0-9]{4,12}$/.test(text("code"))) return null;
  return { code: text("code"), variant: text("variant"), color: text("color"), dealer: text("dealer"), downPaymentPercent: Number(text("down")) || 0, months: Number(text("months")) || 12 };
};
