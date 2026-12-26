import type { Locale } from "../../shared/locale.ts";
import type { Person } from "../../shared/person.ts";

export interface NewTestDrive extends Person {
  locale: Locale;
  model: string;
  dealer: string;
  /** ISO date and "HH:MM", both in the time zone of Jakarta. */
  date: string;
  time: string;
}
export interface TestDrive extends NewTestDrive {
  code: string;
  receivedAt: string;
}
