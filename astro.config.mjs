import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// Pure static export. No SSR adapter on purpose: an adapter would emit
// `dist/_worker.js`, which makes Cloudflare Pages ignore the `functions/`
// directory that serves the release proxy (`/releases/*`).
export default defineConfig({
  site: "https://senate.elata.ai",
  output: "static",
  trailingSlash: "ignore",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
