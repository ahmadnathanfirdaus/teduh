import { HttpError, type HttpClient } from "compose-typescript/network";

export type SendAnswer<Errors> =
  | { outcome: "accepted"; code: string }
  | { outcome: "conflict" }
  | { outcome: "invalid"; errors: Errors }
  | { outcome: "too_many" | "unavailable" };

/** Sends a form and turns HTTP statuses into words. Aborting still throws, so the caller stops. */
export const sendForm = async <Errors>(http: HttpClient, path: string, body: object, locale: string, signal?: AbortSignal): Promise<SendAnswer<Errors>> => {
  try {
    const { code } = await http.post<{ code: string }>(path, body, { query: { locale }, signal });
    return { outcome: "accepted", code };
  } catch (e) {
    if (signal?.aborted) throw e;
    if (!(e instanceof HttpError)) return { outcome: "unavailable" };
    if (e.status === 409) return { outcome: "conflict" };
    if (e.status === 422) return { outcome: "invalid", errors: (e.body as { fields: Errors }).fields };
    if (e.status === 429) return { outcome: "too_many" };
    return { outcome: "unavailable" };
  }
};
