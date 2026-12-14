import { normalizeRepoUrl } from "./repo-url.js";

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

/**
 * Fills the site and repository URL placeholders in the page head. The
 * extension popup is not a public page, so its build drops the share tags.
 */
export function resolveHead(
  html: string,
  repository: string | { url: string },
  mode: string,
): string {
  if (mode === "extension") {
    return SHARE_TAGS.reduce((out, tag) => out.replace(tag, ""), html);
  }
  return html
    .replaceAll("__SITE_URL__", siteUrl(repository))
    .replaceAll("__REPO_URL__", normalizeRepoUrl(repository));
}
