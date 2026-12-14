export type Dimension = "length" | "mass" | "temperature" | "volume" | "speed";

export interface UnitInfo {
  symbol: string;
  name: string;
  dimension: Dimension;
  /** Exact factor to the base unit (metre for length, kilogram for mass, litre for volume, metre per second for speed). */
  factor: number;
  /**
   * Added to a value before it is scaled, so that `0` of the scale lines up
   * with the shared zero point of its dimension. Always 0 for length and mass.
   */
  offset: number;
  aliases: readonly string[];
}

export const ALIASES: Readonly<Record<string, readonly string[]>> = {
  µm: ["um"],
  µg: ["ug"],
  m: ["metre", "metres", "meter", "meters"],
  km: ["kilometre", "kilometres", "kilometer", "kilometers"],
  in: ["inch", "inches"],
  ft: ["foot", "feet"],
  yd: ["yard", "yards"],
  mi: ["mile", "miles"],
  g: ["gram", "grams"],
  kg: ["kilogram", "kilograms"],
  t: ["tonne", "tonnes"],
  oz: ["ounce", "ounces"],
  lb: ["pound", "pounds", "lbs"],
  st: ["stone"],
  gr: ["grain", "grains"],
  "°C": ["c", "celsius"],
  "°F": ["f", "fahrenheit"],
  K: ["k", "kelvin"],
  L: ["l", "litre", "litres", "liter", "liters"],
  mL: ["ml", "millilitre", "millilitres", "milliliter", "milliliters"],
  gal: ["gallon", "gallons"],
  "km/h": ["kmh", "kph"],
  mph: ["mi/h"],
  "m/s": ["mps"],
  kn: ["kt", "knot", "knots"],
};

/**
 * Exact rational description of a length, mass or volume unit: one unit is
 * `num / den` of the dimension's base unit. Both are integers. Internal: not
 * part of the public API.
 */
export interface RatioScale {
  num: number;
  den: number;
}

type Row = [symbol: string, name: string, scale: RatioScale];

const r = (num: number, den: number): RatioScale => ({ num, den });

const LENGTH: Row[] = [
  ["nm", "nanometre", r(1, 1000000000)],
  ["µm", "micrometre", r(1, 1000000)],
  ["mm", "millimetre", r(1, 1000)],
  ["cm", "centimetre", r(1, 100)],
  ["m", "metre", r(1, 1)],
  ["km", "kilometre", r(1000, 1)],
  ["Mm", "megametre", r(1000000, 1)],
  ["in", "inch", r(254, 10000)],
  ["ft", "foot", r(3048, 10000)],
  ["yd", "yard", r(9144, 10000)],
  ["mi", "mile", r(1609344, 1000)],
  ["nmi", "nautical mile", r(1852, 1)],
];

const MASS: Row[] = [
  ["µg", "microgram", r(1, 1000000000)],
  ["mg", "milligram", r(1, 1000000)],
  ["g", "gram", r(1, 1000)],
  ["kg", "kilogram", r(1, 1)],
  ["Mg", "megagram", r(1000, 1)],
  ["t", "tonne", r(1000, 1)],
  ["gr", "grain", r(6479891, 100000000000)],
  ["oz", "ounce", r(28349523125, 1000000000000)],
  ["lb", "pound", r(45359237, 100000000)],
  ["st", "stone", r(635029318, 100000000)],
];

const VOLUME: Row[] = [
  ["L", "litre", r(1, 1)],
  ["mL", "millilitre", r(1, 1000)],
  ["gal", "US gallon", r(3785411784, 1000000000)],
];

/** Length, mass and volume scales by unit symbol. Internal: not part of the public API. */
export const RATIO_SCALES: ReadonlyMap<string, RatioScale> = new Map(
  [...LENGTH, ...MASS, ...VOLUME].map(([symbol, , scale]) => [symbol, scale]),
);

/**
 * Exact integer description of a temperature scale, kept out of `UnitInfo`:
 * one degree is `num / den` of a kelvin, `offset` shifts the scale's zero onto
 * the kelvin-degree axis' zero, and `absoluteZero` is the scale's own reading
 * at 0 K. Conversion multiplies by integers before it divides, so the
 * published cases (100 °C → 212 °F, 0 K → -273.15 °C) stay exact.
 */
export interface TemperatureScale {
  num: number;
  den: number;
  offset: number;
  absoluteZero: number;
}

