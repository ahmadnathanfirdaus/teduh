const LIMITS = { name: 120, phone: 24, email: 254 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Digits with the usual signs between them, at least eight. */
const PHONE = /^\+?(?:[\s().-]*\d){8,15}$/;

export interface Person {
  name: string;
  phone: string;
  email: string;
}

/** Reads who sent a form from an untrusted body, and collects what is wrong into `errors`. */
export const readPerson = (input: Record<string, unknown>, errors: Record<string, string>): Person => {
  const text = (field: keyof typeof LIMITS): string => {
    const value = typeof input[field] === "string" ? input[field].trim() : "";
    if (!value) errors[field] = "required";
    else if (value.length > LIMITS[field]) errors[field] = "too_long";
    return value;
  };
  const person = { name: text("name"), phone: text("phone"), email: text("email") };
  if (!errors.phone && !PHONE.test(person.phone)) errors.phone = "invalid";
  if (!errors.email && !EMAIL.test(person.email)) errors.email = "invalid";
  if (input.consent !== true) errors.consent = "required";
  return person;
};

export const readObject = (body: unknown): Record<string, unknown> =>
  (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;

/** Everything but line breaks and tabs. Visitors could otherwise send codes that a terminal carries out, or that hide text. */
const CONTROLS = /[\p{Cc}\p{Cf}]/gu;
/** Text of a visitor on one line, safe to print in a terminal. */
export const plainLine = (text: string): string => text.replace(CONTROLS, " ").replace(/\s+/g, " ").trim();
