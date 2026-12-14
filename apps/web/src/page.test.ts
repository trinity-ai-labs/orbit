// @vitest-environment happy-dom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import indexHtml from "../index.html?raw";
import packageJson from "../package.json?raw";
import manifestJson from "../public/manifest.json?raw";
import config from "../vite.config.js";
import {
  PAGE_TITLE,
  escapeAttr,
  escapeJsonLd,
  resolveHead,
  siteUrl,
} from "./site-url.js";

const sources = import.meta.glob<string>(["./**/*.ts", "!./**/*.test.ts"], {
  query: "?raw",
  import: "default",
  eager: true,
});
const stylesheets = import.meta.glob<string>("./styles/*.css", {
  query: "?raw",
  import: "default",
  eager: true,
});
const css = (name: string): string => stylesheets[`./styles/${name}.css`] ?? "";

const LD_JSON = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/;
const repository = (JSON.parse(packageJson) as { repository: { url: string } })
  .repository;
const page = new DOMParser().parseFromString(indexHtml, "text/html");
const COLOUR_LITERAL =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(|:[^;{}]*\b(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink|silver|navy|teal)\b/i;
const THIRD_PARTY = /(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}/i;

describe("index.html", () => {
  it("has a language, a descriptive title, one h1 and a main landmark", () => {
    expect(page.documentElement.lang).toBe("en");
    expect(page.title.length).toBeGreaterThan(10);
    expect(page.querySelectorAll("h1")).toHaveLength(1);
    expect(page.querySelectorAll("main")).toHaveLength(1);
    expect(page.querySelectorAll("main form")).toHaveLength(1);
  });

  it("describes all five dimensions in the meta and manifest descriptions", () => {
    const meta =
      page.querySelector('meta[name="description"]')?.getAttribute("content") ??
      "";
    const manifest = (JSON.parse(manifestJson) as { description: string })
      .description;
    for (const word of ["length", "mass", "temperature", "volume", "speed"]) {
      expect(meta).toContain(word);
      expect(manifest).toContain(word);
    }
    expect(manifest.length).toBeLessThanOrEqual(132);
  });

  it("hides the Result box with display:none when it has the hidden attribute", () => {
    // happy-dom does not evaluate stylesheets, so pin the rule in the source:
    // `.result` is display:grid, which would otherwise defeat `hidden`.
    const rule = /\.result\s*\{[^}]*&\[hidden\]\s*\{\s*display:\s*none;/;
    expect(css("app")).toMatch(rule);
  });

  it("labels every input and select", () => {
    const controls = [...page.querySelectorAll("input, select")];
    expect(controls.length).toBe(4);
    for (const control of controls) {
      expect(page.querySelector(`label[for="${control.id}"]`)).not.toBeNull();
    }
  });

  it("makes the skip link the first focusable element, targeting the form", () => {
    const first = page.querySelector(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    expect(first?.classList.contains("skip-link")).toBe(true);
    expect(first?.getAttribute("href")).toBe("#converter");
    expect(page.getElementById("converter")?.tagName).toBe("FORM");
  });

  it("has a hidden formula line right after the result", () => {
    const formula = page.getElementById("formula");
    expect(formula?.hidden).toBe(true);
    expect(page.getElementById("result")?.nextElementSibling).toBe(formula);
  });

  it("announces the result politely and names the swap button", () => {
    expect(
      page.getElementById("result-announce")?.getAttribute("aria-live"),
    ).toBe("polite");
    expect(page.querySelector("output")?.getAttribute("aria-live")).toBe("off");
    expect(page.getElementById("swap")?.getAttribute("aria-label")).toBe(
      "Swap units",
    );
  });

  it("loads the app from one external module and has no inline script or handler", () => {
    const scripts = [
      ...page.querySelectorAll('script:not([type="application/ld+json"])'),
    ];
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.getAttribute("type")).toBe("module");
    expect(scripts[0]?.getAttribute("src")).toBe("/src/main.ts");
    expect(scripts[0]?.textContent.trim()).toBe("");
    for (const el of page.querySelectorAll("*")) {
      const handlers = el.getAttributeNames().filter((n) => /^on/i.test(n));
      expect(handlers).toEqual([]);
    }
  });

  it("loads nothing from a third-party host", () => {
    expect(indexHtml.replace(LD_JSON, "")).not.toMatch(THIRD_PARTY);
  });

  it("has a 50 to 60 character title naming all five dimensions", () => {
    const resolved = new DOMParser().parseFromString(
      resolveHead(indexHtml, repository, "production"),
      "text/html",
    );
    const title = resolved.title.trim();
    expect(title.length).toBeGreaterThanOrEqual(50);
    expect(title.length).toBeLessThanOrEqual(60);
    for (const word of ["length", "mass", "temperature", "volume", "speed"]) {
      expect(title).toContain(word);
    }
  });

  it("carries valid JSON-LD describing a free web application", () => {
    const ld = JSON.parse(LD_JSON.exec(indexHtml)?.[1] ?? "") as Record<
      string,
      unknown
    >;
    expect(ld).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "orbit",
      applicationCategory: "UtilitiesApplication",
      offers: { price: "0" },
    });
    for (const key of ["description", "url", "license"]) {
      expect(String(ld[key]).length).toBeGreaterThan(0);
    }
  });

  it("has Open Graph tags and a 1200x630 image", () => {
    for (const p of ["title", "description", "type", "url", "image"]) {
      expect(page.querySelector(`meta[property="og:${p}"]`), p).not.toBeNull();
    }
    const image = page
      .querySelector('meta[property="og:image"]')
      ?.getAttribute("content");
    expect(image).toMatch(/og-image\.png$/);
    const png = readFileSync(
      join(import.meta.dirname, "../public/og-image.png"),
    );
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });

  it("names no host or owner of its own; the build resolves the URLs", () => {
    expect(indexHtml).not.toMatch(/github\.io|github\.com/);
    expect(page.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    const resolved = resolveHead(indexHtml, repository, "production");
    expect(resolved).not.toMatch(/__SITE_URL__|__REPO_URL__/);
    const doc = new DOMParser().parseFromString(resolved, "text/html");
    const href = doc
      .querySelector('link[rel="canonical"]')
      ?.getAttribute("href");
    expect(href).toBe(siteUrl(repository));
    expect(href).toMatch(/^https:\/\/[^/?]+\/orbit\/$/);
    expect(
      doc.querySelector('meta[property="og:image"]')?.getAttribute("content"),
    ).toBe(`${siteUrl(repository)}og-image.png`);
  });

  it("keeps og:title equal to the page title, from one source", () => {
    const doc = new DOMParser().parseFromString(
      resolveHead(indexHtml, repository, "production"),
      "text/html",
    );
    const og =
      doc.querySelector('meta[property="og:title"]')?.getAttribute("content") ??
      "";
    expect(og).toBe(doc.title.trim());
    expect(og).toBe(PAGE_TITLE);
    for (const word of ["length", "mass", "temperature", "volume", "speed"]) {
      expect(og).toContain(word);
    }
    const popup = new DOMParser().parseFromString(
      resolveHead(indexHtml, repository, "extension"),
      "text/html",
    );
    expect(popup.title.trim()).toBe(PAGE_TITLE);
  });

  it("escapes a hostile value per context", () => {
    const hostile = "a\"</script><b>&'";
    const ld = escapeJsonLd(hostile);
    expect(ld).not.toMatch(/[<>&]/);
    expect(JSON.parse(`"${ld}"`)).toBe(hostile);
    expect(escapeAttr(hostile)).toBe(
      "a&quot;&lt;/script&gt;&lt;b&gt;&amp;&#39;",
    );
    const resolved = resolveHead(indexHtml, repository, "production");
    expect(LD_JSON.exec(resolved)?.[1]).not.toContain("</script>");
    expect(() => {
      JSON.parse(LD_JSON.exec(resolved)?.[1] ?? "");
    }).not.toThrow();
  });

  it("drops the share tags from the extension popup", () => {
    const popup = resolveHead(indexHtml, repository, "extension");
    expect(popup).not.toMatch(/ld\+json|canonical|og:|__SITE_URL__/);
    expect(popup).toContain('<script type="module"');
  });

  it("resolves the head through a transformIndexHtml plugin", () => {
    const resolve = config as unknown as (env: { mode: string }) => {
      plugins: { transformIndexHtml?: unknown }[];
    };
    for (const mode of ["production", "extension"]) {
      expect(
        resolve({ mode }).plugins.filter((p) => p.transformIndexHtml),
      ).toHaveLength(1);
    }
  });
});

describe("package", () => {
  const pkg = JSON.parse(packageJson) as {
    name: string;
    private: boolean;
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };

  it("is the private @orbit/web, built on @orbit/core via the workspace", () => {
    expect(pkg.name).toBe("@orbit/web");
    expect(pkg.private).toBe(true);
    expect(pkg.dependencies["@orbit/core"]).toBe("workspace:*");
  });

  it("lists no UI framework", () => {
    const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    expect(
      names.filter((n) =>
        /^(react|react-dom|vue|svelte|solid-js|preact|lit)$/.test(n),
      ),
    ).toEqual([]);
  });

  it("builds for the GitHub Pages project path", () => {
    const resolve = config as (env: { mode: string }) => { base: string };
    expect(resolve({ mode: "production" }).base).toBe("/orbit/");
    expect(resolve({ mode: "extension" }).base).toBe("./");
  });

  it("defines no unit tables or error classes of its own", () => {
    const files = Object.entries(sources);
    expect(files.length).toBeGreaterThan(2);
    for (const [file, text] of files) {
      // The repository-URL error is the web build's own, not a conversion error.
      const own = text.replace(/class RepositoryUrlError extends Error/, "");
      expect(own, file).not.toMatch(/extends\s+\w*Error\b/);
      expect(text, file).not.toMatch(/\bfactor\b/);
    }
  });
});

describe("stylesheets", () => {
  it("keeps colour literals in tokens.css alone", () => {
    expect(css("tokens")).toMatch(COLOUR_LITERAL);
    for (const [file, text] of Object.entries(stylesheets)) {
      if (file.endsWith("/tokens.css")) continue;
      expect(text, file).not.toMatch(COLOUR_LITERAL);
    }
    expect(css("app").length).toBeGreaterThan(0);
  });

  it("has dark values under prefers-color-scheme", () => {
    expect(css("tokens")).toContain("@media (prefers-color-scheme: dark)");
  });

  it("styles focus, the 480px and 768px layouts, and reduced motion", () => {
    const app = css("app");
    expect(app).toContain(":focus-visible");
    expect(app).toContain("@media (min-width: 480px)");
    expect(app).toContain("@media (min-width: 768px)");
    expect(app).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[^@]*transition: none/,
    );
  });

  it("loads nothing from a third-party host", () => {
    for (const [file, text] of Object.entries(stylesheets)) {
      expect(text, file).not.toMatch(THIRD_PARTY);
      expect(text, file).not.toMatch(/@font-face|@import/);
    }
  });
});
