import { createCode } from "../../shared/code.ts";
import { Reply, type Routes } from "../../shared/http/endpoint.ts";
import { readForm } from "../../shared/http/read-form.ts";
import { CODE_PREFIX } from "./model.ts";
import type { OfferService } from "./service.ts";
import { parseOffer, type Known } from "./validation.ts";

interface Dependencies extends Known {
  service: OfferService;
  /** Throws when this client has sent too many forms. */
  checkRate: (clientKey: string) => void;
}

export const offerRoutes = ({ service, checkRate, ...known }: Dependencies): Routes => ({
  "POST /api/offers": async ({ request, locale, clientKey }) => {
    const { body, isBot } = await readForm(request);
    if (isBot) return new Reply(201, { code: createCode(CODE_PREFIX) });
    const offer = parseOffer(body, locale, known);
    checkRate(clientKey);
    return new Reply(201, { code: service.receive(offer).code });
  },
});
