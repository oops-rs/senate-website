import type { TerminalId } from "../i18n";

/**
 * Terminal playback scripts. `cmd` lines are typed; the rest print.
 * `frame` replaces the previous frame (for full-screen pickers).
 * Commands are real; output is abridged for the demo.
 */
export type DemoLine =
  | { t: "cmd"; text: string; pause?: number }
  | { t: "out" | "dim" | "ok" | "warn" | "hl"; text: string; pause?: number }
  | { t: "frame"; lines: { t: "out" | "dim" | "ok" | "hl" | "sel"; text: string }[]; pause?: number };

export const TERMINAL_ORDER: readonly TerminalId[] = ["spawn", "attach", "inbox", "acp", "update"];

export const TERMINAL_DEMOS: Record<TerminalId, { title: string; lines: DemoLine[] }> = {
  spawn: {
    title: "~/src/refund · refund-v2",
    lines: [
      { t: "cmd", text: 'senate spawn claude --alias reviewer --duty "Reviews refund PRs"' },
      { t: "ok", text: "✓ reviewer (claude) seated on refund-v2 · duty: Reviews refund PRs" },
      { t: "cmd", text: 'senate spawn codex --alias tests --duty "Keeps the test suite green"' },
      { t: "ok", text: "✓ tests (codex) seated on refund-v2 · duty: Keeps the test suite green" },
      { t: "cmd", text: 'senate spawn acp --agent opencode --alias docs --duty "Owns the API docs"' },
      { t: "ok", text: "✓ docs (acp · opencode, ACP v1) seated on refund-v2 · duty: Owns the API docs" },
      { t: "cmd", text: "senate session list" },
      { t: "dim", text: "SESSION              RUNTIME  ACTIVITY  WAITING" },
      { t: "out", text: "refund-v2::reviewer  claude   active    —" },
      { t: "out", text: "refund-v2::tests     codex    active    1 · 4s" },
      { t: "out", text: "refund-v2::docs      acp      idle      —" },
    ],
  },
  attach: {
    title: "~/src/refund · refund-v2",
    lines: [
      { t: "cmd", text: "senate attach" },
      {
        t: "frame",
        pause: 900,
        lines: [
          { t: "hl", text: "attach › ▌" },
          { t: "sel", text: "▸ refund-v2::reviewer   claude · active · ~/src/refund" },
          { t: "out", text: "  refund-v2::tests      codex · active · ~/src/refund" },
          { t: "out", text: "  refund-v2::docs       acp · idle · ~/src/refund" },
          { t: "out", text: "  web::lead              codex · active · ~/src/web" },
          { t: "dim", text: "  office::secretary      claude · stopped" },
          { t: "dim", text: "↑↓ move · Enter attach · Esc clear · Ctrl-] cancel" },
        ],
      },
      {
        t: "frame",
        pause: 500,
        lines: [
          { t: "hl", text: "attach › we▌" },
          { t: "sel", text: "▸ web::lead              codex · active · ~/src/web" },
          { t: "dim", text: "↑↓ move · Enter attach · Esc clear · Ctrl-] cancel" },
        ],
      },
      {
        t: "frame",
        pause: 900,
        lines: [
          { t: "hl", text: "attach › web lead▌" },
          { t: "sel", text: "▸ web::lead              codex · active · ~/src/web" },
          { t: "dim", text: "↑↓ move · Enter attach · Esc clear · Ctrl-] cancel" },
        ],
      },
      { t: "ok", text: "attached to web::lead (codex) · Ctrl-] detaches" },
    ],
  },
  inbox: {
    title: "~ · inbox",
    lines: [
      { t: "cmd", text: "senate inbox --follow" },
      { t: "dim", text: "following everything addressed to you · local times (UTC+08:00)" },
      { t: "hl", text: "19:42  refund-v2#412  tests → you  · question", pause: 900 },
      { t: "out", text: "       Keep the retry limit at 3, or make it configurable?" },
      { t: "hl", text: "19:44  refund-v2#415  reviewer → speaker  · propose_decision", pause: 1100 },
      { t: "out", text: "       Cap refund retries at 3; revisit after the v2 client ships." },
      { t: "hl", text: "19:45  web#88  lead → you  · request", pause: 1000 },
      { t: "out", text: "       Permission: run `pnpm test --filter api`? (senate session approve lead)" },
      { t: "ok", text: "19:46  refund-v2#418  decision confirmed by alice ✓", pause: 1000 },
    ],
  },
  acp: {
    title: "~/src/refund · refund-v2",
    lines: [
      { t: "cmd", text: "senate acp --list-agents" },
      { t: "out", text: "agy       agy acp                    on PATH" },
      { t: "out", text: "opencode  opencode acp               on PATH" },
      { t: "dim", text: "gemini    gemini --experimental-acp  not found" },
      { t: "dim", text: "goose     goose acp                  not found" },
      { t: "out", text: "pi        pi-acp                     on PATH" },
      { t: "cmd", text: "senate acp --agent opencode --permission-mode auto_edits" },
      { t: "ok", text: "● opencode · ACP v1 · seated on refund-v2" },
      { t: "hl", text: "› Summarize the open refund threads", pause: 700 },
      { t: "out", text: "  Two threads wait: #412 (retry limit, tests) and #415 (decision proposed)." },
      { t: "warn", text: "  permission · edit docs/refunds.md   [1] allow once  [2] always  [Esc] decline" },
      { t: "dim", text: "  also answerable from: senate session approve · the macOS app" },
    ],
  },
  update: {
    title: "~ · v0.18+",
    lines: [
      { t: "cmd", text: "senate update --check" },
      { t: "hl", text: "A newer Senate is available: 0.17.2 → 0.18.0" },
      { t: "cmd", text: "senate update --dry-run" },
      { t: "dim", text: "platform  aarch64-apple-darwin" },
      { t: "dim", text: "download  github.com/oops-rs/senate/releases/download/v0.18.0/…" },
      { t: "dim", text: "install   ~/.local/bin (senate, senated)" },
      { t: "cmd", text: "senate update --yes" },
      { t: "ok", text: "✓ SHA-256 verified · senate and senated 0.18.0 installed" },
      { t: "cmd", text: "senate setup service install --yes" },
      { t: "dim", text: "Installed by Homebrew? senate update points you to: brew upgrade senate" },
    ],
  },
};
