import * as core from "@orbit/core";
import { describe, expect, it } from "vitest";
import * as sdk from "./index.js";

const dimensions = [
  "length",
  "mass",
  "temperature",
  "volume",
  "speed",
] as const;

describe("@orbit/sdk", () => {
  it("exposes exactly core's runtime exports", () => {
    expect(Object.keys(sdk).sort()).toEqual([
      "BelowAbsoluteZeroError",
      "IncompatibleDimensionError",
      "InvalidValueError",
      "UnknownUnitError",
      "convert",
      "listUnitSymbols",
      "listUnits",
      "parseDecimal",
    ]);
    expect(Object.keys(sdk).sort()).toEqual(
      [...Object.keys(core), "listUnitSymbols"].sort(),
    );
  });

  it("re-exports the same bindings as core", () => {
    for (const key of Object.keys(core) as (keyof typeof core)[]) {
      expect(sdk[key]).toBe(core[key]);
    }
  });

  it.each(dimensions)("listUnitSymbols(%s) matches listUnits", (dimension) => {
    expect(sdk.listUnitSymbols(dimension)).toEqual(
      sdk.listUnits(dimension).map((u) => u.symbol),
    );
  });

  it("listUnitSymbols returns a fresh array each call", () => {
    const a = sdk.listUnitSymbols("volume");
    a.push("x");
    expect(sdk.listUnitSymbols("volume")).not.toContain("x");
  });
});
