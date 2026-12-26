/** Without 0, O, 1, I, and L, because people read these aloud at the counter. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** A code that visitors show at the dealer, such as "TD-7KQ2XM". */
export const createCode = (prefix: string): string =>
  `${prefix}-${Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => LETTERS[n % LETTERS.length]).join("")}`;
