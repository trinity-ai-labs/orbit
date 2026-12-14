# Footer

`src/footer.ts` exports `mountFooter(doc)`, called from `src/main.ts`. It appends `<footer class="site-footer">` to `body` showing "Chrome extension: " followed by `<span id="extension-name">`.

The name is read from `public/manifest.json` (imported with `?raw` and parsed), so renaming the extension in the manifest changes the footer. The call is idempotent: if a `footer.site-footer` already exists, it does nothing.

In extension mode the project links are hidden and only the extension name shows. Outside extension mode the footer also holds `<nav aria-label="Project links">` with a `<ul>` of links, in order: Source, Report an issue, Changelog and Docs. Their hrefs derive from `__REPO_URL__`: the repo URL, `/issues`, `/blob/main/apps/web/CHANGELOG.md` and `#readme`.

`__REPO_URL__` is a build-time constant that `vite.config.ts` defines from the `repository` field of `package.json`, normalised by `normalizeRepoUrl` in `src/repo-url.ts` (validates the value and maps the accepted GitHub forms to `https://github.com/<owner>/<name>`; anything else throws `RepositoryUrlError`, which fails `vite build`). Changing the repository field changes every footer link. The constant is declared in `src/env.d.ts`.

`src/footer.test.ts` derives `expectedName` from `public/manifest.json` (imported with `?raw`), so a manifest rename needs no test edit.
