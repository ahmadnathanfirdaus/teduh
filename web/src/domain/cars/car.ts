export type Body = "city" | "crossover" | "family" | "utility";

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
  body: Body;
  name: string;
  meaning: string;
  tagline: string;
  intro: string;
  facts: Facts;
  /** The first one is what the car costs at least. */
  variants: Variant[];
}
export interface StoryPart {
  title: string;
  body: string;
  picture: string;
  alt: string;
}
export interface Car extends CarSummary {
  story: StoryPart[];
  colors: Color[];
}

export interface CarRepository {
  list(locale: string, signal?: AbortSignal): Promise<CarSummary[]>;
  /** null when there is no such car. */
  find(slug: string, locale: string, signal?: AbortSignal): Promise<Car | null>;
  colors(locale: string, signal?: AbortSignal): Promise<Color[]>;
}

export const baseVariant = (car: CarSummary): Variant => car.variants[0];

/** The car after this one, starting over at the end of the list. */
export const nextCar = (cars: CarSummary[], slug: string): CarSummary => cars[(cars.findIndex((c) => c.slug === slug) + 1) % cars.length];
