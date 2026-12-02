# senate-website

The official website for [**Senate**](https://github.com/oops-rs/senate), a deliberation system for people and their coding agents (Claude Code, Codex, Antigravity and any ACP agent).

Served at **https://senate.elata.ai**: English at `/`, Simplified Chinese at `/zh/`, and the documentation hub at `/docs/`. It also hosts the install scripts and a GitHub Releases proxy, so installing Senate never requires direct access to GitHub.

## Stack

- **[Astro 5](https://astro.build)**: static site generation; every interactive piece is a small vanilla-TS `<script>` (no UI framework ships to the browser)
- **Astro content collections**: the `/docs` hub, Markdown under `src/content/docs/`
- **[Tailwind CSS v4](https://tailwindcss.com)**: via `@tailwindcss/vite`
- **[Shiki](https://shiki.style)**: build-time highlighting (components and Markdown)
- **[Cloudflare Workers](https://workers.cloudflare.com)** (Static Assets via `wrangler.jsonc` + `edge/worker.ts`, and compatible Pages Functions in `functions/`): static hosting plus the `/releases/*` release proxy

Fonts are self-hosted (Inter and JetBrains Mono via `@fontsource/*`). Nothing is loaded from a font CDN.

## Quick start

```bash
npm install
npm run dev            # http://localhost:4321 (static pages only)
npm run build          # → dist/
npm run preview        # build + `wrangler dev` (static assets + Worker `/releases/*`)
npm run deploy         # build + `wrangler deploy`
npm run check          # astro check (site) + tsc -p functions (edge code)
npm run check:scripts  # sh -n + dry run of public/install.sh
```

Requires **Node 20+**.

## Project layout

```
src/
├── pages/
│   ├── index.astro            # English  → /      (lang="en")
│   ├── zh/index.astro         # Chinese  → /zh/   (lang="zh-CN")
│   └── docs/[...slug].astro   # the docs hub → /docs/, /docs/<page>/ (English)
├── content/docs/*.md          # docs pages (frontmatter: title, description, section, order, nav?, badge?)
├── content.config.ts          # the `docs` collection schema
├── layouts/
│   ├── Base.astro             # <html lang>, meta, favicons, hreflang, OG, JSON-LD, motion script
│   ├── Landing.astro          # the landing page, assembled from sections for one locale
│   └── Docs.astro             # docs shell: sidebar + search, prose, on-this-page TOC, prev/next, copy buttons
├── i18n/                      # Dict type + en/zh copy for the landing page
├── components/astro/
│   ├── Hero.astro + HeroTopology.astro      # animated "live deliberation" chamber (SVG + TS)
│   ├── ConceptsSection + ConceptExplorer    # "Senate in 60 seconds": tabs + architecture diagram
│   ├── TerminalSection + TerminalDemo       # animated CLI playback (scripts in lib/terminal-demos.ts)
│   ├── InstallTabs.astro                    # install switcher + copy
│   ├── Stats, Quickstart, ValueGrid, ShowcaseSection, Governance, Modes, Platforms, DocsCta, FinalCTA
│   └── Nav, Footer, AppIcon, CodeBlock
├── lib/
│   ├── snippets.ts            # install commands, URLs, code samples (comments localized), VERSION
│   ├── terminal-demos.ts      # terminal playback scripts
│   ├── docs-nav.ts            # docs sections, ordering, hrefs
│   └── highlight.ts           # Shiki wrapper
├── scripts/motion.ts          # scroll reveals, card spotlights, magnetic buttons, parallax, counters, copy
└── styles/global.css          # Tailwind import, @theme tokens, base styles, motion primitives

scripts/make-icons.sh          # regenerate public/ icons from Senate.app's AppIcon.icon
functions/                     # Cloudflare Pages Functions (release proxy, kept in sync)
edge/                          # Worker entry + shared proxy logic

public/
├── install.sh, install.ps1    # installers
├── _headers, _redirects, _routes.json
├── favicon.ico, favicon-{16,32}x{16,32}.png, apple-touch-icon.png, site.webmanifest
├── senate-icon{,-dark}-{64,192,512}.png   # Senate.app's icon, light and dark appearances
└── og.png
```

## Docs

`/docs` is built from `src/content/docs/*.md`. Each page's frontmatter sets `title`, `description`, `section` (one of the groups in `src/lib/docs-nav.ts`) and `order` within it; `nav` shortens the sidebar label and `badge` adds a tag. The sidebar, prev/next order and the client-side search index (titles, descriptions and h2/h3 headings) are all derived from the collection, so adding a page is adding a Markdown file. The docs are English-only; the landing page is localized.

Docs content is written from the Senate repository's README, `docs/*.md` and the CLI's own `--help`. When Senate changes a command, update the matching page.

## Motion

All animation is CSS plus small vanilla scripts and honours `prefers-reduced-motion` (final states are shown instead):

- **Hero topology** (`HeroTopology.astro`): the icon's chamber as an SVG. A request travels person → Speaker → chair → Claude/Codex/agy/ACP seats and back into a confirmed decision, with a live seq log. Paused off-screen and in hidden tabs.
- **Concept explorer**: eight concepts; selecting (or hovering the diagram) lights the matching parts, shows the explanation and a real snippet; auto-cycles until touched.
- **Terminal demo**: typed commands, streamed output, an in-place redrawn `attach` picker; replay and copy.
- **Page-wide**: `[data-reveal]` scroll reveals, `.spotlight` pointer-follow card borders, `[data-magnetic]` buttons, `[data-parallax]`, `[data-count]` counters.

## Icons

The brand mark is Senate.app's own icon, composed from the Icon Composer layers in the Senate repo (`apps/macos/Senate/AppIcon.icon`). Regenerate with `scripts/make-icons.sh ../senate` (needs ImageMagick 7). `AppIcon.astro` renders it (light = the shipped appearance, `variant="dark"` for the dark one).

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
- `:asset` must be `SHA256SUMS.txt`, `Senate-<version>.dmg`, `senate-<same tag>-<target>.tar.gz` for `aarch64-apple-darwin`, `x86_64-unknown-linux-gnu` or `aarch64-unknown-linux-gnu`, or `senate-<same tag>-x86_64-pc-windows-msvc.zip`.
- Anything else gets `404`. Methods other than `GET`/`HEAD` get `405`. Upstream failures get `502` with a plain-text reason. Upstream `404` is passed on as `404`.

`/releases/latest` asks the GitHub REST API first and falls back to the `github.com/<repo>/releases/latest` redirect, which has no API rate limit. To raise the API limit, set an optional **`GITHUB_TOKEN`** (a fine-grained token with public read-only access is enough) as an encrypted environment variable on the Pages project. Downloads don't use the token.

## Deployment (Cloudflare Workers)

Configured via `wrangler.jsonc` (matching `numi-website`): Astro builds pure static assets into `dist/`, and `edge/worker.ts` runs only for `/releases/*` and `/zh-cn`/`/cn` redirects (`run_worker_first`), while all static pages and scripts are served directly from Cloudflare's edge asset cache (`env.ASSETS`).

| Field | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (or `npm run deploy`) |
| Worker entry | `edge/worker.ts` (`wrangler.jsonc`) |
| Static assets | `dist` (`ASSETS` binding) |
| Environment variables | `NODE_VERSION=20`; optional `GITHUB_TOKEN` (secret) |
| Custom domain | `senate.elata.ai` |

`functions/releases/*` is also kept in sync if ever deployed on Cloudflare Pages (`npx wrangler pages deploy dist --project-name senate-website`).

## Design tokens

Defined in `src/styles/global.css` under `@theme`, taken from Senate.app's icon: its navy chamber, slate seats, and the Speaker's amber (dark appearance) and ember (light appearance) dot.

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#060913` | page background |
| `--color-surface` / `-raised` | `#0B1122` / `#111A31` | panels, cards |
| `--color-border` / `-strong` | `#1B2440` / `#2A3658` | hairlines |
| `--color-text` / `-muted` | `#EEF0F6` / `#9AA5C0` | text |
| `--color-primary` | `#FFC158` | the Speaker's amber: CTAs, the office |
| `--color-ember` | `#EB6D3B` | the light icon's dot: gradients, live badges |
| `--color-accent` | `#8FA9EC` | chamber blue: links, transport |
| `--color-success` | `#5ED3A6` | approved, authorized |
| `--color-rt-*` | claude / codex / agy / acp | runtime hues in the diagrams |

## License

MIT. Part of the [oops-rs](https://github.com/oops-rs) family.
