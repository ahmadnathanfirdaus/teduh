export interface Facts {
  seats: number;
  lengthMm: number;
  widthMm: number;
  heightMm: number;
  wheelbaseMm: number;
  clearanceMm: number;
  wadingMm: number;
  turningCircleM: number;
  /** How far the roof reaches over the side windows. */
  eaveMm: number;
  powerKw: number;
  torqueNm: number;
  accelerationS: number;
  topSpeedKmh: number;
  acKw: number;
  dcKw: number;
  /** From 10 to 80 percent at a fast charger. */
  dcMinutes: number;
  /** What the air conditioning takes on a hot day. */
  coolingKw: number;
  weightKg: number;
  luggageL: number;
  launchColor: string;
}
export interface Variant {
  slug: string;
  name: string;
  batteryKwh: number;
  rangeKm: number;
  priceIdr: number;
}
export interface Color {
  slug: string;
  name: string;
  hex: string;
  priceIdr: number;
}
export interface CarSummary {
  slug: string;
  body: "city" | "crossover" | "family" | "utility";
  name: string;
  meaning: string;
  tagline: string;
  intro: string;
  facts: Facts;
  variants: Variant[];
}
export interface Car extends CarSummary {
  story: { title: string; body: string; picture: string; alt: string }[];
  colors: Color[];
}
