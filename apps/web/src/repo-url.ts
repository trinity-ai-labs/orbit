/** Normalises a package.json `repository` field to its https base URL. */
export function normalizeRepoUrl(repository: string | { url: string }): string {
  const raw = typeof repository === "string" ? repository : repository.url;
  return raw
    .trim()
    .replace(/^git\+/, "")
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");
}
