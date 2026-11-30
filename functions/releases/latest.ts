/**
 * GET /releases/latest
 *
 * Returns the latest published Senate release tag as plain text (`v0.15.0\n`),
 * or as JSON (`{"tag":"v0.15.0"}`) with `?format=json`. Used by
 * `/install.sh` and `/install.ps1` so installers never need to reach GitHub.
 */
import { handleLatest, type Env } from "../../edge/releases";

export const onRequest: PagesFunction<Env> = async ({ request, env }) => handleLatest(request, env);
