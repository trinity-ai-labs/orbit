import { InvalidValueError } from "./errors.js";

const DECIMAL = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/;

/**
 * Parse a decimal number from a number or a string. Strings are trimmed and
 * must be plain decimals (optional sign, fraction and exponent): hex, binary,
 * `Infinity`, `NaN` and the empty string are rejected.
 */
export function parseDecimal(input: unknown): number {
  if (typeof input === "number" && Number.isFinite(input)) return input;
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (DECIMAL.test(trimmed)) {
      const n = Number(trimmed);
      if (Number.isFinite(n)) return n;
    }
  }
  throw new InvalidValueError(input);
}
