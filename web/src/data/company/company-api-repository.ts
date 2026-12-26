import type { HttpClient } from "compose-typescript/network";
import type { Company, CompanyRepository } from "../../domain/company/company.ts";

export const createCompanyApiRepository = (http: HttpClient): CompanyRepository => ({
  profile: (locale, signal) => http.get<Company>("/api/company", { query: { locale }, signal }),
});
