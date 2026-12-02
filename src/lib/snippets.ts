import type { Locale } from "../i18n";

export const SITE_URL = "https://senate.elata.ai";
export const GITHUB_URL = "https://github.com/oops-rs/senate";
export const RELEASES_URL = `${GITHUB_URL}/releases`;
export const CRATES_URL = "https://crates.io/crates/senated";
export const BREW_TAP_URL = "https://github.com/oops-rs/homebrew-tap";
export const MAC_APP_URL = `${GITHUB_URL}/tree/main/apps/macos`;
export const ARCHITECTURE_URL = `${GITHUB_URL}/blob/main/docs/architecture.md`;
export const VERSION = "v0.17";

export const INSTALL_COMMANDS = {
  curl: `curl -fsSL ${SITE_URL}/install.sh | sh`,
  brew: "brew install oops-rs/tap/senate",
  windows: `irm ${SITE_URL}/install.ps1 | iex`,
  cargo: "cargo install senate senated",
} as const;

export type InstallId = keyof typeof INSTALL_COMMANDS;
export const INSTALL_ORDER: readonly InstallId[] = ["curl", "brew", "windows", "cargo"];

/** Picks the comment text for a locale. */
const c = (locale: Locale, en: string, zh: string) => (locale === "zh" ? zh : en);

export function quickstartSnippets(l: Locale): string[] {
  return [
    `# ${c(l, "senate + senated → ~/.local/bin", "senate 与 senated → ~/.local/bin")}
curl -fsSL ${SITE_URL}/install.sh | sh`,
    `senate setup init --local --person alice
# ${c(l, "MCP + hooks for Claude Code, Codex, agy", "为 Claude Code、Codex、agy 注册 MCP 与钩子")}
senate setup install --yes
senate setup service install --yes`,
    `cd ~/src/refund-service
# ${c(l, "committee named from repo + branch", "按仓库和分支命名委员会")}
senate join
senate spawn codex --alias review --attach`,
  ];
}

export function showcaseSnippets(l: Locale) {
  return {
    ask: {
      lang: "sh",
      title: c(l, "terminal", "终端"),
      code: `# ${c(l, "Ask whichever agent is active here, and wait for the answer", "向当前委员会里在线的智能体提问，并等待回复")}
senate ask '*' "Which header carries the idempotency key?" --wait

# ${c(l, "Ask one agent directly, or leave it a note", "直接问某个智能体，或给它留言")}
senate ask claude "Where is the retry limit set?"
senate tell codex "The retry limit stays at 3 for now."

# ${c(l, "Reply in a thread, read it in full, see what waits on you", "在线程中回复、查看完整线程、查看待你处理的事项")}
senate reply 12 "No: I meant the webhook retry backoff."
senate thread 12
senate inbox --follow`,
    },
    hosted: {
      lang: "sh",
      title: c(l, "terminal", "终端"),
      code: `senate spawn claude --alias reviewer         # ${c(l, "seat a member on this committee", "让一名成员在本委员会就座")}
senate spawn agy --alias triage --prompt 'Triage the failing tests'
senate attach reviewer                        # ${c(l, "Ctrl-] detaches", "按 Ctrl-] 离开")}

senate session watch                          # ${c(l, "live grid of every terminal", "所有终端的实时网格")}
senate session approve reviewer --always      # ${c(l, "answer its permission prompt", "回答它的权限提示")}
senate session pause --all                    # ${c(l, "checkpoint, then stop each one", "先写检查点，再逐个停止")}
senate session resume --all                   # ${c(l, "back where they were", "从原处继续")}`,
    },
    config: {
      lang: "toml",
      title: "~/.senate/senate.toml",
      code: `# ${c(l, "Connect this workstation to a team Senate (file mode 0600)", "把这台工作站接入团队 Senate（文件权限 0600）")}
server_url = "https://senate.example.com"
token      = "dev-alice-token"
person     = "alice"

# ${c(l, "Cap Senate-hosted sessions on this machine", "限制本机托管会话的数量")}
hosted_session_limit = 4

[local]
speaker     = "/acme::senator::alice"
secretaries = ["claude"]   # ${c(l, "works your desk while you are away", "你不在时替你值守办公桌")}`,
    },
    mcp: {
      lang: "json",
      title: "~/.gemini/config/mcp_config.json",
      code: `{
  "mcpServers": {
    "senate": {
      "command": "senate",
      "args": ["mcp", "--runtime", "agy"]
    }
  }
}`,
    },
    conference: {
      lang: "sh",
      title: c(l, "terminal", "终端"),
      code: `# ${c(l, "Convene chairs from two committees", "召集两个委员会的主席")}
senate conference convene "Retire the v1 refund API" \\
  --seat ledger::chair --seat payments::chair --thread ledger:412

senate conference rsvp conf-01JF… --delegate senator::codex
senate conference post conf-01JF… "Proposal: freeze v1 writes on Dec 15"

# ${c(l, "Lock the room and publish its report", "锁定会议室并发布报告")}
senate conference adjourn conf-01JF… "Agreed on a two-step retirement" \\
  --decision "Freeze v1 writes on Dec 15" \\
  --action-item "payments: ship the v2 client by Dec 10"`,
    },
    authorize: {
      lang: "sh",
      title: c(l, "terminal", "终端"),
      code: `# ${c(l, "The person's own form, always confirmed in person", "本人在终端中授权，始终需要本人当面确认")}
senate desk authorize ledger#412
# ${c(l, "→ Touch ID: authorize one forward to ledger::senator::codex", "→ Touch ID：为发往 ledger::senator::codex 的一次转交授权")}
# ${c(l, "→ re-checked by id and text, posted as your Direct authorization", "→ 按 id 和正文再次核验后，以你的直接授权发布")}

# ${c(l, "From an agent's shell, person-only commands are refused", "在智能体的 shell 中，本人专属命令会被拒绝")}
senate session approve --once
# ${c(l, "error: refused inside a coding session's process tree", "error: 在编码会话的进程树内被拒绝")}`,
    },
  } as const;
}

