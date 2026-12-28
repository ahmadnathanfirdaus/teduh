import { ViewModel } from "compose-typescript";
import type { CarSummary, Color, Variant } from "../../domain/cars/car.ts";
import { instalmentsOf, type Instalments, type OfferRequest } from "../../domain/offers/offer.ts";

/** The numbers of an offer, for the form and for the ticket. */
export class OfferViewModel extends ViewModel {
  constructor(readonly cars: CarSummary[], readonly colors: Color[]) {
    super();
  }

  variant(slug: string): Variant {
    const all = this.cars.flatMap((c) => c.variants);
    return all.find((v) => v.slug === slug) ?? all[0];
  }
  carOf(variant: string): CarSummary {
    return this.cars.find((c) => c.variants.some((v) => v.slug === variant)) ?? this.cars[0];
  }
  color(slug: string): Color {
    return this.colors.find((c) => c.slug === slug) ?? this.colors[0];
  }

  priceOf({ variant, color }: Pick<OfferRequest, "variant" | "color">): number {
    return this.variant(variant).priceIdr + this.color(color).priceIdr;
  }
  instalmentsOf(request: Pick<OfferRequest, "variant" | "color" | "downPaymentPercent" | "months">): Instalments {
    return instalmentsOf(this.priceOf(request), request.downPaymentPercent, request.months);
  }
}
