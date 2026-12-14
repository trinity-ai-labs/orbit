import manifestText from "../public/manifest.json?raw";

const name = (JSON.parse(manifestText) as { name: string }).name;

/** Appends the footer naming the Chrome extension, once, after `main`. */
export function mountFooter(
  doc: Document,
  options: { mode?: string } = {},
): void {
  const { mode = "extension" } = options;
  if (doc.querySelector("footer.site-footer")) return;
  const footer = doc.createElement("footer");
  footer.className = "site-footer";
  const p = doc.createElement("p");
  p.append("Chrome extension: ");
  const span = doc.createElement("span");
  span.id = "extension-name";
  span.textContent = name;
  p.append(span);
  footer.append(p);
  if (mode !== "extension") {
    const nav = doc.createElement("nav");
    nav.setAttribute("aria-label", "Project links");
    const ul = doc.createElement("ul");
    const links: [string, string][] = [
      ["Source", __REPO_URL__],
      ["Report an issue", `${__REPO_URL__}/issues`],
      ["Changelog", `${__REPO_URL__}/blob/main/apps/web/CHANGELOG.md`],
      ["Docs", `${__REPO_URL__}#readme`],
    ];
    for (const [text, href] of links) {
      const li = doc.createElement("li");
      const a = doc.createElement("a");
      a.href = href;
      a.textContent = text;
      li.append(a);
      ul.append(li);
    }
    nav.append(ul);
    footer.append(nav);
  }
  doc.body.append(footer);
}
