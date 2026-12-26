import { baseVariant, type CarSummary } from "./car.ts";

/** What can be compared, with the direction that is better. null where neither is. */
const MEASURES = {
  price: { of: (c: CarSummary) => baseVariant(c).priceIdr, better: "low" },
  range: { of: (c: CarSummary) => baseVariant(c).rangeKm, better: "high" },
  battery: { of: (c: CarSummary) => baseVariant(c).batteryKwh, better: null },
  fastCharging: { of: (c: CarSummary) => c.facts.dcMinutes, better: "low" },
  seats: { of: (c: CarSummary) => c.facts.seats, better: "high" },
  luggage: { of: (c: CarSummary) => c.facts.luggageL, better: "high" },
  acceleration: { of: (c: CarSummary) => c.facts.accelerationS, better: "low" },
  power: { of: (c: CarSummary) => c.facts.powerKw, better: "high" },
  width: { of: (c: CarSummary) => c.facts.widthMm, better: null },
  length: { of: (c: CarSummary) => c.facts.lengthMm, better: null },
  turningCircle: { of: (c: CarSummary) => c.facts.turningCircleM, better: "low" },
  clearance: { of: (c: CarSummary) => c.facts.clearanceMm, better: "high" },
  wading: { of: (c: CarSummary) => c.facts.wadingMm, better: "high" },
} as const satisfies Record<string, { of: (car: CarSummary) => number; better: "low" | "high" | null }>;

export type Measure = keyof typeof MEASURES;
export const MAX_COMPARED = 3;

export interface ComparedRow {
  measure: Measure;
  values: number[];
  /** Places of the best values. Empty when all are equal, or when there is no better or worse. */
  best: number[];
}

export const compareCars = (cars: CarSummary[]): ComparedRow[] =>
  (Object.keys(MEASURES) as Measure[]).map((measure) => {
    const { of, better } = MEASURES[measure];
    const values = cars.map(of);
    const winner = better === "low" ? Math.min(...values) : Math.max(...values);
    const isTie = values.every((v) => v === values[0]);
    return { measure, values, best: better === null || isTie ? [] : values.flatMap((v, i) => (v === winner ? [i] : [])) };
  });

/** Reads which cars an address asks for, and fills up to two with the first ones that are left. */
export const chooseCompared = (all: CarSummary[], asked: string[]): string[] => {
  const known = [...new Set(asked)].filter((slug) => all.some((c) => c.slug === slug)).slice(0, MAX_COMPARED);
  const others = all.map((c) => c.slug).filter((slug) => !known.includes(slug));
  return known.length >= 2 ? known : [...known, ...others].slice(0, 2);
};
