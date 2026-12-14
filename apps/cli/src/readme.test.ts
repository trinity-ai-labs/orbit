import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  InvalidValueError,
  convert,
  listUnits,
  parseDecimal,
} from "@orbit/sdk";
import { main, type Io } from "./main.js";

const readme = readFileSync(
  new URL("../../../README.md", import.meta.url),
  "utf8",
);

function run(argv: string[]) {
  let out = "";
  const io: Io = {
    stdout: { write: (s) => (out += s) },
    stderr: { write: () => undefined },
    isStdoutTTY: false,
    isStderrTTY: false,
    env: {},
  };
  return { code: main(argv, io), out };
}

const section = readme.split("## CLI examples")[1]?.split("\n## ")[0] ?? "";
const block = /```console\n([\s\S]*?)```/.exec(section)?.[1] ?? "";
const cases: { argv: string[]; out: string }[] = [];
for (const line of block.split("\n")) {
  if (line.startsWith("$ orbit ")) {
    cases.push({ argv: line.slice(8).trim().split(/\s+/), out: "" });
  } else if (line !== "") {
    const last = cases[cases.length - 1];
    if (last) last.out += `${line}\n`;
  }
}

describe("README CLI examples", () => {
  it("documents the commands a visitor is told to try", () => {
    const cmds = cases.map((c) => c.argv.join(" "));
    for (const cmd of [
      "1 mi in",
      "12 in cm --precision 3",
      "100 mi km --places 4",
      "100 c f",
      "--json 1 mi in",
      "--list speed",
    ]) {
      expect(cmds).toContain(cmd);
    }
  });

  it.each(cases.map((c) => [c.argv.join(" "), c] as const))(
    "orbit %s prints exactly what the README shows",
    (_name, c) => {
      expect(run(c.argv)).toEqual({ code: 0, out: c.out });
    },
  );
});

describe("README SDK examples", () => {
  const speed = listUnits("speed").find((u) => u.symbol === "km/h");
  let message = "";
  try {
    parseDecimal("1,5");
  } catch (e) {
    if (e instanceof InvalidValueError) message = e.message;
  }

  it.each([
    ["convert(1, mi, in)", "// 63360", convert(1, "mi", "in") === 63360],
    [
      "convert(1, gal, l, precision 10)",
      "// 3.785411784",
      convert(1, "gal", "l", { precision: 10 }) === 3.785411784,
    ],
    [
      "km/h unit",
      'factor: 0.2777777777777778, offset: 0, aliases: ["kmh", "kph"]',
      speed?.factor === 0.2777777777777778 &&
        speed.offset === 0 &&
        JSON.stringify(speed.aliases) === '["kmh","kph"]',
    ],
    [
      "parseDecimal error",
      '// Invalid value "1,5": expected a decimal number',
      message === 'Invalid value "1,5": expected a decimal number',
    ],
  ])("%s matches the README", (_name, literal, actual) => {
    expect(readme).toContain(literal);
    expect(actual).toBe(true);
  });
});
