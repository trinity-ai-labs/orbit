# Share metadata and canonical URL

`index.html` carries a canonical link, Open Graph and Twitter tags and JSON-LD, with the placeholders `__SITE_URL__` and `__REPO_URL__`. The `orbit-head` plugin in `vite.config.ts` fills them through `resolveHead` in `src/site-url.ts`.

- `siteUrl` derives `https://<owner>.github.io/orbit/` from the `repository` field; `PAGES_BASE` (`/orbit/`) is also the Vite `base` of the Pages build.
- The extension build (`--mode extension`) drops the canonical, `og:`, `twitter:` and JSON-LD tags, since the popup is not a public page.
- The preview image is `public/og-image.png`. `src/page.test.ts` pins the tags in `index.html`.
