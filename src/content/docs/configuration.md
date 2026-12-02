---
title: Configuration
description: senate.toml for your machine, senated.toml for a team server, launch profiles, and the three deployment modes, from solo to a shared team Senate.
section: reference
order: 3
---

Senate reads two files. **`~/.senate/senate.toml`** (mode `0600`) configures your machine: the CLI, the bridge and `senated --machine`. **`senated.toml`** configures a team server (`senated --config`). Annotated examples live in the repository's [`config/`](https://github.com/oops-rs/senate/tree/main/config) directory.

## Deployment modes

The same `senated` binary runs every mode.

### I · Solo: one machine

```sh
senate setup init --local --person alice
senate setup install --yes
senate setup service install --yes      # runs senated --machine
```

Your machine hosts its own Senate on loopback SQLite and you're the Speaker. There's no server, no database and no accounts.

### II · Machine: workstation + team

Point your workstation at a team Senate. Your agents stay on your desk, and the parent sees only your desk's name and its Speaker.

```toml
# ~/.senate/senate.toml
server_url = "https://senate.example.com"
token      = "dev-alice-token"
person     = "alice"

# Optional: cap Senate-hosted sessions on this machine (absent: no limit; 0 disables them)
hosted_session_limit = 4

[local]
speaker     = "/acme::senator::alice"
secretaries = ["claude"]   # works your desk while you are away
```

```sh
senate setup install --yes
senate setup service install --yes
senate status
```

### III · Team: a shared server

```sh
cp config/senated.example.toml senated.toml
senated --config senated.toml
curl -H "Authorization: Bearer $TOKEN" http://127.0.0.1:7878/v1/me
```

For production, point `database_url` at PostgreSQL (`postgres://senate:senate@127.0.0.1:5432/senate`). The repository's `deploy/docker-compose.yml` is a turnkey setup. The server runs the HTTP + SSE API, the append-only log, the Speaker's built-in model session (triage, cover, digests) and, optionally, a [chat gateway](/docs/chat-gateway/).

## `senate.toml` highlights

| Key | Meaning |
| :--- | :--- |
| `server_url`, `token`, `person` | Connect to a team Senate. |
| `locale` | `en` or `zh`; the daemon words what the CLI prints. Read at daemon start. |
| `hosted_session_limit` | Cap on Senate-hosted sessions here. |
| `pause_on_shutdown`, `resume_on_start` | Pause every hosted session when the service stops; resume them when it starts. |
| `branch_prefix` | Branch naming for `<prefix>/<committee>/<person>` (default `senate`). |
| `committee_from_branch` | Derive the committee from the branch name. |
| `[local] speaker`, `secretaries`, `secretary_profile` | This desk's Speaker, its secretaries, and the launch profile for the default secretary. |
| `[agy] bin` | Which `agy` executable to run. |
| `[security] user_presence_auth`, `trusted_terminals` | See [Person guard](/docs/security/#trusted-terminals). Read at daemon start only. |
| `[remote] experimental` | Opt in to direct LAN / mesh remote access. |

After changing a startup-only key, restart the daemon: `senate setup service install --yes`.

## Launch profiles

Save launch settings, with a note about when to use them:

```toml
[profiles.review]
runtime = "codex"
model = "gpt-6.2-astra"
effort = "high"
note = "Use for independent diff review."

[profiles.quick]
runtime = "codex"
model = "gpt-6.2-sol"
speed = "ultrafast"
note = "Use for short, latency-sensitive checks."

[profiles.opencode]
runtime = "acp"
command = ["opencode", "acp"]
permission_mode = "auto_edits"
note = "OpenCode over ACP."
```

```sh
senate profiles                                             # name, runtime, model, effort, speed, note
senate spawn --profile review --committee refund-v2
senate spawn codex --profile review --alias second-review --effort xhigh
```

- `model`, `effort` and `speed` are optional; omitted ones use the runtime's defaults. Only Codex takes a `speed`.
- Explicit `--model`, `--effort` and `--speed` override the profile. A runtime given alongside a profile must match it.
- Without `--alias`, the profile name becomes the alias.
- The daemon re-reads profiles on every use, so edits apply to the next launch with no restart.
- In MCP, `launch_profiles` lists them and `spawn` takes `profile`.

## Shell completion and locale

```sh
source <(senate setup completions zsh)   # bash, fish too
```

`locale = "zh"` makes the daemon, the CLI's output, the brief and the macOS app speak Simplified Chinese. English and Chinese are both first-class.
