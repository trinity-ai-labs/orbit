// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import manifestText from "../public/manifest.json?raw";
import pkgText from "../package.json?raw";
import viteConfig from "../vite.config.js";
import { mountFooter } from "./footer.js";
import { normalizeRepoUrl } from "./repo-url.js";

const repoUrl = normalizeRepoUrl(
  (JSON.parse(pkgText) as { repository: string | { url: string } }).repository,
);

const expectedName = (JSON.parse(manifestText) as { name: string }).name;

describe("mountFooter", () => {
  beforeEach(() => {
    document.body.innerHTML = "<main></main>";
    vi.stubGlobal("__REPO_URL__", repoUrl);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows the extension name after main", () => {
    expect(typeof expectedName).toBe("string");
    expect(expectedName.length).toBeGreaterThan(0);
    mountFooter(document);
    const footer = document.querySelector("footer.site-footer");
    expect(footer?.previousElementSibling?.tagName).toBe("MAIN");
    expect(document.getElementById("extension-name")?.textContent).toBe(
      expectedName,
    );
    expect(footer?.textContent).toBe(`Chrome extension: ${expectedName}`);
  });

  it("lists the four repo links in a labelled nav in web mode", () => {
    mountFooter(document, { mode: "production" });
    const links = [
      ...document.querySelectorAll('footer nav[aria-label="Project links"] a'),
    ];
    expect(links.map((a) => a.textContent)).toEqual([
      "Source",
      "Report an issue",
      "Changelog",
      "Docs",
    ]);
    for (const a of links) {
      expect(a.getAttribute("href")?.startsWith(repoUrl)).toBe(true);
    }
    expect(links.map((a) => a.getAttribute("href"))).toEqual([
      repoUrl,
      `${repoUrl}/issues`,
      `${repoUrl}/blob/main/apps/web/CHANGELOG.md`,
      `${repoUrl}#readme`,
    ]);
    expect(document.body.innerHTML).not.toContain("npmjs.com");
  });

  it("has no link in extension mode", () => {
    mountFooter(document, { mode: "extension" });
    const footer = document.querySelector("footer.site-footer");
    expect(footer?.querySelector("a")).toBeNull();
    expect(footer?.querySelector("nav")).toBeNull();
    expect(footer?.textContent).toBe(`Chrome extension: ${expectedName}`);
  });

  it.each(["production", "extension"])(
    "keeps structure and mounts once in %s mode",
    (mode) => {
      mountFooter(document, { mode });
      mountFooter(document, { mode });
      expect(document.querySelectorAll("footer.site-footer")).toHaveLength(1);
      const footer = document.querySelector("footer.site-footer");
      expect(footer?.previousElementSibling?.tagName).toBe("MAIN");
      expect(document.getElementById("extension-name")?.textContent).toBe(
        expectedName,
      );
    },
  );

  it("mounts only once", () => {
    mountFooter(document);
    mountFooter(document);
    expect(document.querySelectorAll("footer.site-footer")).toHaveLength(1);
  });
});

describe("repo url", () => {
  it.each(["production", "extension"])(
    "defines __REPO_URL__ from the manifest in %s mode",
    (mode) => {
      const cfg = (
        viteConfig as unknown as (env: { mode: string }) => {
          define: Record<string, string>;
        }
      )({ mode });
      expect(cfg.define.__REPO_URL__).toBe(JSON.stringify(repoUrl));
    },
  );

  it.each([
    "git+https://github.com/a/b.git",
    "https://github.com/a/b/",
    { url: "git+https://github.com/a/b.git" },
  ])("normalises %j", (input) => {
    expect(normalizeRepoUrl(input)).toBe("https://github.com/a/b");
  });
});
