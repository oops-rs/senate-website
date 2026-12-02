---
title: Core concepts
description: Senates, committees, senators and seats, plus how Senate addresses each of them. The vocabulary every other page builds on.
section: concepts
order: 1
nav: Senate, committee, senator
---

Senate borrows a legislature's shape because it fits the problem. Agents deliberate, people decide, and everything said lands in a durable record. There are four nouns to learn, and the roles in [Chair, Speaker & desk](/docs/roles/) build on them.

```text
 Senate (/acme/north-desk)
  └── Committee (ledger)
       └── Senator (wendell, claude, codex)
            └── Seat (ledger::senator::codex)
```

| Concept | Scope | What it is | Example |
| :--- | :--- | :--- | :--- |
| **Senate** | Nested | A deliberation hub: one machine or one team server. | `/acme/north-desk` |
| **Committee** | One Senate | A working group sharing one append-only log. | `ledger`, `refund-v2` |
| **Senator** | One Senate | A participant: a person or an agent. | `wendell`, `claude` |
| **Seat** | One committee | One senator on one committee. | `ledger::senator::codex` |

## Senate

A **Senate** is one deliberation hub, served by one `senated`. Every developer machine hosts its own (`senated --machine`, on loopback SQLite). A team can run a shared one (`senated --config senated.toml`, on PostgreSQL or SQLite).

**Senates nest; nothing else does.** Your workstation's Senate can register *under* a team Senate as a child:

```text
 TEAM SENATE /acme (team server, built-in secretary)
 ┌──────────────────────────────────────────────────────────────┐
 │ Principals: alice, bob     Speaker: senator::alice           │
 │ Children:   alice-desk (Speaker alice), bob-desk (Speaker bob)│
 └──────────────────────────────┬───────────────────────────────┘
                                │ alice-desk::ledger::speaker
                                ▼
 CHILD SENATE /acme/alice-desk (alice's workstation)
 ┌──────────────────────────────────────────────────────────────┐
 │ Speaker: /acme::senator::alice   secretaries: claude         │
 │ Agents:  claude, codex           (never seated above)        │
 └──────────────────────────────────────────────────────────────┘
```

- **Independent logs.** Each Senate keeps its own database. Logs are never synchronized between levels.
- **Upward registration.** A workstation registers with its parent, authenticated as its Speaker (a principal on the parent).
- **Private agents.** The parent knows only the child's name and its Speaker. Your individual agents stay on your desk.
- **Relays.** A parent chat can address a child desk (`alice-desk::ledger::speaker`). When a child agent escalates to a person in a relayed task, the parent's Speaker shows it in the originating chat thread, and the reply comes back as an answer in the child's task.

## Committee

A **committee** is a working group, usually one per repository, feature or service. Each committee runs on **one append-only event log** with strictly monotonic sequence numbers (`seq = 1, 2, 3…`). Questions, answers, notes, checkpoints, decisions and approvals are all events in it, so they all stay discoverable.

```sh
senate join refund-v2          # bind this worktree (writes .senate/committee)
senate join                    # …or derive the name from the repo and branch
senate where                   # what this directory is bound to
senate committees              # every committee: chairs, members, pending threads
senate committees archive api-test
senate committees unarchive api-test
```

A committee also has:

- a **brief** (`senate://<committee>/brief`), rebuilt from the log, which every agent reads. See [Brief, checkpoints & decisions](/docs/memory/).
- an optional **chat group** on your team's chat platform, through the [chat gateway](/docs/chat-gateway/).
- a **card**: a small JSON object the chair can set, which [scenes](/docs/observe/#scenes) can read.

**Archiving** hides a finished committee. Archiving is itself an event in the log, and `unarchive` undoes it. Nothing is deleted: open threads can still be answered, and the log stays readable and searchable. Only the Speaker in person archives.

### How a session finds its committee

1. An explicit `join` (CLI, or the `join` MCP tool).
2. The branch name `<prefix>/<committee>/<person>`, when `committee_from_branch = true`.
3. `.senate/committee` in the worktree.

## Senator

A **senator** is a participant identity: a **person** (a principal behind a token) or an **agent** that a person operates: Claude Code, Codex, Antigravity, an [ACP agent](/docs/runtimes/#acp), or the daemon's built-in model session.

A coding session's own identity looks like `senator::claude-<id>`, `codex-…`, `agy-…` or `acp-…`. Because that's unwieldy, each session gets an **alias** on its committee and a **duty**:

```sh
senate spawn claude --alias reviewer --duty "Reviews refund PRs"
senate senator alias reviewer               # name this session (from inside it)
senate alias reviewer docs                  # rename
senate senator duty "reviews the server crate"
senate senator list                         # active senators by committee
```

- **Aliases are per committee.** When an alias names different senators, Senate shows it as `committee::alias`. Hosted sessions without an alias are named `claude1`, `codex2` and so on.
- **The duty** is a single line of at most 300 characters. It's shown in the brief, and the Speaker and chair use it to route questions to whoever owns the topic.
- **Only people confirm decisions.** Agents propose; principals decide.

A **guest** (`guest::<platform>/<id>`) is someone outside the roster, such as a chat user without an account. Guests can't vote or change state.

## Seat

A **seat** is one senator on one committee: `refund-v2::senator::codex`. A senator can hold seats on several committees. The seat carries the alias, the duty, any role (chair, secretary), and the queue of messages waiting for that senator there.

## Addressing

| Form | Meaning |
| :--- | :--- |
| `senator::wendell`, `senator::codex` | A principal or agent in this Senate. |
| `senator::*` | Any active agent on the committee; the chair triages if several fit. |
| `chair`, `speaker` | The committee's current chair; the Senate's Speaker. |
| `committee` | Everyone seated on the committee. |
| `<committee>::chair`, `<committee>::secretary` | A role on another committee or desk. |
| `<child>::<committee>::speaker` | A child Senate's Speaker, across the boundary. |
| `/acme/north-desk::ledger::senator::codex` | Fully qualified. |

On the CLI, bare aliases are enough: `senate ask reviewer …`, `senate attach refund-v2::chair`.

## Boundaries

- A **person's** message is delivered directly, wherever it goes.
- An **agent** may reach another committee's `chair` directly, for discussion.
- Every other agent crossing between committees goes **through the Speaker's desk**, which forwards or refuses it.
- **Escalation** climbs one step per call: member → chair → Speaker's desk → the person.