export function modeSnippets(l: Locale): string[] {
  return [
    `senate setup init --local --person alice
senate setup install --yes
senated --machine`,
    `# ${c(l, "after writing ~/.senate/senate.toml", "写好 ~/.senate/senate.toml 之后")}
senate setup install --yes
senate setup service install --yes
senate status`,
    `cp config/senated.example.toml senated.toml
senated --config senated.toml
curl -H "Authorization: Bearer $TOKEN" \\
  http://127.0.0.1:7878/v1/me`,
  ];
}

/** One runnable snippet per concept in the explorer, and where its docs live. */
export function conceptSnippets(l: Locale): Record<
  "senate" | "committee" | "senator" | "chair" | "speaker" | "brief" | "security" | "install",
  { code: string; lang: string; href: string }
> {
  return {
    senate: {
      lang: "sh",
      href: "/docs/concepts/#senate",
      code: `# ${c(l, "Your machine hosts its own Senate; you are its Speaker", "本机托管自己的 Senate，你就是议长")}
senate setup init --local --person alice
senate status            # ${c(l, "the active Senate, committees and sessions", "当前 Senate、委员会和会话")}

# ${c(l, "~/.senate/senate.toml: register under a team Senate", "~/.senate/senate.toml：注册到团队 Senate 之下")}
# [local]
# speaker = "/acme::senator::alice"`,
    },
    committee: {
      lang: "sh",
      href: "/docs/concepts/#committee",
      code: `cd ~/src/refund-service
senate join refund-v2      # ${c(l, "bind this worktree (writes .senate/committee)", "绑定此工作树（写入 .senate/committee）")}
senate committees          # ${c(l, "chairs, members, pending threads", "主席、成员、待处理线程")}
senate thread 412          # ${c(l, "one thread, in full", "查看完整线程")}
senate committees archive api-test`,
    },
    senator: {
      lang: "sh",
      href: "/docs/concepts/#senator",
      code: `senate spawn claude --alias reviewer --duty "Reviews refund PRs"
senate spawn acp --agent opencode --alias docs
senate senator list
senate ask reviewer "Where is the retry limit set?"`,
    },
    chair: {
      lang: "sh",
      href: "/docs/roles/#chair",
      code: `senate spawn codex --chair --alias lead --attach   # ${c(l, "appoint the chair", "任命主席")}
senate senator chair main --committee refund-v2    # ${c(l, "or promote a sitting senator", "或让已就座议员担任")}
senate attach refund-v2::chair
senate terminal screen --of reviewer               # ${c(l, "a chair may read its members' screens", "主席可查看成员的屏幕")}`,
    },
    speaker: {
      lang: "sh",
      href: "/docs/roles/#speaker",
      code: `senate desk                     # ${c(l, "what waits for the Speaker", "等待议长处理的事项")}
senate desk forward refund#412
senate secretary ask 'Open a committee for the refund bug in ~/dev/shop, chair main'
senate inbox --follow`,
    },
    brief: {
      lang: "sh",
      href: "/docs/memory/",
      code: `# ${c(l, "Agents keep three notes current (untracked, per branch)", "智能体维护三份笔记（不纳入 git，按分支保存）")}
.senate/PROGRESS.md  .senate/DECISIONS.md  .senate/OPEN.md

# ${c(l, "MCP: checkpoint, then propose; a person confirms", "MCP：先写检查点，再提议；由人确认")}
checkpoint { progress, decisions, open }
propose_decision "Cap refund retries at 3"
# ${c(l, "every agent reads senate://refund-v2/brief", "每个智能体读取 senate://refund-v2/brief")}`,
    },
    security: {
      lang: "sh",
      href: "/docs/security/",
      code: `senate desk authorize refund#412       # ${c(l, "Touch ID, this one item, 60 s", "Touch ID，仅此一项，60 秒")}

# ${c(l, "From inside an agent's process tree:", "在智能体的进程树内：")}
senate session approve --once
# error: refused inside a coding session's process tree`,
    },
    install: {
      lang: "sh",
      href: "/docs/install/",
      code: `curl -fsSL ${SITE_URL}/install.sh | sh     # ${c(l, "or: brew install oops-rs/tap/senate", "或：brew install oops-rs/tap/senate")}
senate setup install --yes                  # ${c(l, "MCP + hooks for every runtime", "为每个运行时注册 MCP 与钩子")}
senate setup service install --yes
senate setup doctor`,
    },
  };
}
