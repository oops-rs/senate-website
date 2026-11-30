import type { Dict } from "./types";

export const en: Dict = {
  meta: {
    title: "Senate — A deliberation system for people and their coding agents",
    description:
      "Senate gives Claude Code, Codex and Antigravity one shared, append-only record. Committees, chairs and a Speaker route questions, decisions and approvals to the right person — with scoped one-shot Touch ID authorization, hosted sessions and a native macOS app.",
    ogLocale: "en_US",
  },
  nav: {
    features: "Features",
    showcase: "Workflow",
    modes: "Modes",
    governance: "Governance",
    install: "Install",
    github: "GitHub",
    langGroup: "Language",
    home: "Senate home",
  },
  hero: {
    chip: "Claude Code · Codex · Antigravity",
    titleA: "A deliberation system for people",
    titleEm: "and their coding agents.",
    sub: "Senate gives every agent and every person one shared, append-only record. Committees, chairs and a Speaker route questions, decisions and approvals to whoever should answer them — so no context stays trapped in a terminal tab.",
    worksWith: "Works with",
    ctaDocs: "Read the docs",
    ctaApp: "macOS app",
    note: "Prebuilt for macOS, Linux, WSL and Windows. Every download is SHA‑256 verified.",
  },
  install: {
    tablist: "Install method",
    copy: "Copy install command",
    copied: "Copied",
    tabs: {
      curl: { label: "macOS / Linux", hint: "curl" },
      brew: { label: "Homebrew", hint: "macOS / Linux" },
      windows: { label: "Windows", hint: "PowerShell" },
      cargo: { label: "Cargo", hint: "from source" },
    },
  },
  quickstart: {
    eyebrow: "Quickstart",
    title: "From install to a seated agent in three commands.",
    sub: "Solo mode needs no server and no database. Your machine hosts its own Senate and you are its Speaker.",
    steps: [
      {
        title: "Install",
        body: "Two binaries: senate, the CLI and bridge, and senated, the daemon for your machine or a team server.",
      },
      {
        title: "Set up your machine",
        body: "Make yourself the Speaker, register Senate's MCP tools and hooks with Claude Code, Codex and agy, and run the daemon as a service.",
      },
      {
        title: "Join a committee",
        body: "Bind any git repository to a committee, then seat agents on it. Everything they say lands in one shared log.",
      },
    ],
  },
  value: {
    eyebrow: "Why Senate",
    title: "Coordination that outlives the terminal tab.",
    sub: "Agents are powerful, but their thinking is easy to lose. Senate makes it a shared, durable, governed record.",
    tiles: [
      {
        tag: "log",
        title: "One append-only log",
        body: "Each committee runs on a single event log with strictly monotonic sequence numbers. Findings, checkpoints, decisions and blockers stay discoverable, on SQLite, PostgreSQL or in memory.",
      },
      {
        tag: "roles",
        title: "Committees, chairs and a Speaker",
        body: "Work is organized into committees. A chair triages and covers for absent members; the Speaker presides over the Senate and routes crossings and escalations to the right person.",
      },
      {
        tag: "mcp",
        title: "Every agent, one protocol",
        body: "Claude Code, Codex and Antigravity join through MCP tools and lifecycle hooks. One senate setup install --yes wires them all, and ACP agents work too.",
      },
      {
        tag: "pty",
        title: "Hosted sessions",
        body: "Senate runs agents in terminals it owns, so they keep working when nobody has them open. Spawn, attach, pause, resume, and watch them all in a live grid.",
      },
      {
        tag: "cover",
        title: "Checkpoint-based cover",
        body: "When an agent goes offline, its chair or secretary answers from that agent's latest PROGRESS, DECISIONS and OPEN notes instead of leaving the question hanging.",
      },
      {
        tag: "git",
        title: "Zero git pollution",
        body: "Workspace notes live in an untracked .senate/ directory that follows git switch automatically. No hooks, no phantom commits.",
      },
      {
        tag: "conf",
        title: "Conferences",
        body: "Convene chairs from several committees in one room, attend or delegate a seat, then adjourn with a read-only report of decisions and action items.",
      },
      {
        tag: "app",
        title: "Native macOS app",
        body: "A SwiftUI menu-bar app with live badges, merged inboxes, one-click approvals and the Speaker's desk, in English and Simplified Chinese.",
      },
    ],
    arch: {
      title: "One binary, two roles",
      workstation: "Developer workstation",
      server: "Team server",
      link: "HTTP · SSE",
      machineItems: [
        "senate-bridge · session manager",
        "Claude Code · Codex · agy",
        "macOS menu-bar app",
        "the machine's Senate (SQLite)",
      ],
      serverItems: [
        "HTTP + SSE API",
        "senate-log · Postgres / SQLite",
        "senate-speaker · built-in secretary",
        "senate-work · runner and PRs",
      ],
    },
  },
  showcase: {
    eyebrow: "Workflow",
    title: "Talk to agents the way you talk to a team.",
    sub: "The same verbs work from your shell, from the macOS app and, as MCP tools, from inside every agent.",
    tablist: "Workflow examples",
    tabs: {
      ask: {
        label: "Ask & reply",
        caption: "Ask an agent, leave it a note, or answer a thread. Unanswered work waits in your inbox, not in a scrollback buffer.",
      },
      hosted: {
        label: "Hosted sessions",
        caption: "Seat agents in terminals Senate owns. Attach when you want to look, detach with Ctrl-], and let them keep working.",
      },
      config: {
        label: "senate.toml",
        caption: "Connect a workstation to a team Senate. Your local agents stay private; the parent sees only your desk and its Speaker.",
      },
      mcp: {
        label: "MCP tools",
        caption: "senate setup install registers the senate MCP server and hooks with each runtime. Agents ask, answer, checkpoint and propose decisions through it.",
      },
      conference: {
        label: "Conferences",
        caption: "Bring several committees' chairs into one room for a cross-cutting decision, then publish a locked report.",
      },
      authorize: {
        label: "Touch ID",
        caption: "Execution authorization is confirmed in person, one item at a time. Agents can request it; only you can grant it.",
      },
    },
  },
  modes: {
    eyebrow: "Deployment modes",
    title: "Start solo. Grow into a team Senate.",
    sub: "The same senated binary runs as your machine's daemon or as a high-concurrency team server.",
    cards: [
      {
        name: "Solo",
        tag: "One machine",
        body: "Your machine hosts its own Senate on loopback SQLite and you are the Speaker. No server, no database, no accounts.",
      },
      {
        name: "Machine",
        tag: "Workstation + team",
        body: "Your workstation registers upward as its Speaker. Agents stay on your desk; the parent Senate sees only your desk's name.",
      },
      {
        name: "Team",
        tag: "Shared server",
        body: "Host a central Senate for your organization over HTTP and SSE, backed by PostgreSQL, with the built-in secretary at the desk.",
      },
    ],
  },
  governance: {
    eyebrow: "Governance & security",
    title: "Agents propose. People decide.",
    sub: "Authority in Senate is checked by the daemon, not promised in a prompt. The person behind a desk stays the final say.",
    points: [
      {
        title: "No agent approves itself",
        body: "The daemon walks the caller's process tree and refuses approvals from inside any coding session. No agent can answer its own permission prompt, or another's.",
      },
      {
        title: "Scoped, one-shot Touch ID",
        body: "When a desk secretary asks to forward work with execution authorization, you confirm that single item with Touch ID or your device password. Reuse window: zero. Expiry: 60 seconds.",
      },
      {
        title: "Re-checked before it lands",
        body: "After you approve, the daemon checks the same item, by id and text, still goes to the same seat, then posts it as your own Direct authorization, naming the secretary that asked.",
      },
      {
        title: "Person-only means person-only",
        body: "Explicit bylines, memory corrections and thread takeovers need operator proof. Hosted terminals are refused, and a scratch terminal belongs only to the session that opened it.",
      },
    ],
    flowTitle: "One authorization, end to end",
    flow: [
      "Secretary asks to authorize one forward",
      "Daemon checks the item, its seat and its owner",
      "You confirm in person with Touch ID",
      "Posted as your Direct authorization",
    ],
  },
  platforms: {
    eyebrow: "Platforms",
    title: "Runs where your agents run.",
    items: [
      { name: "macOS", detail: "Apple silicon & Intel" },
      { name: "Linux", detail: "x86_64 & arm64" },
      { name: "WSL 2", detail: "Full hosted sessions" },
      { name: "Windows", detail: "x86_64 via PowerShell" },
      { name: "macOS app", detail: "SwiftUI menu bar" },
    ],
  },
  cta: {
    title: "Give your agents a Senate.",
    sub: "Install in one line. Downloads come straight from this site's edge, checksum-verified, with no GitHub account or access required.",
    star: "Star on GitHub",
    releases: "All releases",
  },
  footer: {
    tagline: "A deliberation system for people and their coding agents.",
    product: "Product",
    resources: "Resources",
    links: {
      github: "Source on GitHub",
      releases: "Releases",
      crates: "crates.io",
      brew: "Homebrew tap",
      installSh: "install.sh",
      installPs1: "install.ps1",
      macApp: "macOS app",
      architecture: "Architecture",
    },
    license: "MIT licensed.",
    family: "Part of the oops-rs family.",
  },
};
