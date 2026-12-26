import { NotFound } from "../../shared/http/errors.ts";
import type { Locale } from "../../shared/locale.ts";
import type { Car, CarSummary, Color } from "./model.ts";
import type { CarRepository } from "./repository.ts";

export const createCarService = (repository: CarRepository) => ({
  list: (locale: Locale): CarSummary[] => repository.list(locale),
  colors: (locale: Locale): Color[] => repository.colors(locale),
  find: (slug: string, locale: Locale): Car => {
    const car = repository.find(slug, locale);
    if (!car) throw new NotFound();
    return car;
  },
  isModel: (slug: string): boolean => repository.has("models", slug),
  isVariant: (slug: string): boolean => repository.has("variants", slug),
  isColor: (slug: string): boolean => repository.has("colors", slug),
});
export type CarService = ReturnType<typeof createCarService>;
