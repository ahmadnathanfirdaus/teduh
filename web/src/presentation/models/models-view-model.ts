import { ViewModel, derivedStateOf, mutableStateOf } from "compose-typescript";
import type { CarSummary } from "../../domain/cars/car.ts";
import { NO_FILTER, filterCars, type CarFilter } from "../../domain/cars/filter-cars.ts";

export class ModelsViewModel extends ViewModel {
  readonly filter = mutableStateOf<CarFilter>(NO_FILTER);
  readonly shown = derivedStateOf(() => filterCars(this.cars, this.filter.value));

  constructor(private readonly cars: CarSummary[]) {
    super();
  }

  change(change: Partial<CarFilter>): void {
    this.filter.value = { ...this.filter.value, ...change };
  }

  /** Keeps the order, because that hides nothing. */
  reset(): void {
    this.filter.value = { ...NO_FILTER, sortBy: this.filter.value.sortBy };
  }
}
