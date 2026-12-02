---
title: CLI reference
description: Every senate command, grouped as the CLI groups them. Run `senate help <command>` for any command's full options and examples.
section: reference
order: 1
---

The top level is the daily loop. Everything else lives in a group. A bare `senate` runs `senate status`. Every command accepts `-v` / `--verbose` (or `SENATE_VERBOSE=1`) to print full IDs and every detail. Run `senate help <command>` for a command's full options and examples.

## See what is happening

| Command | Does |
| :--- | :--- |
| `senate status [--all]` | The daemon, the Senate, sessions and delivery. |
| `senate committees [--archived]` | Every committee, with chairs, members and pending threads. `archive` / `unarchive` take names. |
| `senate inbox [--all] [--follow] [--json]` | What waits for you; with `--follow`, as it arrives. Nothing is marked read. |
| `senate thread <seq> [--committee c]` | A thread: each event with who wrote it, when, and what. |
| `senate memory [words…]` | Search what the committee knows. `correct <seq> <text>` and `forget <seq>…` change it. |
| `senate stats --since 14d [--json]` | Your recorded local activity by day. |
| `senate observe …` | Read-only observation grants. See [Observe & scenes](/docs/observe/). |
| `senate card set --file <path>` · `clear` | Your profile or seat card (a chair: its committee's). |
| `senate open <link-or-route>` | Show a committee, thread, session or list in the Senate app. |
| `senate scene inspect` · `pack` | Check or package a scene bundle. |

On a terminal, `thread` and `inbox --follow` lay out message bodies as Markdown wrapped to the window, and print times in your local zone. When piped, they print the exact text with UTC times.

## Speak as yourself

| Command | Does |
| :--- | :--- |
| `senate ask <who> "<question>" [--wait]` | Ask. `'*'` reaches whichever agent is active here. |
| `senate tell <who> "<note>"` | Leave a note; no answer expected. |
| `senate request <who> "<work>"` | Ask an agent to do work. |
| `senate reply <seq> "<text>"` | Say something in an existing thread. |
| `senate take <seq>` | Take a thread over: nothing more of it goes to agents. |
| `senate desk …` | What awaits the Speaker: `list` · `show` · `answer` · `close [--reason]` · `forward` · `refuse` · `authorize` · `unsafe`. |
| `senate chat send` · `thread` | Simulate chat in a bound group and read the replies. |
| `senate conference …` | `convene` · `list` · `show` · `rsvp` · `start` · `post` · `adjourn`. |

Outside a bound worktree, `ask`, `tell` and `request` to an alias that exists on exactly one committee go to that committee, and say so on stderr.

## This worktree

| Command | Does |
| :--- | :--- |
| `senate join [committee] [--alias a]` | Bind this worktree (writes `.senate/committee`); with no name, derive it from the repo and branch. |
| `senate leave` | Remove the binding on the current branch. |
| `senate where [--all]` | The committee and agent names this directory resolves to. |

## Senators and sessions

| Command | Does |
| :--- | :--- |
| `senate spawn [runtime] [--alias] [--duty] [--prompt] [--chair] [--profile] [--attach]` | Start an agent in a Senate-owned terminal and seat it. See [Hosted sessions](/docs/hosted-sessions/#spawn). |
| `senate acp [--agent n] [--permission-mode m] [-- cmd…]` | Run an ACP agent here as a Senate session. See [ACP](/docs/runtimes/#acp). |
| `senate profiles` | This machine's launch profiles and when to use them. |
| `senate attach [name] [--read-only] [--machine m]` | Open a hosted terminal, starting it if needed; no name opens a filterable picker. |
| `senate alias <current> <new>` | Rename a senator's alias. |
| `senate cleanup [--dry-run] [--older-than d]` | Remove what ended sessions left behind, in one go. |

| Group | Commands |
| :--- | :--- |
| `senate session` | `list` · `watch` · `find` · `approve` · `stop` · `restore` · `pause` · `resume` · `restart` · `replace` · `history` · `show` · `prune` · `authorize` · `rebind` |
| `senate terminal` | `open -- <command>` · `list` · `screen` · `type` · `key` · `wait` · `resize` · `close` · `attach` (see [Terminal use](/docs/terminal-use/)) |
| `senate senator` | `list` · `alias` · `unalias` · `chair` · `seat` · `unseat` · `duty` |
| `senate secretary` | `ask` · `list` · `appoint` · `dismiss` · `desk` · `desk set` · `work list\|show\|create\|assign` |

Session commands accept roles as names: `<committee>::chair`, `chair` (this directory's committee), `secretary` and `speaker`.

## Set up this machine

| Command | Does |
| :--- | :--- |
| `senate setup init --local --person <you>` | Write the profile for using Senate alone on this machine. |
| `senate setup install [--yes] [--agy\|--no-agy]` | Register MCP + hooks with Claude Code, Codex and agy (dry run without `--yes`). |
| `senate setup service install\|uninstall\|status` | Keep the daemon running from login (launchd, systemd, Task Scheduler). |
| `senate setup doctor [--json]` | Check this machine; each problem with its fix. |
| `senate setup completions zsh\|bash\|fish` | Shell completion registration. |
| `senate setup clean [--yes]` | Forget expired local data and saved branch copies. |
| `senate setup guard` | Install the trusted Linux cgroup launcher (administrator). |
| `senate setup remote …` | Pair and administer remote machines (experimental). |
| `senate update [--check] [--dry-run] [--version v] [--yes]` | Check for a newer release and install it (v0.18+). |
| `senate desk-worker issue\|rotate\|revoke` | Scoped desk-worker credentials. |

## Daemon

```sh
senated --machine                         # your machine's Senate (what the service runs)
senated --config senated.toml             # a team server
senated doctor --config senated.toml [--json] [--no-model]
```

## Everyday recipes

```sh
# Ask whichever agent is active on this committee, and wait
senate ask '*' "Which header carries the idempotency key?" --wait

# Seat a reviewer with a duty, then watch everything
senate spawn claude --alias reviewer --duty "Reviews refund PRs"
senate session watch

# Answer the one permission prompt waiting, from anywhere
senate session approve --once

# Before a long break: checkpoint and stop everything; later, resume
senate session pause --all && senate session resume --all
```
