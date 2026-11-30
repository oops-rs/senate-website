/**
 * GET /releases/download/:tag/:asset
 *
 * Streams one Senate release asset from GitHub Releases through the
 * Cloudflare edge. Only the archives published by Senate's release workflow
 * (`senate-<tag>-<target>.tar.gz`, `senate-<tag>-x86_64-pc-windows-msvc.zip`)
 * and `SHA256SUMS.txt` are allowed, for well-formed tags only.
 */
import { handleDownload, type Env } from "../../../../edge/releases";

export const onRequest: PagesFunction<Env, "tag" | "asset"> = async ({ request, params }) => {
  const tag = typeof params.tag === "string" ? params.tag : "";
  const asset = typeof params.asset === "string" ? params.asset : "";
  return handleDownload(request, tag, asset);
};
