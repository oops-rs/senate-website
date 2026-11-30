/**
 * Shared logic for the GitHub Releases proxy served by Cloudflare Pages
 * Functions under `/releases/*`.
 *
 * The proxy is deliberately narrow: it only ever talks to one repository and
 * only forwards release assets whose names match the archives Senate's release
 * workflow publishes, so it cannot be used as an open proxy.
 */

export const REPO = "oops-rs/senate";

/** Prebuilt targets published by `.github/workflows/release.yml`. */
export const TARGETS = [
  "aarch64-apple-darwin",
  "x86_64-apple-darwin",
  "x86_64-unknown-linux-gnu",
  "aarch64-unknown-linux-gnu",
  "x86_64-pc-windows-msvc",
] as const;

export const CHECKSUMS_ASSET = "SHA256SUMS.txt";

/** `v1.2.3` or `v1.2.3-rc.1`; nothing that could escape a path segment. */
const TAG_RE = /^v\d{1,4}\.\d{1,4}\.\d{1,4}(?:-[0-9A-Za-z][0-9A-Za-z.-]{0,31})?$/;

export interface Env {
  /** Optional token, only used for the GitHub REST API (higher rate limit). */
  GITHUB_TOKEN?: string;
}

export function isValidTag(tag: string): boolean {
  return TAG_RE.test(tag);
}

export type AssetKind = "tar.gz" | "zip" | "dmg" | "sums";

/**
 * Returns the asset kind when `asset` is one of the files published for
 * `tag`, otherwise `null`. Archive names must embed the same tag as the path.
 */
export function classifyAsset(tag: string, asset: string): AssetKind | null {
  if (!isValidTag(tag)) return null;
  if (asset === CHECKSUMS_ASSET) return "sums";
  if (asset === `Senate-${tag.slice(1)}.dmg`) return "dmg";
  for (const target of TARGETS) {
    const stem = `senate-${tag}-${target}`;
    if (target.endsWith("windows-msvc")) {
      if (asset === `${stem}.zip`) return "zip";
    } else if (asset === `${stem}.tar.gz`) {
      return "tar.gz";
    }
  }
  return null;
}

export const CONTENT_TYPES: Record<AssetKind, string> = {
  "tar.gz": "application/gzip",
  zip: "application/zip",
  dmg: "application/x-apple-diskimage",
  sums: "text/plain; charset=utf-8",
};

const USER_AGENT = "senate-website-release-proxy (+https://senate.elata.ai)";

/** Plain-text response with security headers and an explicit cache policy. */
export function textResponse(body: string, status: number, cacheControl = "no-store"): Response {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export function methodNotAllowed(): Response {
  const res = textResponse("method not allowed\n", 405);
  res.headers.set("Allow", "GET, HEAD");
  return res;
}

/**
 * Resolves the latest published release tag. Tries the REST API first (uses
 * `GITHUB_TOKEN` when configured) and falls back to the `releases/latest`
 * redirect on github.com, which is not subject to API rate limits.
 */
export async function resolveLatestTag(env: Env): Promise<string | null> {
  const headers: Record<string, string> = {
    "User-Agent": USER_AGENT,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers,
      cf: { cacheTtl: 120, cacheEverything: true },
    });
    if (res.ok) {
      const data = (await res.json()) as { tag_name?: unknown };
      if (typeof data.tag_name === "string" && isValidTag(data.tag_name)) {
        return data.tag_name;
      }
    }
  } catch {
    // fall through to the redirect probe
  }

  try {
    const res = await fetch(`https://github.com/${REPO}/releases/latest`, {
      method: "HEAD",
      redirect: "manual",
      headers: { "User-Agent": USER_AGENT },
    });
    const location = res.headers.get("Location") ?? "";
    const match = /\/releases\/tag\/([^/?#]+)$/.exec(location);
    const tag = match?.[1] ? decodeURIComponent(match[1]) : "";
    if (isValidTag(tag)) return tag;
  } catch {
    // give up below
  }
  return null;
}

/** Fetches one allowlisted release asset from GitHub (following its CDN redirect). */
export async function fetchAsset(tag: string, asset: string, method: "GET" | "HEAD"): Promise<Response> {
  const url = `https://github.com/${REPO}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(asset)}`;
  return fetch(url, {
    method,
    redirect: "follow",
    headers: { "User-Agent": USER_AGENT },
    // A tag's assets never change once published: let the edge keep them.
    cf: { cacheEverything: true, cacheTtlByStatus: { "200-299": 86400, "404": 60, "500-599": 0 } },
  });
}

const LATEST_CACHE_CONTROL = "public, max-age=60, s-maxage=300";
const PASS_THROUGH_HEADERS = ["Content-Length", "ETag", "Last-Modified"] as const;

export async function handleLatest(request: Request, env: Env): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed();

  const tag = await resolveLatestTag(env);
  if (!tag) {
    return textResponse(
      "could not resolve the latest Senate release; pass --version vX.Y.Z explicitly\n",
      502,
    );
  }

  const url = new URL(request.url);
  if (url.searchParams.get("format") === "json") {
    return new Response(request.method === "HEAD" ? null : JSON.stringify({ tag }) + "\n", {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": LATEST_CACHE_CONTROL,
        "X-Content-Type-Options": "nosniff",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
  const res = textResponse(`${tag}\n`, 200, LATEST_CACHE_CONTROL);
  return request.method === "HEAD" ? new Response(null, res) : res;
}

export async function handleDownload(request: Request, tag: string, asset: string): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return methodNotAllowed();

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
  for (const name of PASS_THROUGH_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }

  return new Response(request.method === "HEAD" ? null : upstream.body, { status: 200, headers });
}
