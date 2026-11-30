/**
 * GET /releases/latest
 *
 * Returns the latest published Senate release tag as plain text (`v0.15.0\n`),
 * or as JSON (`{"tag":"v0.15.0"}`) with `?format=json`. Used by
 * `/install.sh` and `/install.ps1` so installers never need to reach GitHub.
 */
import { methodNotAllowed, resolveLatestTag, textResponse, type Env } from "../../edge/releases";

const CACHE_CONTROL = "public, max-age=60, s-maxage=300";

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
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
        "Cache-Control": CACHE_CONTROL,
        "X-Content-Type-Options": "nosniff",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
  const res = textResponse(`${tag}\n`, 200, CACHE_CONTROL);
  return request.method === "HEAD" ? new Response(null, res) : res;
};
