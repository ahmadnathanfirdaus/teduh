import { NotFound } from "../../shared/http/errors.ts";
import type { Locale } from "../../shared/locale.ts";
import type { Company } from "./model.ts";
import type { CompanyRepository } from "./repository.ts";

export const createCompanyService = (repository: CompanyRepository) => ({
  profile: (locale: Locale): Company => {
    const company = repository.find(locale);
    if (!company) throw new NotFound();
    return company;
  },
});
export type CompanyService = ReturnType<typeof createCompanyService>;
