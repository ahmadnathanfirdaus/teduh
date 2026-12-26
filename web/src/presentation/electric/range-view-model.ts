import { ViewModel, derivedStateOf, mutableStateOf } from "compose-typescript";
import { baseVariant, type CarSummary } from "../../domain/cars/car.ts";
import { chargeAtHome } from "../../domain/range/charge-at-home.ts";
import { ROUTES, estimateRange, reachOf, type Trip } from "../../domain/range/estimate-range.ts";

export const SOCKETS = [1.3, 2.2, 7.4] as const;

export class RangeViewModel extends ViewModel {
  readonly slug = mutableStateOf("");
  readonly trip = mutableStateOf<Trip>({ road: "city", cooling: true, rain: false, people: 2 });
  readonly kmPerDay = mutableStateOf(40);
  readonly socketKw = mutableStateOf<number>(SOCKETS[1]);

  readonly car = derivedStateOf(() => this.cars.find((c) => c.slug === this.slug.value) ?? this.cars[0]);
  readonly estimate = derivedStateOf(() => estimateRange({ ...baseVariant(this.car.value), coolingKw: this.car.value.facts.coolingKw }, this.trip.value));
  /** Compared with the number from the laboratory, 0..1. */
  readonly share = derivedStateOf(() => Math.min(1, this.estimate.value.km / baseVariant(this.car.value).rangeKm));
  readonly routes = derivedStateOf(() => ROUTES.map((route) => ({ ...route, reach: reachOf(this.estimate.value.km, route.km) })));
  readonly home = derivedStateOf(() => chargeAtHome(this.kmPerDay.value, this.estimate.value.kwhPer100Km, this.socketKw.value));

  constructor(readonly cars: CarSummary[], first = "selasar") {
    super();
    this.slug.value = first;
  }

  changeTrip(change: Partial<Trip>): void {
    this.trip.value = { ...this.trip.value, ...change };
  }
}
