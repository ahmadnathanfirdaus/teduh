import { Rules, type FormErrors } from "compose-typescript";
import { isEmail, isPhone, type FieldErrorCode, type Person } from "../../domain/shared/person.ts";
import { getString, type StringKey } from "../../resources/strings.ts";

export const NOBODY: Person = { name: "", phone: "", email: "", consent: false, website: "" };

const MESSAGES: Record<string, StringKey> = {
  "name.required": "error_name", "phone.required": "error_phone", "phone.invalid": "error_phone_invalid", "email.required": "error_email", "email.invalid": "error_email_invalid",
  "consent.required": "error_consent", "model.required": "error_model", "dealer.required": "error_dealer", "date.required": "error_date", "date.invalid": "error_date_invalid",
  "time.required": "error_time", "time.invalid": "error_time",
};
/** Text for an error code, for what the visitor typed and for what the API found. */
export const errorText = (locale: string, field: string, code: FieldErrorCode): string =>
  getString(locale, MESSAGES[`${field}.${code}`] ?? (code === "too_long" ? "error_too_long" : "error_other"));

export const toFormErrors = (locale: string, errors: Partial<Record<string, FieldErrorCode>>): FormErrors =>
  Object.fromEntries(Object.entries(errors).map(([field, code]) => [field, errorText(locale, field, code!)]));

export const personRules = (locale: string) => ({
  name: [Rules.required(() => errorText(locale, "name", "required")), Rules.length({ max: 120 }, () => errorText(locale, "name", "too_long"))],
  phone: [Rules.required(() => errorText(locale, "phone", "required")), (value: string) => !isPhone(value) && errorText(locale, "phone", "invalid")],
  email: [Rules.required(() => errorText(locale, "email", "required")), (value: string) => !isEmail(value) && errorText(locale, "email", "invalid")],
  consent: Rules.required(() => errorText(locale, "consent", "required")),
});
