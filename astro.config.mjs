import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Pure static export. No SSR adapter on purpose: an adapter would emit
// `dist/_worker.js`, which makes Cloudflare Pages ignore the `functions/`
// directory that serves the release proxy (`/releases/*`).
export default defineConfig({
  site: "https://senate.elata.ai",
  output: "static",
  trailingSlash: "ignore",
  markdown: {
    shikiConfig: { theme: "github-dark-default", wrap: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
