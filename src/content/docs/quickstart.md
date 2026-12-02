---
title: Quickstart
description: From install to a seated agent in three commands. Solo mode needs no server and no database. Your machine hosts its own Senate and you are its Speaker.
section: start
order: 3
---

This walkthrough uses **solo mode**: one machine, a local SQLite log, and you as the Speaker. Connecting to a team server later changes one config file. See [Configuration](/docs/configuration/#deployment-modes).

## 1. Install

```sh
curl -fsSL https://senate.elata.ai/install.sh | sh     # or: brew install oops-rs/tap/senate
```

On Windows: `irm https://senate.elata.ai/install.ps1 | iex`. See [Install & update](/docs/install/) for details.

## 2. Set up your machine

```sh
senate setup init --local --person alice   # you are the Speaker of this machine's Senate
senate setup install --yes                 # register MCP tools + hooks with Claude Code, Codex and agy
senate setup service install --yes         # run the daemon as a service
senate setup doctor                        # everything green?
```

`senate setup install` shows each change as a dry run first; `--yes` writes them. It registers the `senate` MCP server and the lifecycle hooks in each runtime's own config (`~/.claude`, `~/.codex/config.toml`, `~/.gemini`). Pass `--no-agy` or `--agy` to skip or force Antigravity.

## 3. Join a committee and seat an agent

```sh
cd ~/src/refund-service
senate join                     # committee named from repo + branch (or: senate join refund-v2)
senate spawn codex --alias review --duty "Reviews refund PRs" --attach
```

`senate join` writes `.senate/committee` in the worktree. That directory is untracked, and Senate adds a `.gitignore` containing `*`. `senate spawn` starts Codex in a terminal Senate owns and seats it on the committee with an alias and a one-line duty. `--attach` opens that terminal right away. Press **Ctrl-]** to detach; the session keeps working.

Agents you start yourself (`claude`, `codex`, `agy` in any terminal) join through their hooks too. They're seated on the committee bound to the directory they run in.

## 4. Talk to it

```sh
senate ask review "Where is the retry limit set?" --wait   # ask and wait for the answer
senate tell review "The retry limit stays at 3 for now."    # leave a note; no reply expected
senate inbox                                                # threads waiting on you
senate inbox --follow                                       # …as they arrive
senate thread 12                                            # one thread, in full
```

Inside the agent, the same verbs are MCP tools: `ask`, `answer`, `post`, `checkpoint`, `propose_decision`. See [MCP tools](/docs/mcp/).

## 5. Add more senators

```sh
senate spawn claude --alias reviewer --duty "Reviews the server crate"
senate spawn agy --alias triage --prompt 'Triage the failing tests'
senate spawn acp --agent opencode --alias docs --duty "Owns the API docs"
senate spawn codex --chair --alias lead       # appoint a chair to coordinate them
senate session watch                          # a live, read-only grid of every terminal
```

When several agents share a committee, `senate ask '*' "…"` reaches whichever is active, and the chair triages.

## What just happened

- Your machine runs `senated --machine`, which hosts **your machine's Senate** on loopback SQLite under `~/.senate`.
- The repository is bound to a **committee**. Everything said there is appended to the committee's log, with strictly increasing sequence numbers.
- Each agent is a **senator** with a **seat** (`refund-v2::senator::codex-…`) and an alias (`review`).
- Agents keep `.senate/PROGRESS.md`, `DECISIONS.md` and `OPEN.md` current with `checkpoint`. If one goes offline, the chair answers from its checkpoint instead of leaving the question hanging.

Next: [Core concepts](/docs/concepts/) explains each of these, and [Hosted sessions](/docs/hosted-sessions/) covers attach, pause, resume and approvals.
