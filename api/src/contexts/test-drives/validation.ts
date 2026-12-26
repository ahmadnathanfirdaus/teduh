import { ValidationFailed } from "../../shared/http/errors.ts";
import type { Locale } from "../../shared/locale.ts";
import { readObject, readPerson } from "../../shared/person.ts";
import type { NewTestDrive } from "./model.ts";
import { TIMES, isBookableDate } from "./schedule.ts";

export interface Known {
  isModel: (slug: string) => boolean;
  isDealer: (slug: string) => boolean;
}

/** Checks an untrusted request body. Error codes match the ones used by the website. */
export const parseTestDrive = (body: unknown, locale: Locale, now: Date, { isModel, isDealer }: Known): NewTestDrive => {
  const input = readObject(body);
  const errors: Record<string, string> = {};
  const person = readPerson(input, errors);
  const choice = (field: string, isKnown: (value: string) => boolean): string => {
    const value = typeof input[field] === "string" ? input[field] : "";
    if (!value) errors[field] = "required";
    else if (!isKnown(value)) errors[field] = "invalid";
    return value;
  };
  const drive = {
    model: choice("model", isModel),
    dealer: choice("dealer", isDealer),
    date: choice("date", (date) => isBookableDate(date, now)),
    time: choice("time", (time) => TIMES.some((t) => t === time)),
  };
  if (Object.keys(errors).length) throw new ValidationFailed(errors);
  return { locale, ...drive, ...person };
};
