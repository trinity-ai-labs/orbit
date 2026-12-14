/** Raised when package.json `repository` is not a GitHub repository. */
export class RepositoryUrlError extends Error {
  constructor(value: unknown) {
    super(
      `Invalid package.json "repository" ${JSON.stringify(value)}: expected a GitHub repository as "owner/name", "github:owner/name", "git@github.com:owner/name.git", or an https://github.com/owner/name URL (optionally git+ prefixed, .git suffixed)`,
    );
    this.name = "RepositoryUrlError";
  }
}

const OWNER = "[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})";
const NAME = "[A-Za-z0-9._-]+";
const SLUG = `(${OWNER})/(${NAME})`;
const FORMS = [
  new RegExp(`^(?:git\\+)?https://github\\.com/${SLUG}/?$`),
  new RegExp(`^git\\+ssh://git@github\\.com/${SLUG}$`),
  new RegExp(`^git@github\\.com:${SLUG}$`),
  new RegExp(`^github:${SLUG}$`),
  new RegExp(`^${SLUG}$`),
];

/**
 * Normalises a package.json `repository` field to its https base URL, and
 * throws a RepositoryUrlError for anything that is not a GitHub repository.
 */
export function normalizeRepoUrl(repository: string | { url: string }): string {
  const raw =
    typeof repository === "string"
      ? repository
      : (repository as { url?: unknown } | null)?.url;
  if (typeof raw !== "string") throw new RepositoryUrlError(repository);
  const text = raw.trim();
  for (const form of FORMS) {
    const m = form.exec(text);
    if (!m) continue;
    const owner = m[1] as string;
    const name = (m[2] as string).replace(/\.git$/, "");
    if (name === "" || name === "." || name === "..") break;
    return `https://github.com/${owner}/${name}`;
  }
  throw new RepositoryUrlError(raw);
}
