export interface Person {
  name: string;
  phone: string;
  email: string;
  consent: boolean;
  /** Hidden from people; only bots fill it in. */
  website: string;
}
export type FieldErrorCode = "required" | "invalid" | "too_long";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Digits with the usual signs between them, at least eight. The API checks the same. */
const PHONE = /^\+?(?:[\s().-]*\d){8,15}$/;

export const isEmail = (text: string): boolean => EMAIL.test(text.trim());
export const isPhone = (text: string): boolean => PHONE.test(text.trim());
