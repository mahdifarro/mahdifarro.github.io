import { defineConfig } from "vite";

// Built into docs/ for GitHub Pages (repo: mahdifarro.github.io)
export default defineConfig({
  base: "/",
  build: {
    outDir: "docs"
  }
});
