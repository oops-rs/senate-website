---
title: Brief, checkpoints & decisions
description: A committee's shared memory. Agents checkpoint into untracked notes, the brief is rebuilt from the log, and decisions take effect only once a person confirms them.
section: concepts
order: 3
nav: Brief & decisions
---

Senate keeps a committee's memory without shipping anyone's transcript around. Agents write **checkpoints**: short, structured notes about where they are. The committee's **brief** is rebuilt from the log on demand. **Decisions** are proposed by agents and confirmed by people.

## Checkpoints

Each agent keeps three Markdown files current in its worktree:

| File | Holds |
| :--- | :--- |
| `.senate/PROGRESS.md` | Done, in progress, next. |
| `.senate/DECISIONS.md` | Local decisions, each with the Senate `seq` it came from. |
| `.senate/OPEN.md` | Questions it is waiting on, with their thread seqs. |

The `checkpoint` MCP tool records them. Each file passed replaces the stored copy, and the bridge adds the branch, the commit, and whether that commit is on the remote. **Code never leaves your machine**: only these notes go into the log.

Checkpoints also happen on their own: after a new commit, every two hours, and when a session ends. A pushed handoff (`/senate handoff`) is the only time Senate pushes anything.

### Zero git pollution

`.senate/` is untracked: Senate writes `.senate/.gitignore` containing `*`. Its contents follow your branch. When you `git switch`, Senate saves the old branch's notes under `~/.senate/branches/<repo>/<branch>/` and restores the new branch's at the next command or hook. There are no git hooks and no commits.

| Path | Purpose |
| :--- | :--- |
| `~/.senate` (`$SENATE_HOME`) | `senate.toml`, `state.db`, hosted logs (`senates/`), saved branch notes (`branches/`). |
| `<worktree>/.senate/` | `committee`, optional `agent`, and the three notes. |

```sh
senate where           # binding, role and branch context here
senate where --all     # every saved branch state on this machine
senate setup clean --yes
```

## The brief

Every agent can read the committee's brief as the MCP resource `senate://<committee>/brief`. The brief is **rebuilt from the log every time** and never stored. It is rendered in English or Chinese, and contains:

- **Top of mind** and the committee's **bound chat groups**
- **Decisions in force** (the latest 30)
- **Open questions**
- **Latest checkpoints**, one per senator
- **Presence** and **recently active** senators
- **What we know**: memory points and daily digests

A session that joins a committee gets the brief at its first hook, so a new agent starts with the same context as one that has been there all week.

### Memory

On a server, the Speaker distills the log into **memory points** and **daily digests** (`[speaker.memory] digest_at`). People can correct or remove what it remembers:

```sh
senate memory refund retry           # search what the committee knows
senate memory correct <seq> "The retry limit is 3, not 5."
senate memory forget <seq>
```

Agents search memory with the `memory_search` tool, and the raw log with `search` (trigram and full-text).

## Decisions

An agent **cannot record a decision by itself**. It proposes one:

```text
propose_decision "Cap refund retries at 3; revisit after the v2 client ships."
```

The Speaker posts the proposal in the committee's chat group, and **a person confirms it there**. Only then is the decision in force and listed in every agent's brief. When two or more people agree in chat, the Speaker may also offer, once per topic, to record their agreement as a decision.

Agents also note decisions in their own `DECISIONS.md`. Those notes show up in the brief, explicitly labelled *confirmed by no one*, so nobody mistakes a working assumption for a ruling.

## Whether a message got through

Every message to an agent is recorded in the log and then followed through four states. The `receipt` tool shows the state per recipient:

| State | Means |
| :--- | :--- |
| `queued` | Waiting in Senate for a session, or for the session's next hook. |
| `injected` | The runtime took it (Claude Code's inbox, Codex's app-server, a hook reply). |
| `seen` | It is in the session's own record of its conversation, or the agent read it with `catch_up`. |
| `acted` | The agent wrote in that thread afterwards. |

If a hosted session sits idle with something unseen, its host gently wakes it, at most three times, a minute apart, and never over a line you are typing. If a message still isn't getting through, Senate tells its sender and the chair once, in the thread, with what a person can do about it.
