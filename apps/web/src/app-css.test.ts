import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
const appCss = readFileSync(
  new URL("./styles/app.css", import.meta.url),
  "utf8",
);

/**
 * Body of the rule whose selector is exactly `selector`, found at brace depth 0
 * of `css` only (so a grouped selector inside an @media block never matches).
 */
function blockBody(css: string, selector: string): string | undefined {
  let depth = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (depth === 0 && css.startsWith(selector, i)) {
      const prev = i === 0 ? "" : (css[i - 1] ?? "");
      const after = /^\s*\{/.exec(css.slice(i + selector.length));
      if ((prev === "" || prev === "}" || /\s/.test(prev)) && after) {
        const start = i + selector.length + after[0].length;
        let d = 1;
        for (let j = start; j < css.length; j++) {
          if (css[j] === "{") d++;
          else if (css[j] === "}" && --d === 0) return css.slice(start, j);
        }
        return undefined;
      }
    }
  }
  return undefined;
}

const DISPLAY_NONE = /(^|[;\s])display\s*:\s*none\s*(;|$)/;

// Guards the invisible failure: a `.result { display: grid }` outranks the UA
// `[hidden]` rule, so without its own `&[hidden] { display: none }` the result
// stays visible when it should be hidden.
describe("app.css", () => {
  it("keeps .result hidden when the hidden attribute is set", () => {
    const result = blockBody(appCss, ".result");
    expect(result).toBeDefined();
    expect(result).toContain("display: grid");
    const hidden = blockBody(result ?? "", "&[hidden]");
    expect(hidden).toBeDefined();
    expect(hidden).toMatch(DISPLAY_NONE);
  });

  it("does not credit a &[hidden] block from another rule", () => {
    const css =
      ".result { display: grid; } .formula { &[hidden] { display: none; } }";
    expect(
      blockBody(blockBody(css, ".result") ?? "", "&[hidden]"),
    ).toBeUndefined();
  });
});