type TemperatureRow = [symbol: string, name: string, scale: TemperatureScale];

const TEMPERATURE: TemperatureRow[] = [
  ["°C", "celsius", { num: 1, den: 1, offset: 0, absoluteZero: -273.15 }],
  ["°F", "fahrenheit", { num: 5, den: 9, offset: -32, absoluteZero: -459.67 }],
  ["K", "kelvin", { num: 1, den: 1, offset: -273.15, absoluteZero: 0 }],
];

/** Temperature scales by unit symbol. Internal: not part of the public API. */
export const TEMPERATURE_SCALES: ReadonlyMap<string, TemperatureScale> =
  new Map(TEMPERATURE.map(([symbol, , scale]) => [symbol, scale]));

/**
 * Exact rational description of a speed unit, kept out of `UnitInfo`: one unit
 * is `num / den` metres per second. Conversion multiplies by integers before
 * it divides, so 1 kn → km/h is exactly 1.852. Internal: not part of the
 * public API.
 */
export interface SpeedScale {
  num: number;
  den: number;
}

type SpeedRow = [symbol: string, name: string, scale: SpeedScale];

const SPEED: SpeedRow[] = [
  ["km/h", "kilometre per hour", { num: 5, den: 18 }],
  ["mph", "mile per hour", { num: 1397, den: 3125 }],
  ["m/s", "metre per second", { num: 1, den: 1 }],
  ["kn", "knot", { num: 463, den: 900 }],
];

/** Speed scales by unit symbol. Internal: not part of the public API. */
export const SPEED_SCALES: ReadonlyMap<string, SpeedScale> = new Map(
  SPEED.map(([symbol, , scale]) => [symbol, scale]),
);

function build(dimension: Dimension, rows: Row[]): UnitInfo[] {
  return rows.map(([symbol, name, { num, den }]) => ({
    symbol,
    name,
    dimension,
    factor: num / den,
    offset: 0,
    aliases: ALIASES[symbol] ?? [],
  }));
}

function buildTemperature(rows: TemperatureRow[]): UnitInfo[] {
  return rows.map(([symbol, name, { num, den, offset }]) => ({
    symbol,
    name,
    dimension: "temperature",
    factor: num / den,
    offset,
    aliases: ALIASES[symbol] ?? [],
  }));
}

function buildSpeed(rows: SpeedRow[]): UnitInfo[] {
  return rows.map(([symbol, name, { num, den }]) => ({
    symbol,
    name,
    dimension: "speed",
    factor: num / den,
    offset: 0,
    aliases: ALIASES[symbol] ?? [],
  }));
}

export const UNITS: readonly UnitInfo[] = [
  ...build("length", LENGTH),
  ...build("mass", MASS),
  ...buildTemperature(TEMPERATURE),
  ...build("volume", VOLUME),
  ...buildSpeed(SPEED),
];

/** Exact-match lookup of symbols and aliases (a Map avoids prototype keys). */
export const UNIT_INDEX: ReadonlyMap<string, UnitInfo> = new Map(
  UNITS.flatMap((u) => [u.symbol, ...u.aliases].map((k) => [k, u] as const)),
);

/**
 * Aliases shorter than this are abbreviations (`ml`, `c`, `lbs`). They behave
 * like symbols and match exactly, because case-distinct symbols exist
 * (`mm`/`Mm`, `mg`/`Mg`). Only aliases at least this long are case-folded.
 */
export const MIN_FOLDED_ALIAS_LENGTH = 4;

/**
 * Case-insensitive lookup of spelled-out aliases, keyed lower-case. Symbols
 * and short aliases are never in it, and an exact `UNIT_INDEX` match wins.
 * Derived from `UNITS`, so it cannot drift from `ALIASES`.
 */
export const ALIAS_INDEX_FOLDED: ReadonlyMap<string, UnitInfo> = (() => {
  const index = new Map<string, UnitInfo>();
  for (const u of UNITS) {
    for (const alias of u.aliases) {
      if (alias.length < MIN_FOLDED_ALIAS_LENGTH) continue;
      const key = alias.toLowerCase();
      const existing = index.get(key);
      if (existing && existing !== u) {
        throw new Error(
          `Alias collision: "${key}" maps to ${existing.symbol} and ${u.symbol}`,
        );
      }
      index.set(key, u);
    }
  }
  return index;
})();
