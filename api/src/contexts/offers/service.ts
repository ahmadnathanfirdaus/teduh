import { createCode } from "../../shared/code.ts";
import type { NewOffer, Offer } from "./model.ts";
import type { OfferRepository } from "./repository.ts";

export const createOfferService = (repository: OfferRepository, now: () => Date) => ({
  receive: (input: NewOffer): Offer => {
    const offer = { ...input, code: createCode("PN"), receivedAt: now().toISOString() };
    repository.save(offer);
    return offer;
  },
});
export type OfferService = ReturnType<typeof createOfferService>;
