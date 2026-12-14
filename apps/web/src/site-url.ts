import { normalizeRepoUrl } from "./repo-url.js";

/** The page title, the one source of the <title> and og:title text. */
export const PAGE_TITLE =
  "orbit — length, mass, temperature, volume & speed converter";

/** The path the project site is served from on GitHub Pages. */
export const PAGES_BASE = "/orbit/";

/** The public URL of the project site, derived from the repository field. */
export function siteUrl(
  repository: string | { url: string },
  base: string = PAGES_BASE,
): string {
  const { pathname } = new URL(normalizeRepoUrl(repository));
  const [owner = "", name = ""] = pathname.split("/").filter(Boolean);
  const path = base.startsWith("/") ? base : `/${base}`;
  return `https://${owner}.github.io${name ? path : "/"}`.replace(/\/*$/, "/");
}

const SHARE_TAGS = [
  /[ \t]*<script\s+type="application\/ld\+json">[\s\S]*?<\/script>[ \t]*\n?/g,
  /[ \t]*<link\s+rel="canonical"[^>]*>[ \t]*\n?/g,
  /[ \t]*<meta\s+(?:property="og:|name="twitter:)[^>]*>[ \t]*\n?/g,
];
const LD_JSON = /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/;

/** Escapes a value for HTML text and quoted attribute contexts. */
export function escapeAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Escapes a value for inside a JSON string in an inline script block. */
export function escapeJsonLd(value: string): string {
  return JSON.stringify(value)
    .slice(1, -1)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
}

const fill = (
  html: string,
  values: Record<string, string>,
  escape: (v: string) => string,
): string =>
  Object.entries(values).reduce(
    (out, [key, v]) => out.replaceAll(key, () => escape(v)),
    html,
  );

/**
 * Fills the title, site and repository URL placeholders in the page head. The
 * extension popup is not a public page, so its build drops the share tags.
 */
export function resolveHead(
  html: string,
  repository: string | { url: string },
  mode: string,
): string {
  if (mode === "extension") {
    return fill(
      SHARE_TAGS.reduce((out, tag) => out.replace(tag, ""), html),
      { __PAGE_TITLE__: PAGE_TITLE },
      escapeAttr,
    );
  }
  const values = {
    __PAGE_TITLE__: PAGE_TITLE,
    __SITE_URL__: siteUrl(repository),
    __REPO_URL__: normalizeRepoUrl(repository),
  };
  const ld = LD_JSON.exec(html);
  if (!ld) return fill(html, values, escapeAttr);
  const start = ld.index;
  const end = start + ld[0].length;
  return (
    fill(html.slice(0, start), values, escapeAttr) +
    fill(ld[0], values, escapeJsonLd) +
    fill(html.slice(end), values, escapeAttr)
  );
}
