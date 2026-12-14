# @orbit/web

The browser converter page of Orbit, built with Vite and shipped to GitHub Pages. It converts length, mass, temperature, volume and speed units using `@orbit/core`.

## Rules

- Styles use design tokens only through `var(--…)`; see [Design tokens](rules/design-tokens.md).

## Commands

- `pnpm dev`, `pnpm build`, `pnpm preview`: Vite dev server, build, preview.
- `pnpm typecheck`: `tsc --noEmit`.

## Pages

- [Design tokens](rules/design-tokens.md)
- [Converter](tech-guide/converter/converter.md)
- [Chrome extension build](tech-guide/converter/extension.md)
- [Footer](tech-guide/converter/footer.md)
- [Share metadata and canonical URL](tech-guide/converter/share-metadata.md)
- [Deploying to GitHub Pages](tech-guide/deploy/github-pages.md)
- [Dev server port](tech-guide/converter/dev-server.md)
- [Using the converter](user-guide/converter/using.md)
