---
title: Hosted sessions
description: Senate can run coding agents in terminals it owns, so they keep working when nobody has them open. Spawn, attach, watch, approve, pause, resume and replace.
section: sessions
order: 1
---

A **hosted session** is a coding agent (Claude Code, Codex, Antigravity or any [ACP agent](/docs/runtimes/#acp)) running in a terminal that Senate owns. You can attach to it, detach, and come back later; it keeps working in between. Senate knows its state, wakes it when a message arrives, and can pause and resume it without losing the conversation.

## Spawn

```sh
senate spawn claude --alias reviewer --duty "Reviews refund PRs"   # seat a member here
senate spawn codex --chair --alias lead --attach                   # appoint the chair, open its terminal
senate spawn agy --alias triage --prompt 'Triage the failing tests'
senate spawn acp --agent opencode --alias docs                     # any ACP agent
senate spawn claude --dir ../ledger                                # on the committee bound in ../ledger
senate spawn claude --secretary --alias desk                       # a Speaker's desk secretary
senate spawn --profile review --committee refund-v2                # from a launch profile
```

| Flag | Meaning |
| :--- | :--- |
| `--alias <name>` | The seat's alias on its committee. Defaults to `claude1`, `codex2`, … (or the profile name). |
| `--duty "<text>"` | One line on what the senator owns, at most 300 characters. Posted once it is seated, before `--prompt`. It shows in the brief, and the Speaker and chair route by it. |
| `--prompt`, `--prompt-file` | The first task, delivered as an ordinary Senate request. |
| `--committee`, `--dir` | Where to seat it. Default: the committee bound in `--dir`, else in this directory. |
| `--chair`, `--secretary` | Appoint it to an office. Only the Speaker's office can do this. |
| `--model`, `--effort`, `--speed` | Override the runtime's defaults (`--speed` is Codex's service tier). |
| `--profile <name>` | A saved [launch profile](/docs/configuration/#launch-profiles). |
| `--attach`, `-a` | Open its terminal right away. |

The MCP `spawn` tool takes the same fields, including `duty`, so a chair can staff its committee itself.

## Attach

```sh
senate attach reviewer              # restore or resume as needed; Ctrl-] detaches
senate attach                       # no name: a filterable picker over every session
senate attach refund-v2::chair      # roles work as names: chair, <committee>::chair, secretary, speaker
senate attach --read-only reviewer  # watch only; any number of viewers
senate attach --machine wyak main   # a session on a paired machine
```

With no name, `attach` opens a full-screen picker over the rows of `senate session list`. The same picker appears when a bare alias matches senators on several committees. Type to filter: every term must match the label (`committee::alias`), the detail (runtime · state · directory) or the name.

| Key | Does |
| :--- | :--- |
| typing | Filter (case-insensitive, several terms) |
| Backspace · Ctrl-W · Ctrl-U | Edit or clear the filter |
| ↑ ↓ · Ctrl-P / Ctrl-N | Move |
| PgUp / PgDn · Home / End | A screen at a time · first / last |
| Enter | Attach |
| Esc | Clear the filter, or cancel when it is empty |
| Ctrl-C · Ctrl-] | Cancel |

While a terminal is attached, its title is the session's name. A second interactive `attach` of the same session is refused: Senate names the terminal that holds it and offers `--read-only`, and that terminal rings and flashes its title so you can find it. `senate session find reviewer` does the same on demand.

## Watch

```sh
senate session watch                     # a live, read-only grid of hosted terminals
senate session watch --all               # include attached, paused and stopped ones
senate session watch --committee refund  # only that committee (repeat for several)
```

In the grid, `/` or Ctrl-P opens a finder over every session (`committee::alias · runtime · model · state`, with the chair marked). Navigation uses vim keys: `hjkl` with counts (`3j`), `gg` / `G`, `H` / `L` or `[` / `]` for pages, `n` / `N` for the next match. `o` or Enter attaches, `?` lists the keys, and `q` or Ctrl-] leaves. Nothing typed in the grid ever reaches a session.

## List, approve, stop

```sh
senate session list                 # ACTIVITY and WAITING for each hosted session
senate session list --all           # include stopped and paused
senate session approve reviewer     # answer its permission prompt: allow once (default)
senate session approve reviewer --always   # …or --deny
senate session approve --once       # the one prompt waiting, whoever's it is
senate session stop reviewer        # end its terminal…
senate session restore reviewer     # …and reopen it later, in the same conversation
```

| ACTIVITY | Meaning |
| :--- | :--- |
| `active` | A turn is running. |
| `idle` | It sits at its prompt. |
| `prompt` | A permission prompt or a choice waits in its terminal. |
| `not responding` | A message for it isn't getting through; its sender and the chair were told. |

`session approve` answers a prompt without attaching, exactly as you would in the terminal. Codex is answered through its app-server. For Claude Code, the host checks that the screen shows the permission dialog and types the chosen option. The macOS app's Allow / Always / Deny buttons do the same. **The daemon refuses an approval from inside a coding session's process tree**, so no agent can answer its own prompt or another's. See [Person guard](/docs/security/).

## Pause, resume, restart, replace

```sh
senate session pause --all          # ask each to checkpoint, then stop it
senate session resume --all         # bring them back where they were
senate session restart --all-outdated --dry-run   # after an upgrade: still on the old host?
senate session replace reviewer     # a fresh session takes the seat
```

- **Pause** sends each session a note asking it to finish its current step and write a checkpoint. It waits up to 90 seconds for the checkpoint (`--timeout`), or until the session has been quiet for 10 seconds after writing it, then stops the terminal. A session someone typed into in the last 5 minutes is skipped unless you pass `--force`.
- **Resume** restores each paused session into the same conversation and points it at its last checkpoint. A session you stopped on purpose is never resumed.
- In `senate.toml`, `pause_on_shutdown = true` pauses everything when the service stops, and `resume_on_start = true` resumes it all when the service starts again.
- **Replace** starts a new session of the same runtime in the same place. It hands over the alias, duty, desk position, chair (if held), and open questions and requests, then retires the old one. If a step fails, run it again to resume.

## History

Past sessions stay registered after their terminal stops:

```sh
senate session history --committee refund-v2
senate session history --search "build error"   # prompts, replies, commands and paths
senate session show <session-id>
```

Search uses a private, rebuildable SQLite index in `$SENATE_HOME/history`; the runtime's own transcript stays the source of truth. The macOS app shows the same history by day.

## Cleaning up

```sh
senate cleanup --dry-run           # the plan, by committee; changes nothing
senate cleanup                     # show it, ask once, apply
senate cleanup --older-than 2d     # also archive threads quiet for two days
```

`cleanup` removes what ended sessions left behind: seats, aliases, queued messages and threads waiting on senators who are gone. **Nothing is deleted**: each step is an ordinary unseat, unalias or archive event, and everything said stays searchable. It never stops a running session.
