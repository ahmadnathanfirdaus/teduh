import { HttpError } from "compose-typescript/network";

/** Turns HTTP 404 into null, so callers can tell "missing" from "failed". */
export const findOrNull = async <T>(request: Promise<T>): Promise<T | null> => {
  try {
    return await request;
  } catch (e) {
    if (e instanceof HttpError && e.status === 404) return null;
    throw e;
  }
};
