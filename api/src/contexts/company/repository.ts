import type { Database } from "bun:sqlite";
import type { Locale } from "../../shared/locale.ts";
import type { Company } from "./model.ts";

export const createCompanyRepository = (db: Database) => ({
  find: (locale: Locale): Company | null => {
    const row = db.query<{ content: string }, [string]>("SELECT content FROM company_texts WHERE locale = ?").get(locale);
    return row && (JSON.parse(row.content) as Company);
  },
});
export type CompanyRepository = ReturnType<typeof createCompanyRepository>;
