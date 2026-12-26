export class NotFound extends Error {}

/** Maps each invalid field to an error code. The website translates the codes. */
export class ValidationFailed extends Error {
  constructor(readonly fields: Record<string, string>) {
    super("Invalid data");
  }
}
export class TooManyRequests extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("Too many requests");
  }
}
/** The request was fine, but somebody else was faster. */
export class Conflict extends Error {}
