export type Road = "jam" | "city" | "toll";

export interface Trip {
  road: Road;
  cooling: boolean;
  rain: boolean;
  /** People in the car, the driver included. */
  people: number;
}
export interface Battery {
  batteryKwh: number;
  /** From the laboratory, without air conditioning. */
  rangeKm: number;
  coolingKw: number;
}
export interface RangeEstimate {
  km: number;
  kwhPer100Km: number;
  /** How much of the energy goes into cooling, 0..1. */
  coolingShare: number;
}

/**
 * Average speed, and how much more or less energy the motor needs than in the laboratory. Little speed means little air to
 * push aside, but also many hours in which the air conditioning runs.
 */
const ROADS: Record<Road, { speedKmh: number; factor: number }> = {
  jam: { speedKmh: 16, factor: 0.95 },
  city: { speedKmh: 35, factor: 1.02 },
  toll: { speedKmh: 90, factor: 1.27 },
};
const RAIN = 1.06;
/** Every person after the first. */
const PER_PERSON = 0.008;

/** A rough estimate, meant to be honest and not to be exact. */
export const estimateRange = ({ batteryKwh, rangeKm, coolingKw }: Battery, { road, cooling, rain, people }: Trip): RangeEstimate => {
  const { speedKmh, factor } = ROADS[road];
  const motor = (batteryKwh / rangeKm) * 100 * factor * (rain ? RAIN : 1) * (1 + PER_PERSON * (people - 1));
  const air = cooling ? (coolingKw / speedKmh) * 100 : 0;
  const kwhPer100Km = motor + air;
  return {
    km: Math.round((batteryKwh / kwhPer100Km) * 100 / 5) * 5,
    kwhPer100Km: Math.round(kwhPer100Km * 10) / 10,
    coolingShare: air / kwhPer100Km,
  };
};

/** Trips to measure a range with. Distances one way by road, without the ferry. */
export const ROUTES = [
  { id: "jakarta-bandung", km: 150 },
  { id: "surabaya-malang", km: 95 },
  { id: "semarang-yogyakarta", km: 130 },
  { id: "jakarta-cirebon", km: 220 },
  { id: "makassar-parepare", km: 155 },
  { id: "surabaya-banyuwangi", km: 290 },
  { id: "jakarta-semarang", km: 440 },
] as const;
export type RouteId = (typeof ROUTES)[number]["id"];

/** Nobody arrives with an empty battery on purpose. */
const RESERVE = 0.1;
export type Reach = "return" | "one-way" | "stop";
export const reachOf = (rangeKm: number, routeKm: number): Reach => {
  const usable = rangeKm * (1 - RESERVE);
  return usable >= routeKm * 2 ? "return" : usable >= routeKm ? "one-way" : "stop";
};
