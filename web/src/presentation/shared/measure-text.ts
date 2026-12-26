import type { Measure } from "../../domain/cars/compare-cars.ts";
import { formatCm, formatExactCm, formatMinutes, formatNumber, formatRupiah, formatSeconds } from "./format.ts";

const unit = (name: string, digits = 0) => (value: number, locale: string) => `${formatNumber(value, locale, digits)}\u00a0${name}`;

const TEXT: Record<Measure, (value: number, locale: string) => string> = {
  price: formatRupiah, range: unit("km"), battery: unit("kWh", 1), fastCharging: formatMinutes, seats: (value) => String(value), luggage: unit("L"),
  acceleration: formatSeconds, power: unit("kW"), width: formatCm, length: formatCm, turningCircle: unit("m", 1), clearance: formatExactCm, wading: formatCm,
};
export const measureText = (measure: Measure, value: number, locale: string): string => TEXT[measure](value, locale);
