import { describe, expect, it } from "vitest";
import { RepositoryUrlError, normalizeRepoUrl } from "./repo-url.js";
import { siteUrl } from "./site-url.js";

const GOOD = [
  "https://github.com/o/r",
  "https://github.com/o/r.git",
  "https://github.com/o/r/",
  "git+https://github.com/o/r.git",
  "git+ssh://git@github.com/o/r.git",
  "git@github.com:o/r",
  "git@github.com:o/r.git",
  "github:o/r",
  "o/r",
  { url: "git+https://github.com/o/r.git" },
];
const BAD = [
  "",
  "http://github.com/o/r",
  "https://gitlab.com/o/r",
  "https://github.com/o",
  "https://github.com/o/r/extra",
  "https://github.com/o/r/tree/main",
  'github:o/r"><script>',
  'github:o/r"x',
  "o/r x",
  "o/r<script>",
];
const message = (v: unknown): string =>
  `Invalid package.json "repository" ${JSON.stringify(v)}: expected a GitHub repository as "owner/name", "github:owner/name", "git@github.com:owner/name.git", or an https://github.com/owner/name URL (optionally git+ prefixed, .git suffixed)`;

describe("normalizeRepoUrl", () => {
  it.each(GOOD)("accepts %j", (input) => {
    expect(normalizeRepoUrl(input)).toBe("https://github.com/o/r");
  });

  it.each(BAD)("rejects %j with an actionable message", (input) => {
    const fail = (): unknown => normalizeRepoUrl(input);
    expect(fail).toThrow(RepositoryUrlError);
    expect(fail).toThrow(message(input));
    expect(fail).not.toThrow(TypeError);
  });

  it.each(BAD)("makes siteUrl reject %j the same way", (input) => {
    expect(() => siteUrl(input)).toThrow(message(input));
  });
});
