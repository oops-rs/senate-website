/**
 * GET /releases/download/:tag/:asset
 *
 * Streams one Senate release asset from GitHub Releases through the
 * Cloudflare edge. Only the archives published by Senate's release workflow
 * (`senate-<tag>-<target>.tar.gz`, `senate-<tag>-x86_64-pc-windows-msvc.zip`)
 * and `SHA256SUMS.txt` are allowed, for well-formed tags only.
 */
import {
  CONTENT_TYPES,
  classifyAsset,
  fetchAsset,
  methodNotAllowed,
  textResponse,
  type Env,
} from "../../../../edge/releases";

const PASS_THROUGH = ["Content-Length", "ETag", "Last-Modified"] as const;

export const onRequest: PagesFunction<Env, "tag" | "asset"> = async ({ request, params }) => {
  if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed();

  const tag = typeof params.tag === "string" ? params.tag : "";
  const asset = typeof params.asset === "string" ? params.asset : "";
  const kind = classifyAsset(tag, asset);
  if (!kind) {
    return textResponse("not found: unknown Senate release asset\n", 404, "public, max-age=300");
  }

  let upstream: Response;
  try {
    upstream = await fetchAsset(tag, asset, request.method === "HEAD" ? "HEAD" : "GET");
  } catch {
    return textResponse("upstream release download failed; try again shortly\n", 502);
  }

  if (upstream.status === 404) {
    return textResponse(`not found: ${asset} is not published for ${tag}\n`, 404, "public, max-age=60");
  }
  if (!upstream.ok) {
    return textResponse(`upstream release download failed (HTTP ${upstream.status})\n`, 502);
  }

  const headers = new Headers({
    "Content-Type": CONTENT_TYPES[kind],
    "Cache-Control": "public, max-age=3600, s-maxage=86400",
    "X-Content-Type-Options": "nosniff",
    "Access-Control-Allow-Origin": "*",
  });
  if (kind !== "sums") headers.set("Content-Disposition", `attachment; filename="${asset}"`);
  for (const name of PASS_THROUGH) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(request.method === "HEAD" ? null : upstream.body, { status: 200, headers });
};
