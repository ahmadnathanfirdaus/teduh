import type { FieldErrorCode, Person } from "../shared/person.ts";

export const MONTHS = [12, 24, 36, 48, 60] as const;
export const DOWN_PAYMENT = { min: 20, max: 60, step: 5 } as const;
/** Flat interest per year in the example, as car loans are quoted here. */
export const YEARLY_INTEREST = 0.039;

export interface Instalments {
  downPaymentIdr: number;
  loanIdr: number;
  monthlyIdr: number;
  totalIdr: number;
}
/** Rounded up to a thousand rupiah, so nothing is missing at the end. */
const up = (idr: number) => Math.ceil(idr / 1000) * 1000;

export const instalmentsOf = (priceIdr: number, downPaymentPercent: number, months: number): Instalments => {
  const downPaymentIdr = Math.round((priceIdr * downPaymentPercent) / 100);
  const loanIdr = priceIdr - downPaymentIdr;
  const monthlyIdr = up((loanIdr * (1 + (YEARLY_INTEREST * months) / 12)) / months);
  return { downPaymentIdr, loanIdr, monthlyIdr, totalIdr: downPaymentIdr + monthlyIdr * months };
};

export interface OfferRequest extends Person {
  variant: string;
  color: string;
  dealer: string;
  downPaymentPercent: number;
  months: number;
}
export type OfferField = keyof Omit<OfferRequest, "website">;
export type OfferResult =
  | { outcome: "received"; code: string }
  | { outcome: "invalid"; errors: Partial<Record<OfferField, FieldErrorCode>> }
  | { outcome: "too_many" | "unavailable" };

export interface OfferRepository {
  send(request: OfferRequest, locale: string, signal?: AbortSignal): Promise<OfferResult>;
}
