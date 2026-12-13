# Deploying to GitHub Pages

`.github/workflows/pages.yml` runs on every push to `main`. It builds with `pnpm --filter @orbit/web build`, uploads `apps/web/dist` and deploys it with `actions/deploy-pages`.

- Vite's `base` is `/orbit/` for the Pages build, because the site is served from a repository subpath; extension mode uses `./`.
- The repository's Pages source must be set to **GitHub Actions** (Settings, Pages), or the deploy job has nowhere to publish.
