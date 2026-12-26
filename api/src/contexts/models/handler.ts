import type { Routes } from "../../shared/http/endpoint.ts";
import type { CarService } from "./service.ts";

export const carRoutes = (service: CarService): Routes => ({
  "GET /api/models": ({ locale }) => service.list(locale),
  "GET /api/models/:slug": ({ params, locale }) => service.find(params.slug, locale),
  "GET /api/colors": ({ locale }) => service.colors(locale),
});
