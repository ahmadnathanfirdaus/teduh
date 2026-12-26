import { baseVariant, type Body, type CarSummary } from "./car.ts";

export type SortBy = "price" | "range" | "size";
export interface CarFilter {
  body: Body | "all";
  /** At least this many seats. */
  seats: number;
  /** At most this price, or null for any. */
  maxPriceIdr: number | null;
  sortBy: SortBy;
}
export const NO_FILTER: CarFilter = { body: "all", seats: 0, maxPriceIdr: null, sortBy: "price" };

const ORDER: Record<SortBy, (a: CarSummary, b: CarSummary) => number> = {
  price: (a, b) => baseVariant(a).priceIdr - baseVariant(b).priceIdr,
  range: (a, b) => longestRange(b) - longestRange(a),
  size: (a, b) => a.facts.lengthMm - b.facts.lengthMm,
};

export const longestRange = (car: CarSummary): number => Math.max(...car.variants.map((v) => v.rangeKm));

export const filterCars = (cars: CarSummary[], { body, seats, maxPriceIdr, sortBy }: CarFilter): CarSummary[] =>
  cars
    .filter((c) => (body === "all" || c.body === body) && c.facts.seats >= seats && (maxPriceIdr === null || baseVariant(c).priceIdr <= maxPriceIdr))
    .sort(ORDER[sortBy]);

export const isFiltered = ({ body, seats, maxPriceIdr }: CarFilter): boolean => body !== "all" || seats > 0 || maxPriceIdr !== null;
