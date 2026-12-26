import type { HttpClient } from "compose-typescript/network";
import type { Car, CarRepository, CarSummary, Color } from "../../domain/cars/car.ts";
import { findOrNull } from "../http/find-or-null.ts";

export const createCarApiRepository = (http: HttpClient): CarRepository => ({
  list: (locale, signal) => http.get<CarSummary[]>("/api/models", { query: { locale }, signal }),
  find: (slug, locale, signal) => findOrNull(http.get<Car>(`/api/models/${encodeURIComponent(slug)}`, { query: { locale }, signal })),
  colors: (locale, signal) => http.get<Color[]>("/api/colors", { query: { locale }, signal }),
});
