import { ViewModel, mutableStateOf } from "compose-typescript";
import type { CarSummary, Color, Variant } from "../../domain/cars/car.ts";
import { instalmentsOf, type Instalments, type OfferRepository, type OfferRequest, type OfferResult } from "../../domain/offers/offer.ts";

export interface ReceivedOffer {
  code: string;
  request: OfferRequest;
}

export class OfferViewModel extends ViewModel {
  readonly received = mutableStateOf<ReceivedOffer | null>(null);

  constructor(
    private readonly offers: OfferRepository,
    private readonly locale: string,
    readonly cars: CarSummary[],
    readonly colors: Color[],
  ) {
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

  async send(request: OfferRequest, signal?: AbortSignal): Promise<OfferResult> {
    const result = await this.offers.send(request, this.locale, signal);
    if (!signal?.aborted && result.outcome === "received") this.received.value = { code: result.code, request };
    return result;
  }
  startOver(): void {
    this.received.value = null;
  }
}
