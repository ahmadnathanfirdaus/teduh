import type { Locale } from "../../shared/locale.ts";
import type { Person } from "../../shared/person.ts";

/** "QT" as in quote: an O would be read as a zero. */
export const CODE_PREFIX = "QT";
export const MONTHS = [12, 24, 36, 48, 60] as const;
export const DOWN_PAYMENT = { min: 20, max: 60 } as const;

export interface NewOffer extends Person {
  locale: Locale;
  variant: string;
  color: string;
  dealer: string;
  downPaymentPercent: number;
  months: number;
}
export interface Offer extends NewOffer {
  code: string;
  receivedAt: string;
}
