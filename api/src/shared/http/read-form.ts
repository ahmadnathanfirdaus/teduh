import { ValidationFailed } from "./errors.ts";

/** Reads a form as JSON. "website" is hidden from people. Bots fill it in, and get an answer as if it had worked. */
export const readForm = async (request: Request): Promise<{ body: unknown; isBot: boolean }> => {
  const body: unknown = await request.json().catch(() => {
    throw new ValidationFailed({ body: "invalid" });
  });
  return { body, isBot: Boolean((body as { website?: unknown } | null)?.website) };
};
