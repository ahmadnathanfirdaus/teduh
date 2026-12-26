import { ValidationFailed } from "../../shared/http/errors.ts";
import type { Locale } from "../../shared/locale.ts";
import { readObject, readPerson } from "../../shared/person.ts";
import { DOWN_PAYMENT, MONTHS, type NewOffer } from "./model.ts";

export interface Known {
  isVariant: (slug: string) => boolean;
  isColor: (slug: string) => boolean;
  isDealer: (slug: string) => boolean;
}

/** Checks an untrusted request body. Error codes match the ones used by the website. */
export const parseOffer = (body: unknown, locale: Locale, known: Known): NewOffer => {
  const input = readObject(body);
  const errors: Record<string, string> = {};
  const person = readPerson(input, errors);
  const choice = (field: string, isKnown: (value: string) => boolean): string => {
    const value = typeof input[field] === "string" ? input[field] : "";
    if (!value) errors[field] = "required";
    else if (!isKnown(value)) errors[field] = "invalid";
    return value;
  };
  const variant = choice("variant", known.isVariant);
  const color = choice("color", known.isColor);
  const dealer = choice("dealer", known.isDealer);
  const downPaymentPercent = Number(input.downPaymentPercent);
  if (!Number.isInteger(downPaymentPercent) || downPaymentPercent < DOWN_PAYMENT.min || downPaymentPercent > DOWN_PAYMENT.max) errors.downPaymentPercent = "invalid";
  const months = Number(input.months);
  if (!MONTHS.some((m) => m === months)) errors.months = "invalid";
  if (Object.keys(errors).length) throw new ValidationFailed(errors);
  return { locale, variant, color, dealer, downPaymentPercent, months, ...person };
};
