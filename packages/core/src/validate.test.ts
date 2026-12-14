import { describe, expect, it } from "vitest";
import { InvalidValueError, parseDecimal } from "./index.js";

describe("parseDecimal", () => {
  it.each([
    ["12", 12],
    ["-3.5", -3.5],
    [".5", 0.5],
    [" 42 ", 42],
    ["1e3", 1000],
  ])("accepts %j", (input, expected) => {
    expect(parseDecimal(input)).toBe(expected);
  });

  it.each([
    "0x10",
    "0b11",
    "0o7",
    "NaN",
    "Infinity",
    "-Infinity",
    "1e999",
    "",
    "   ",
    "abc",
    "1,5",
    "1_000",
    "1e",
    ".",
    "--1",
    "1 2",
    NaN,
    Infinity,
    null,
    undefined,
  ])("rejects %j", (input) => {
    expect(() => parseDecimal(input)).toThrow(InvalidValueError);
    expect(() => parseDecimal(input)).toThrow(new InvalidValueError(input));
  });

  it("words the error the same everywhere", () => {
    expect(() => parseDecimal("0x10")).toThrow(
      'Invalid value "0x10": expected a decimal number',
    );
  });
});
