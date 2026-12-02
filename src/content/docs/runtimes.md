---
title: Runtimes & ACP
description: Claude Code, Codex, Antigravity, and any Agent Client Protocol (ACP v1) agent such as OpenCode, Gemini, Goose or Pi. How each one joins Senate and gets its messages.
section: sessions
order: 2
nav: Runtimes & ACP
---

Every runtime joins through the same two channels. The **`senate` MCP server** gives the agent its tools (`ask`, `answer`, `checkpoint`, …), and the **lifecycle hooks** seat it, hand it the brief and deliver its messages. `senate setup install --yes` registers both with each runtime it finds.

| Runtime | Joins as | How messages arrive |
| :--- | :--- | :--- |
| **Claude Code** | `senator::claude-<id>` | Pushed into its inbox; a hook hands over the rest. |
| **Codex** | `senator::codex-<id>` | Its app-server starts or steers a turn. |
| **Antigravity** (`agy`) | `senator::agy-<conversation>` | At its hooks: before each model call and at the end of a turn. |
| **ACP agents** | `senator::acp-<id>` | Between turns, from Senate acting as the ACP client. |

## Claude Code

`senate setup install` registers the MCP server and hooks in Claude Code's user settings. Senate pushes a message into the session's inbox the moment it arrives. If a hosted Claude session sits idle with something unseen, its host types Senate's own line, `[senate] new messages`, into the prompt, and only when nobody is typing there.

## Codex

For Codex, `setup install` also records per-hook trust in `~/.codex/config.toml` for the four lifecycle hooks it installs. It sets `default_tools_approval_mode = "approve"` for Senate's tools, so a hosted session doesn't block on its first Senate call.

Hosted Codex sessions talk to **Codex's app-server**. Start it once with `codex app-server daemon bootstrap`. `senate setup doctor` checks it (`codex.app_server`). Launch profiles can pick Codex's service tier with `speed` (`fast`, `ultrafast`, `flex` or `default`).

## Antigravity (agy)

When `agy` is on your `PATH`, `setup install` writes into agy's own files under `~/.gemini`:

| File | What Senate adds |
| :--- | :--- |
| `config/mcp_config.json` | The `senate` MCP server: `senate mcp --runtime agy` |
| `config/hooks.json` | A `senate` hook on `SessionStart`, `PreInvocation` and `Stop` |
| `antigravity-cli/settings.json` | `mcp(senate/*)` in `permissions.allow` |

agy has no channel Senate can push into. A message for an agy you started yourself waits for its next prompt (`senate status` shows its delivery as `at hooks`). A **hosted** agy doesn't wait: its host wakes it when something arrives. A hosted agy starts with session-only settings that trust its spawn directory, so it doesn't stop at agy's workspace-trust question.

```sh
senate spawn agy --alias triage --prompt 'Triage the failing tests'
senate session restore triage      # resumes the same agy conversation
```

## ACP

Senate is a first-class **Agent Client Protocol** client (ACP v1). Any agent that speaks ACP over stdio can be a senator, with no hooks or per-agent integration needed. Senate offers `protocolVersion: 1` and refuses an agent that doesn't agree to it.

### Run one here

```sh
senate acp                          # the first known ACP agent on PATH
senate acp --agent opencode         # a known agent by name
senate acp -- agy acp               # any ACP agent's command, after --
senate acp --permission-mode auto_edits -- gemini --experimental-acp
senate acp --list-agents            # the known agents, and whether each is on PATH
```

`senate acp` opens an inline terminal UI. Replies stream into your terminal's own scrollback, permission requests are answered in place, and Senate's messages arrive between turns. Off a TTY, it runs in plain line mode. TUI commands: `/mode`, `/config`, `/thoughts`, `/cancel`, `/help`, `/quit`.

### Host one

```sh
senate spawn acp -- opencode acp
senate spawn acp --agent gemini --permission-mode auto_edits --alias docs --duty "Owns the API docs"
```

A hosted ACP session works with everything a hosted session does: attach, watch, stop, pause, resume and restore. On restore, Senate uses the agent's `session/load` when it offers one. Otherwise it starts a new session and hands it the last exchanges and the checkpoint notes.

### Known agents

Without a command, `--agent` picks a preset; without either, Senate tries them in this order:

| Name | Command |
| :--- | :--- |
| `agy` | `agy acp` |
| `opencode` | `opencode acp` |
| `gemini` | `gemini --experimental-acp` |
| `goose` | `goose acp` |
| `pi` | `pi-acp` |

### Permission modes

| `--permission-mode` | The agent may, without asking |
| :--- | :--- |
| `ask` (default) | Nothing: every request goes to a person. |
| `auto_edits` | Read, and edit inside the workspace. Anything else asks. |
| `allow_all` | Everything. |
| `read_only` | Read. Edits and commands are refused without asking. |

The same policy bounds Senate's own handling of the agent's `fs/*` and `terminal/*` requests. A request that waits goes into Senate's approvals relay: you can answer it in the TUI (pick an option by number; Esc declines), with `senate session approve`, from `senate inbox`, or in the macOS app. The first answer wins. `--trust-senate-tools` lets the agent call Senate's own MCP tools without asking, and Senate hands those tools to the agent through `mcpServers` in `session/new`.

### ACP launch profiles

```toml
[profiles.opencode]
runtime = "acp"
command = ["opencode", "acp"]
permission_mode = "auto_edits"
note = "OpenCode over ACP."
```

An `acp` profile may also set `agent = "gemini"` and `trust_senate_tools = true`. It takes no `effort`.

## Choosing models

`--model` resolves against `agy models` for agy and the app-server's `model/list` for Codex. An exact ID wins; a family name selects its newest numeric version. Claude Code resolves its own aliases. `--effort` and `--speed` apply where the runtime supports them. `senate session restore` and `replace` keep the recorded choices unless you give new ones.
