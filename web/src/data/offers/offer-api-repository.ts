import type { HttpClient } from "compose-typescript/network";
import type { OfferField, OfferRepository } from "../../domain/offers/offer.ts";
import type { FieldErrorCode } from "../../domain/shared/person.ts";
import { sendForm } from "../http/send-form.ts";

type Errors = Partial<Record<OfferField, FieldErrorCode>>;

export const createOfferApiRepository = (http: HttpClient): OfferRepository => ({
  send: async (request, locale, signal) => {
    const answer = await sendForm<Errors>(http, "/api/offers", request, locale, signal);
    if (answer.outcome === "accepted") return { outcome: "received", code: answer.code };
    return answer.outcome === "conflict" ? { outcome: "unavailable" } : answer;
  },
});
