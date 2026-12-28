import { Rules, type FormErrors, type PageFormDefinition } from "compose-typescript";
import type { OfferRequest, OfferResult } from "../../domain/offers/offer.ts";
import { getString } from "../../resources/strings.ts";
import { NOBODY, errorText, personRules, toFormErrors } from "../shared/person-rules.ts";

/** What a link from a car can bring along. */
export type ChosenCar = Partial<Pick<OfferRequest, "variant" | "color">>;

/** For the page and for the server, which checks the same again. */
export const offerForm = (locale: string, chosen: ChosenCar = {}): PageFormDefinition<OfferRequest> => ({
  initial: { variant: "selasar", color: "turmeric", dealer: "", downPaymentPercent: 30, months: 36, ...NOBODY, ...chosen },
  rules: { dealer: Rules.required(() => errorText(locale, "dealer", "required")), ...personRules(locale) },
  // Nobody agrees to something by reloading.
  except: ["consent", "website"],
});

export const offerErrors = (locale: string, result: Exclude<OfferResult, { outcome: "received" }>): FormErrors =>
  result.outcome === "invalid" ? toFormErrors(locale, result.errors) : { "": getString(locale, result.outcome === "too_many" ? "error_too_many" : "error_unavailable") };
