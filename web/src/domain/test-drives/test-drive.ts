import type { FieldErrorCode, Person } from "../shared/person.ts";

export interface TestDriveRequest extends Person {
  model: string;
  dealer: string;
  /** "2026-12-26" and "10:00", both in the time zone of Jakarta. */
  date: string;
  time: string;
}
export type TestDriveField = keyof Omit<TestDriveRequest, "website">;
export type TestDriveResult =
  | { outcome: "booked"; code: string }
  /** Somebody else took the time in the meantime. */
  | { outcome: "taken" }
  | { outcome: "invalid"; errors: Partial<Record<TestDriveField, FieldErrorCode>> }
  | { outcome: "too_many" | "unavailable" };

export interface TestDriveRepository {
  freeTimes(dealer: string, model: string, date: string, signal?: AbortSignal): Promise<string[]>;
  book(request: TestDriveRequest, locale: string, signal?: AbortSignal): Promise<TestDriveResult>;
}

/** The steps of the form, with the fields that each one asks for. */
export const STEPS = [
  { id: "car", fields: ["model"] },
  { id: "place", fields: ["dealer"] },
  { id: "time", fields: ["date", "time"] },
  { id: "person", fields: ["name", "phone", "email", "consent"] },
] as const satisfies { id: string; fields: TestDriveField[] }[];

/** The first step with one of these fields, to lead people back to what is wrong. */
export const stepOf = (fields: readonly string[]): number => {
  const at = STEPS.findIndex((step) => step.fields.some((f) => fields.includes(f)));
  return at < 0 ? STEPS.length - 1 : at;
};

const DAYS_AHEAD = 30;
const DAY = 24 * 60 * 60 * 1000;
const isoPlus = (iso: string, days: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** From tomorrow, for 30 days, without Sundays. The API has the last word. */
export const bookableDates = (today: string) => ({
  first: isoPlus(today, 1),
  last: isoPlus(today, DAYS_AHEAD),
  isOpen: (date: string) => new Date(`${date}T00:00:00Z`).getUTCDay() !== 0,
});
