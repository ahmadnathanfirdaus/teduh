import type { Routes } from "../../shared/http/endpoint.ts";
import type { CompanyService } from "./service.ts";

export const companyRoutes = (service: CompanyService): Routes => ({
  "GET /api/company": ({ locale }) => service.profile(locale),
});
