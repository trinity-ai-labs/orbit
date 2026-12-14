import { describe, expect, it } from "vitest";
import {
  BelowAbsoluteZeroError,
  IncompatibleDimensionError,
  InvalidValueError,
  UnknownUnitError,
  convert,
  listUnits,
} from "./index.js";
import { ALIASES, MIN_FOLDED_ALIAS_LENGTH, UNIT_INDEX } from "./units.js";

function close(actual: number, expected: number, tol = 1e-12): void {
  const scale = Math.max(Math.abs(actual), Math.abs(expected));
  expect(Math.abs(actual - expected) <= tol * scale).toBe(true);
}

describe("speed", () => {
  it("converts exactly", () => {
    expect(convert(1, "kn", "km/h")).toBe(1.852);
    expect(convert(3.6, "km/h", "m/s")).toBe(1);
    expect(Number(convert(100, "km/h", "mph").toFixed(4))).toBe(62.1371);
    expect(convert(7, "mph", "mph")).toBe(7);
  });

  it("multiplies by integers before dividing (a factor-only path is off by one ulp)", () => {
    expect(convert(1, "mph", "km/h")).toBe(1.609344);
    expect(convert(2, "mph", "km/h")).toBe(3.218688);
    expect(convert(-1, "mph", "km/h")).toBe(-1.609344);
    expect(convert(0, "mph", "kn")).toBe(0);
  });

  it.each([
    ["kmh", "km/h"],
    ["kph", "km/h"],
    ["mi/h", "mph"],
    ["Mi/H", "mph"],
    ["mps", "m/s"],
    ["kt", "kn"],
    ["knot", "kn"],
    ["knots", "kn"],
    ["KNOTS", "kn"],
  ])("resolves alias %s to %s", (alias, symbol) => {
    expect(convert(1, alias, symbol)).toBe(1);
  });

  it("rejects ms and other dimensions", () => {
    expect(() => convert(1, "ms", "m/s")).toThrow(UnknownUnitError);
    expect(() => convert(1, "km/h", "km")).toThrow(IncompatibleDimensionError);
  });
});

describe("golden conversions", () => {
  it("converts 5 km to 3.10686 mi (6 significant digits)", () => {
    expect(convert(5, "km", "mi")).toBeCloseTo(3.10686, 5);
  });
});

