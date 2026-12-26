import { createCode } from "../../shared/code.ts";
import { CODE_PREFIX, type NewOffer, type Offer } from "./model.ts";
import type { OfferRepository } from "./repository.ts";

export const createOfferService = (repository: OfferRepository, now: () => Date) => ({
  receive: (input: NewOffer): Offer => {
    const offer = { ...input, code: createCode(CODE_PREFIX), receivedAt: now().toISOString() };
    repository.save(offer);
    return offer;
  },
});
export type OfferService = ReturnType<typeof createOfferService>;
