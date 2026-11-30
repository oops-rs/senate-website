# senate-website

The official website for [**Senate**](https://github.com/oops-rs/senate), a deliberation system for people and their coding agents (Claude Code, Codex, Antigravity).

Served at **https://senate.elata.ai**: English at `/`, Simplified Chinese at `/zh/`. It also hosts the install scripts and a GitHub Releases proxy, so installing Senate never requires direct access to GitHub.

## Stack

- **[Astro 5](https://astro.build)**: static site generation, zero JS by default
- **[React 19](https://react.dev)**: islands only (`InstallTabs`, `Showcase`)
- **[Tailwind CSS v4](https://tailwindcss.com)**: via `@tailwindcss/vite`
- **[Shiki](https://shiki.style)**: build-time highlighting for shell, TOML and JSON
- **[Cloudflare Pages](https://pages.cloudflare.com)**: static hosting, plus **Pages Functions** for `/releases/*`

Fonts are self-hosted (Inter and JetBrains Mono via `@fontsource/*`). Nothing is loaded from a font CDN.

## Quick start

```bash
npm install
npm run dev            # http://localhost:4321 (static pages only)
npm run build          # → dist/
npm run preview        # build + `wrangler pages dev dist` (pages + Functions) on :8788
npm run check          # astro check (site) + tsc -p functions (edge code)
npm run check:scripts  # sh -n + dry run of public/install.sh
```

Requires **Node 20+**.

## Project layout

```
src/
├── pages/
│   ├── index.astro            # English  → /      (lang="en")
│   └── zh/index.astro         # Chinese  → /zh/   (lang="zh-CN")
├── layouts/
│   ├── Base.astro             # <html lang>, meta, hreflang, OG, JSON-LD, language memory
│   └── Landing.astro          # the page, assembled from sections for one locale
├── i18n/
│   ├── types.ts               # the Dict shape: every string the page shows
│   ├── en.ts                  # English copy
│   └── zh.ts                  # Simplified Chinese copy (typed as Dict, so nothing can be missing)
├── components/
│   ├── astro/                 # static sections: Nav, Hero, Quickstart, ValueGrid,
│   │                          # ShowcaseSection, Modes, Governance, Platforms,
│   │                          # FinalCTA, Footer, CodeBlock, Emblem
│   └── react/
│       ├── InstallTabs.tsx    # client:load / client:visible: install switcher + copy
│       └── Showcase.tsx       # client:visible: tabs over pre-rendered Shiki panels
├── lib/
│   ├── snippets.ts            # install commands, URLs, code samples (comments localized)
│   └── highlight.ts           # Shiki wrapper
└── styles/global.css          # Tailwind import, @theme tokens, base styles

functions/                     # Cloudflare Pages Functions
├── releases/latest.ts                       # GET /releases/latest
├── releases/download/[tag]/[asset].ts       # GET /releases/download/:tag/:asset
└── tsconfig.json                            # Workers types, checked by `npm run check`
edge/releases.ts               # shared proxy logic: allowlist, GitHub fetches

public/
├── install.sh                 # macOS / Linux / WSL installer
├── install.ps1                # Windows PowerShell installer
├── _headers                   # security + cache headers
├── _redirects                 # /zh-cn, /cn → /zh/
├── _routes.json               # only /releases/* invokes Functions
├── favicon.svg, og.png
```

## Localization

- Every visible string lives in `src/i18n/en.ts` and `src/i18n/zh.ts`. Both are typed as `Dict`, so a key missing from either locale fails `npm run check`.
- Code-sample comments are localized in `src/lib/snippets.ts`; commands stay as written.
- Each page sets `<html lang>`, a canonical URL, `<link rel="alternate" hreflang="en|zh-CN|x-default">` and `og:locale`.
- The `EN / 中文` switcher in the header links between `/` and `/zh/` and stores the choice in `localStorage` (`senate-lang`). Only an explicit choice redirects: a visitor who picked 中文 and later opens `/` is sent to `/zh/`. Shared `/zh/` links are never redirected away, and nothing is inferred from the browser language.

To add copy, add the key to `Dict` in `types.ts`, then fill it in both locale files.

## Install scripts

| Platform | Command |
|---|---|
| macOS / Linux / WSL | `curl -fsSL https://senate.elata.ai/install.sh \| sh` |
| Windows (PowerShell) | `irm https://senate.elata.ai/install.ps1 \| iex` |
| Homebrew | `brew install oops-rs/tap/senate` |
| Cargo | `cargo install senate senated` |

By default both scripts resolve the latest tag from `https://senate.elata.ai/releases/latest`, and download the archive and `SHA256SUMS.txt` from `https://senate.elata.ai/releases/download/<tag>/`. Before installing anything, they verify the archive against its `SHA256SUMS.txt` entry. A missing entry or a mismatch aborts the install (fail closed). Binaries are installed atomically through sibling temp files.

| Variable (`install.sh` flag / `install.ps1` parameter) | Default | Meaning |
|---|---|---|
| `SENATE_VERSION` (`--version` / `-Version`) | latest | Tag to install |
| `SENATE_INSTALL_DIR` (`--dir` / `-InstallDir`) | `~/.local/bin`, `%LOCALAPPDATA%\Programs\senate\bin` | Destination |
| `SENATE_BASE_URL` (`-BaseUrl`) | `https://senate.elata.ai` | Website origin used for `/releases/*` |
| `SENATE_DOWNLOAD_BASE_URL` (`-DownloadBaseUrl`) | `$SENATE_BASE_URL/releases/download/<tag>` | Directory with archives + `SHA256SUMS.txt` (e.g. an internal mirror) |
| `SENATE_GITHUB_FALLBACK` (`--no-fallback` / `-NoFallback`) | `1` | Retry from GitHub Releases if the website is unreachable; `0` never contacts GitHub |
| `--github` / `-GitHub` | off | Download straight from GitHub Releases |
| `--dry-run` / `-DryRun` | off | Print version, target, URLs and exit |

The archive and its checksum file always come from the same source; a fallback refetches both. These scripts are also the source for the copies in the [senate repo](https://github.com/oops-rs/senate); keep them in sync.

> [!NOTE]
> The checksum file comes from the same origin as the archive. Verification catches corrupted or truncated downloads and mismatched assets. It does not protect against a compromised origin.

## Release proxy (Pages Functions)

| Route | Response |
|---|---|
| `GET /releases/latest` | `v0.15.0\n` (text/plain); `?format=json` → `{"tag":"v0.15.0"}`. Cached `max-age=60, s-maxage=300`. |
| `GET /releases/download/:tag/:asset` | The asset streamed from `github.com/oops-rs/senate/releases/download/:tag/:asset`, cached at the edge for a day. |

The proxy is not an open proxy:

- It talks to exactly one repository (`oops-rs/senate`).
- `:tag` must look like `vX.Y.Z` (optionally `-prerelease`).
- `:asset` must be `SHA256SUMS.txt`, or `senate-<same tag>-<target>.tar.gz` for `aarch64-apple-darwin`, `x86_64-apple-darwin`, `x86_64-unknown-linux-gnu` or `aarch64-unknown-linux-gnu`, or `senate-<same tag>-x86_64-pc-windows-msvc.zip`.
- Anything else gets `404`. Methods other than `GET`/`HEAD` get `405`. Upstream failures get `502` with a plain-text reason. Upstream `404` is passed on as `404`.

`/releases/latest` asks the GitHub REST API first and falls back to the `github.com/<repo>/releases/latest` redirect, which has no API rate limit. To raise the API limit, set an optional **`GITHUB_TOKEN`** (a fine-grained token with public read-only access is enough) as an encrypted environment variable on the Pages project. Downloads don't use the token.

## Deployment (Cloudflare Pages)

Static output plus the `functions/` directory, with **no SSR adapter**. An Astro adapter would emit `dist/_worker.js`, and Pages then ignores `functions/`.

| Field | Value |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (Pages picks up `functions/` from here) |
| Environment variables | `NODE_VERSION=20`; optional `GITHUB_TOKEN` (encrypted) |
| Custom domain | `senate.elata.ai` |

Every push to `main` builds and publishes. `public/_headers` sets the security headers (HSTS, `nosniff`, `X-Frame-Options: DENY`, referrer and permissions policies) and cache rules; `install.sh` / `install.ps1` are served as `text/plain` with a 5-minute cache. `public/_routes.json` limits Function invocations to `/releases/*`, so static pages never run a Function.

Manual deploy: `npx wrangler pages deploy dist --project-name senate-website`.

## Design tokens

Defined in `src/styles/global.css` under `@theme`. Obsidian ink with civic accents:

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#0A0B10` | page background |
| `--color-surface` / `-raised` | `#10131A` / `#161A24` | panels, cards |
| `--color-border` | `#232836` | hairlines |
| `--color-text` / `-muted` | `#ECE9E2` / `#8F95A5` | text |
| `--color-primary` | `#D9A95B` | brass: the office, CTAs, emblem |
| `--color-success` | `#5ED3A6` | emerald: approved, authorized |
| `--color-accent` | `#8EA2FF` | indigo: transport, agents |

## License

MIT. Part of the [oops-rs](https://github.com/oops-rs) family.