describe("round trip", () => {
  it("returns the input for every same-dimension pair", () => {
    let s = 12345;
    const rand = () =>
      (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
    const values = [0, 1, -1];
    for (let i = 0; i < 20; i++) {
      const mag = 10 ** (-6 + Math.floor(rand() * 16));
      values.push(mag * (1 + rand()), -mag * (1 + rand()));
    }
    for (const a of [
      ...listUnits("length"),
      ...listUnits("mass"),
      ...listUnits("volume"),
    ])
      for (const b of listUnits(a.dimension))
        for (const v of values)
          close(convert(convert(v, a.symbol, b.symbol), b.symbol, a.symbol), v);
  });

  it("returns the input for every temperature pair at or above absolute zero", () => {
    const zero: Record<string, number> = { "°C": -273.15, "°F": -459.67, K: 0 };
    for (const a of listUnits("temperature"))
      for (const b of listUnits("temperature"))
        for (const v of [0, 1, 37.5, 100, 1e6, (zero[a.symbol] ?? 0) + 1])
          expect(
            Math.abs(
              convert(convert(v, a.symbol, b.symbol), b.symbol, a.symbol) - v,
            ),
          ).toBeLessThanOrEqual(1e-9 * Math.max(1, Math.abs(v)));
  });

  it("is identity for the same unit", () => {
    for (const u of listUnits())
      expect(convert(1.2345, u.symbol, u.symbol)).toBe(1.2345);
  });
});

describe("overflow fallback", () => {
  it.each([
    [1e308, "in", "m", 2.5400000000000002e306],
    [-1e308, "in", "m", -2.5400000000000002e306],
    [1e308, "lb", "kg", 4.5359237e307],
    [-1e308, "lb", "kg", -4.5359237e307],
  ])("keeps %j %s -> %s finite", (value, from, to, expected) => {
    expect(convert(value, from, to)).toBe(expected);
  });
  it("is Infinity when the result truly exceeds the range", () => {
    expect(convert(1e308, "km", "mm")).toBe(Infinity);
  });
});

describe("exact documented pairs", () => {
  it.each([
    [1, "mi", "km", 1.609344],
    [1000, "g", "kg", 1],
    [2, "miles", "km", 3.218688],
    [1, "gal", "L", 3.785411784],
    [1, "mi", "in", 63360],
    [1, "ft", "in", 12],
    [1, "yd", "ft", 3],
    [1, "mi", "ft", 5280],
    [1, "lb", "oz", 16],
    [1, "st", "lb", 14],
    [1, "lb", "gr", 7000],
    [1, "gal", "mL", 3785.411784],
    [1, "km", "m", 1000],
    [1, "L", "mL", 1000],
    [1, "kn", "km/h", 1.852],
    [100, "c", "f", 212],
    [0, "k", "c", -273.15],
    [1, "in", "m", 0.0254],
    [1, "ft", "m", 0.3048],
    [1, "yd", "m", 0.9144],
    [1, "mi", "m", 1609.344],
    [1, "nmi", "m", 1852],
    [1, "lb", "kg", 0.45359237],
    [1, "oz", "g", 28.349523125],
    [1, "gr", "mg", 64.79891],
    [1, "st", "kg", 6.35029318],
    [1, "lb", "g", 453.59237],
    [1, "mm", "m", 0.001],
    [1, "Mm", "m", 1e6],
    [1, "nm", "m", 1e-9],
    [1, "µm", "m", 1e-6],
    [1, "cm", "m", 0.01],
    [1, "µg", "kg", 1e-9],
    [1, "mg", "kg", 1e-6],
    [1, "Mg", "kg", 1000],
    [1, "t", "kg", 1000],
  ])("%s %s -> %s is exactly %s", (v, from, to, expected) => {
    expect(convert(v, from, to)).toBe(expected);
  });

  it("stays finite when the intermediate product would overflow", () => {
    expect(convert(1e308, "in", "m")).toBe(2.5400000000000002e306);
    expect(convert(1e308, "lb", "kg")).toBe(4.5359237e307);
    expect(convert(1e308, "mL", "L")).toBe(1e305);
  });
});

describe("temperature", () => {
  it.each([
    [100, "c", "f", 212],
    [-40, "c", "f", -40],
    [-40, "f", "c", -40],
    [0, "k", "c", -273.15],
    [32, "f", "c", 0],
    [0, "c", "k", 273.15],
    [-273.15, "c", "k", 0],
    [212, "f", "c", 100],
    [273.15, "k", "c", 0],
    [0, "°C", "°F", 32],
    [0, "celsius", "kelvin", 273.15],
  ])("converts %d %s -> %s exactly to %d", (v, from, to, expected) => {
    expect(Object.is(convert(v, from, to), expected)).toBe(true);
  });

  it("returns the same unit unchanged", () => {
    expect(convert(21.5, "°C", "celsius")).toBe(21.5);
  });

  it("throws below absolute zero in the source unit, with the details", () => {
    try {
      convert(-300, "°C", "K");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(BelowAbsoluteZeroError);
      const err = e as BelowAbsoluteZeroError;
      expect([err.value, err.unit, err.absoluteZero]).toEqual([
        -300,
        "°C",
        -273.15,
      ]);
      expect(err.name).toBe("BelowAbsoluteZeroError");
      expect(err.message).toBe("-300 °C is below absolute zero (-273.15 °C)");
    }
  });

  it("guards every source unit, including a same-unit conversion", () => {
    expect(() => convert(-300, "c", "c")).toThrow(BelowAbsoluteZeroError);
    expect(() => convert(-459.68, "f", "c")).toThrow(BelowAbsoluteZeroError);
    expect(() => convert(-0.001, "k", "c")).toThrow(BelowAbsoluteZeroError);
  });

  it("accepts exactly absolute zero", () => {
    expect(convert(-273.15, "c", "c")).toBe(-273.15);
    expect(convert(0, "k", "k")).toBe(0);
    expect(() => convert(-459.67, "f", "k")).not.toThrow();
  });

  it("rejects temperature against another dimension", () => {
    expect(() => convert(1, "c", "m")).toThrow(IncompatibleDimensionError);
    expect(() => convert(1, "kg", "k")).toThrow(IncompatibleDimensionError);
  });
});

describe("volume", () => {
  it("converts exactly", () => {
    expect(convert(1, "gal", "L")).toBe(3.785411784);
    expect(convert(1, "L", "mL")).toBe(1000);
    expect(convert(1, "gal", "mL")).toBe(3785.411784);
  });

  it("resolves every alias", () => {
    for (const a of ["l", "litre", "litres", "liter", "liters"])
      expect(convert(1, a, "L")).toBe(1);
    for (const a of [
      "ml",
      "millilitre",
      "millilitres",
      "milliliter",
      "milliliters",
    ])
      expect(convert(1, a, "mL")).toBe(1);
    for (const a of ["gallon", "gallons"]) expect(convert(1, a, "gal")).toBe(1);
  });

  it("is case sensitive", () => {
    expect(() => convert(1, "GAL", "L")).toThrow(UnknownUnitError);
  });

  it("rejects other dimensions", () => {
    for (const [f, t] of [
      ["gal", "kg"],
      ["L", "m"],
      ["mL", "°C"],
    ] as const) {
      expect(() => convert(1, f, t)).toThrow(IncompatibleDimensionError);
    }
    try {
      convert(1, "gal", "kg");
    } catch (e) {
      expect((e as IncompatibleDimensionError).fromDimension).toBe("volume");
    }
  });
});

describe("resolution and errors", () => {
  it("rejects case variants as unknown", () => {
    expect(() => convert(1, "KM", "m")).toThrow(UnknownUnitError);
    expect.assertions(3);
    try {
      convert(1, "m", "MI");
    } catch (e) {
      expect((e as UnknownUnitError).unit).toBe("MI");
      expect((e as Error).name).toBe("UnknownUnitError");
    }
  });

  it("rejects prototype-key names", () => {
    expect(() => convert(1, "constructor", "m")).toThrow(UnknownUnitError);
  });

  it("rejects cross-dimension conversion", () => {
    try {
      convert(1, "km", "kg");
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(IncompatibleDimensionError);
      const err = e as IncompatibleDimensionError;
      expect([err.fromDimension, err.toDimension]).toEqual(["length", "mass"]);
      expect(err.message).toBe("Cannot convert length (km) to mass (kg)");
    }
  });

  it("resolves aliases exactly", () => {
    expect(convert(1, "miles", "km")).toBe(convert(1, "mi", "km"));
    expect(convert(1, "um", "m")).toBe(convert(1, "µm", "m"));
    expect(convert(1, "Miles", "km")).toBe(convert(1, "mi", "km"));
    expect(() => convert(1, "MI", "km")).toThrow(UnknownUnitError);
  });
});

describe("case-insensitive alias resolution", () => {
  const all = Object.values(ALIASES).flat();
  const long = all.filter((a) => a.length >= MIN_FOLDED_ALIAS_LENGTH);
  const short = all.filter((a) => a.length < MIN_FOLDED_ALIAS_LENGTH);
  const cap = (a: string): string => a[0]!.toUpperCase() + a.slice(1);

  it("resolves spelled-out names in any case", () => {
    close(convert(1, "Gallons", "LITRES"), 3.785411784);
    expect(convert(1, "Kilometer", "m")).toBe(1000);
  });

  it("folds every spelled-out alias to the same unit", () => {
    for (const a of long) {
      for (const v of [a.toUpperCase(), cap(a)])
        expect(convert(1, v, a)).toBe(1);
    }
  });

  it("keeps short aliases exact-case", () => {
    for (const a of short) {
      const up = a.toUpperCase();
      if (UNIT_INDEX.has(up)) expect(() => convert(1, up, up)).not.toThrow();
      else expect(() => convert(1, up, up)).toThrow(UnknownUnitError);
    }
    for (const bad of ["ML", "C", "F", "LBS", "MM", "MG", "KG", "CM"]) {
      try {
        convert(1, bad, "m");
        expect.unreachable();
      } catch (e) {
        expect(e).toBeInstanceOf(UnknownUnitError);
        expect((e as UnknownUnitError).unit).toBe(bad);
      }
    }
  });

  it("keeps case-distinct symbols distinct", () => {
    close(convert(1, "Mm", "mm"), 1e9);
    close(convert(1, "Mg", "mg"), 1e9);
  });
});

describe("precision", () => {
  it("is unchanged without a precision", () => {
    expect(convert(1, "mph", "km/h")).toBe(1.609344);
    expect(convert(1, "mph", "km/h", {})).toBe(1.609344);
    expect(Object.is(convert(-0, "m", "m"), -0)).toBe(true);
  });

  it("rounds half away from zero on decimal digits", () => {
    expect(convert(1.005, "m", "m", { precision: 2 })).toBe(1.01);
    expect(convert(-1.005, "m", "m", { precision: 2 })).toBe(-1.01);
    expect(convert(2.5, "m", "m", { precision: 0 })).toBe(3);
    expect(convert(-2.5, "m", "m", { precision: 0 })).toBe(-3);
    expect(Object.is(convert(-0.001, "m", "m", { precision: 2 }), 0)).toBe(
      true,
    );
  });

  it("rounds on every conversion path", () => {
    expect(convert(1.23456, "m", "m", { precision: 2 })).toBe(1.23);
    expect(convert(1, "in", "cm", { precision: 1 })).toBe(2.5);
    expect(convert(1, "°C", "°F", { precision: 1 })).toBe(33.8);
    expect(convert(1.234, "°C", "°C", { precision: 1 })).toBe(1.2);
    expect(convert(100, "km/h", "mph", { precision: 4 })).toBe(62.1371);
    expect(convert(1.234, "km/h", "km/h", { precision: 1 })).toBe(1.2);
  });

  it("passes through huge values", () => {
    expect(convert(2 ** 53, "m", "m", { precision: 2 })).toBe(2 ** 53);
    expect(convert(1e21, "m", "m", { precision: 2 })).toBe(1e21);
  });

  it("rejects non-finite and non-number values", () => {
    for (const bad of [NaN, Infinity, -Infinity, "5"]) {
      expect(() => convert(bad as number, "m", "km")).toThrow(
        InvalidValueError,
      );
    }
    const err = (() => {
      try {
        convert(NaN, "m", "km");
      } catch (e) {
        return e as InvalidValueError;
      }
    })();
    expect(err?.name).toBe("InvalidValueError");
    expect(err?.input).toBeNaN();
    expect(err?.message).toBe('Invalid value "NaN": expected a decimal number');
  });

  it("handles exponent-form values", () => {
    expect(convert(1e-7, "m", "m", { precision: 2 })).toBe(0);
    expect(convert(1.5e-7, "m", "m", { precision: 7 })).toBe(2e-7);
    expect(convert(123.456, "m", "m", { precision: 100 })).toBe(123.456);
  });

  it("rejects invalid precision", () => {
    for (const precision of [-1, 1.5, 101, NaN]) {
      expect(() => convert(1, "m", "m", { precision })).toThrow(RangeError);
    }
    expect(() => convert(1, "m", "m", { precision: 0 })).not.toThrow();
    expect(() => convert(1, "m", "m", { precision: 100 })).not.toThrow();
  });

  it("reports conversion errors before precision errors", () => {
    for (const precision of [2, -1]) {
      expect(() => convert(1, "zzz", "m", { precision })).toThrow(
        UnknownUnitError,
      );
      expect(() => convert(1, "m", "kg", { precision })).toThrow(
        IncompatibleDimensionError,
      );
      expect(() => convert(-300, "°C", "°F", { precision })).toThrow(
        BelowAbsoluteZeroError,
      );
    }
  });
});
