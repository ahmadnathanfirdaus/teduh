import type { Routes } from "../../shared/http/endpoint.ts";
import type { DealerRepository } from "./repository.ts";

export const dealerRoutes = (dealers: DealerRepository): Routes => ({
  "GET /api/dealers": () => dealers.list(),
});
