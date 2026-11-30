/**
 * Cloudflare Worker entrypoint for https://senate.elata.ai.
 *
 * Serves the allowlisted GitHub Releases proxy under `/releases/*`, locale
 * redirects (`/zh-cn`, `/cn` → `/zh/`), and delegates all other routes to the
 * static Astro build bound at `env.ASSETS`.
 */
import { handleDownload, handleLatest, textResponse, type Env } from "./releases";

interface WorkerEnv extends Env {
  ASSETS: Fetcher;
}

const ZH_REDIRECT_PATHS = new Set(["/zh-cn", "/zh-cn/", "/cn", "/cn/"]);

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (ZH_REDIRECT_PATHS.has(path)) {
      return Response.redirect(new URL("/zh/", url.origin).toString(), 301);
    }

    if (path === "/releases/latest" || path === "/releases/latest/") {
      return handleLatest(request, env);
    }

    if (path.startsWith("/releases/download/")) {
      const rest = path.slice("/releases/download/".length);
      const parts = rest.split("/");
      if (parts.length === 2 && parts[0] && parts[1]) {
        let tag: string;
        let asset: string;
        try {
          tag = decodeURIComponent(parts[0]);
          asset = decodeURIComponent(parts[1]);
        } catch {
          return textResponse("not found: unknown Senate release asset\n", 404, "public, max-age=300");
        }
        return handleDownload(request, tag, asset);
      }
      return textResponse("not found: unknown Senate release asset\n", 404, "public, max-age=300");
    }

    if (path === "/releases" || path.startsWith("/releases/")) {
      return textResponse("not found\n", 404, "public, max-age=300");
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<WorkerEnv>;
