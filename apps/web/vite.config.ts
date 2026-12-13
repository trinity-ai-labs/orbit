import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };
import { normalizeRepoUrl } from "./src/repo-url.js";

const define = {
  __REPO_URL__: JSON.stringify(normalizeRepoUrl(pkg.repository)),
};

// The dev port comes from PORT. Bind to it and fail loudly if
// it is taken, rather than hopping to another port nobody can reach.
const parsed = Number.parseInt(process.env.PORT ?? "", 10);
const port = Number.isInteger(parsed) && parsed > 0 ? parsed : 5173;
const serverOpts = { port, strictPort: true };

// GitHub Pages serves the project site from /orbit/. The Chrome extension
// popup is loaded from its own folder, so its build uses relative URLs.
export default defineConfig(({ mode }) =>
  mode === "extension"
    ? {
        base: "./",
        build: {
          outDir: "dist-extension",
          emptyOutDir: true,
          modulePreload: false,
        },
        define,
        server: serverOpts,
        preview: serverOpts,
      }
    : {
        base: "/orbit/",
        build: { modulePreload: false },
        define,
        server: serverOpts,
        preview: serverOpts,
      },
);
