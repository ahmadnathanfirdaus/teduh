import type { Measure } from "../../domain/cars/compare-cars.ts";
import type { Body } from "../../domain/cars/car.ts";
import type { SortBy } from "../../domain/cars/filter-cars.ts";
import type { StringKey } from "../../resources/strings.ts";

/** String resource keys for values that come from the domain. */
export const BODY_LABEL = {
  all: "body_all", city: "body_city", crossover: "body_crossover", family: "body_family", utility: "body_utility",
} as const satisfies Record<Body | "all", StringKey>;

export const SORT_LABEL = { price: "sort_price", range: "sort_range", size: "sort_size" } as const satisfies Record<SortBy, StringKey>;

export const MEASURE_LABEL = {
  price: "measure_price", range: "measure_range", battery: "measure_battery", fastCharging: "measure_fast_charging", seats: "measure_seats",
  luggage: "measure_luggage", acceleration: "measure_acceleration", power: "measure_power", width: "measure_width", length: "measure_length",
  turningCircle: "measure_turning_circle", clearance: "measure_clearance", wading: "measure_wading",
} as const satisfies Record<Measure, StringKey>;
