---
title: Troubleshooting
description: Start with senate setup doctor. What each check means, how to fix it, and the usual suspects when a message doesn't arrive or a session sits idle.
section: operations
order: 1
---

When something doesn't arrive or a session sits idle, start here:

```sh
senate setup doctor          # check this machine; each problem with its fix
senate setup doctor --json   # the same for scripts: {checks: [...], summary}
```

Each line is `ok`, `warn` or `fail`, with what was found and the command that fixes it. Doctor exits non-zero when a check fails, and it never changes anything.

## Doctor checks

| Check | Fails or warns when | Fix |
| :--- | :--- | :--- |
| `service.file`, `service.running` | The service file is out of date, or the service isn't running (with the manager's last exit reason). | `senate setup service install --yes` |
| `service.binary` | The service's copy in `~/.senate/bin` is older than the installed `senated`. | `senate setup service install --yes` |
| `service.program.*` | The daemon can't find `claude`, `codex` or `agy` on the service's `PATH`. | `senate setup service install --yes` |
| `install.*` | A runtime isn't registered the way `setup install` would register it now. | `senate setup install --yes` |
| `install.codex.approval`, `install.agy.grant` | A hosted session would block on its first Senate tool call. | `senate setup install --yes` |
| `leftovers.*` | Another bridge or an old Senate still has hooks or an MCP server registered. | Remove the named entry. |
| `daemon`, `daemon.version` | The daemon is down, or runs another version than this `senate`. | `senate setup service install --yes` |
| `codex.app_server` | Codex's app-server doesn't answer: hosted Codex can't start. | `codex app-server daemon bootstrap` |
| `sessions.git.*` | A hosted Codex worktree keeps its `.git` outside Codex's writable roots. | Add it to `[sandbox_workspace_write] writable_roots`. |
| `sessions.*` | Orphaned hosts, or a session waiting on a prompt or a choice. | `senate session prune`, or `senate attach <name>` |
| `uplink.*` | The parent Senate doesn't answer, refused registration, or runs a newer minor release. | Upgrade, or check `server_url` / `token`. |
| `bindings.*` | Saved worktree bindings expired. | `senate setup clean --yes` |
| `wsl.*` | systemd or linger is off, or the service `PATH` includes `/mnt/<drive>`. | As shown. |

A team server has its own: `senated doctor --config senated.toml [--json]`. It probes the Speaker's models (`--no-model` skips live calls), the configuration, the log, the listener and the chat gateway.

## A message isn't getting through

1. `receipt` (MCP) or the WAITING column in `senate session list` shows how far it got: `queued` → `injected` → `seen` → `acted`.
2. A hosted session that sits idle is woken automatically, at most three times, a minute apart. It isn't woken while a permission prompt is on screen or while you're typing there.
3. After three unanswered wakes, or five minutes behind a prompt, Senate tells the sender and the chair **once**, in the thread, with what a person can do.
4. An agy you started yourself only reads messages at its hooks; send it a prompt, or host it with `senate spawn agy`.

## Common fixes

- **After upgrading, nothing changed.** The service runs its own copy. Run `senate setup service install --yes`, then `senate session restart --all-outdated --dry-run`.
- **Person-only command refused.** You're inside an agent's process tree, an unsigned build, or an unrecognized terminal. Run it from your own terminal; add your terminal to [`trusted_terminals`](/docs/security/#trusted-terminals) if needed.
- **Hosted Codex keeps asking about git writes.** See `sessions.git.*` above.
- **Shift+Enter sends instead of adding a newline** (Apple Terminal). Use Ctrl+J; Claude Code and Antigravity also accept a trailing backslash then Enter.
- **Locale didn't change.** `locale` is read when the daemon starts: `senate setup service install --yes` restarts it.
- **WSL Codex says "Reconnecting… waiting for network".** Your DNS server refuses IPv6 (`AAAA`) queries. Fix the DNS server, or pin the gateway's IPv4 address in `/etc/hosts` with `generateHosts=false`.

## Logs and state

| Where | What |
| :--- | :--- |
| `~/.senate/senate.toml` | Your machine's config (mode `0600`). |
| `~/.senate/state.db` | The bridge's local state. |
| `~/.senate/senates/` | Your machine's Senate log. |
| `~/.senate/history/` | The rebuildable session search index. |
| `~/.senate/branches/` | Saved `.senate/` notes per repository and branch. |

Still stuck? Open an issue on [GitHub](https://github.com/oops-rs/senate/issues) with `senate setup doctor --json` attached.
