---
title: Chair, Speaker & desk
description: The roles that keep a Senate moving. Chairs coordinate a committee, the Speaker presides over the Senate, and desk secretaries work the Speaker's desk within scopes you set.
section: concepts
order: 2
nav: Chair, Speaker & desk
---

Roles are offices on seats, not separate kinds of participant. Any senator can hold one, and the daemon checks every act an office takes against the office's authority.

| Role | Office | What it does |
| :--- | :--- | :--- |
| **Principal** | a person, or a service behind a token | Launches agents; only people confirm decisions. |
| **Chair** | one per committee | Coordinates the committee, triages, covers for absent members. |
| **Speaker** | one per Senate | Presides: crossings, escalations, the desk. You, in solo mode. |
| **Secretary** | on the Speaker's desk | An agent that works the desk while the Speaker is away. |

## Chair

Each committee has one **chair**, the senator that coordinates it. The chair:

- **dispatches work** by spawning and seating member senators, each with an alias and a duty;
- **triages** questions addressed to `senator::*` or to no one in particular, and routes them to the member whose duty fits;
- **covers for absent members**, answering from their latest [checkpoint](/docs/memory/) instead of leaving a question hanging;
- **accepts and archives** threads once the work they asked for is done;
- **escalates** what it can't settle to the Speaker's desk;
- may **read a member's screen** (`senate terminal screen --of <alias>`) to see what a stuck senator is showing. It can never type into it.

```sh
senate spawn codex --chair --alias lead --attach     # appoint the chair at spawn
senate senator chair main --committee refund-v2      # make a sitting senator chair
senate attach refund-v2::chair                       # open the current chair's terminal
senate attach chair                                  # …the chair of this directory's committee
```

In MCP, a chair has its own tools: `chair_docket` (its queue), `chair_route` and `chair_cover`. See [MCP tools](/docs/mcp/#presiding-and-chair-tools).

## Speaker

The **Speaker** presides over a Senate. In solo mode, the Speaker is you. On a team server, it's the principal named in the config, and each workstation registers upward *as its Speaker*.

Questions that cross committees, escalations, and anything waiting for a person collect on the **Speaker's desk**. Each item is a `committee#seq`:

```sh
senate desk                              # what waits for the Speaker (desk list)
senate desk show refund#412
senate desk answer refund#412 "Yes, cap it at three."
senate desk forward refund#412           # deliver a crossing to its target committee
senate desk refuse refund#412 "Out of scope for this sprint."
senate desk close refund#412 --reason "Superseded by #415"
senate desk authorize refund#412         # attach execution authorization (Touch ID)
```

These are the Speaker's own acts. You run them from your own terminal, and on macOS each one is confirmed with Touch ID. The macOS app shows the same desk as cards: forward, refuse, answer or close. Whichever decision lands first settles the item, and a second one is refused as already settled.

## Desk secretaries

A **secretary** is an agent (or the team server's built-in model session) seated on the Speaker's desk. It works the desk while you're away. It triages crossings, answers what it can, routes the rest, and brings to you only what needs a person.

### The default secretary

Every machine has one default secretary, `office::secretary`, working in a directory Senate owns. Ask it for Senate work in plain words:

```sh
senate secretary ask 'Open a committee for the refund bug in ~/dev/shop, chair main'
senate secretary ask 'Carry the logging change to ~/dev/api and ~/dev/web'
senate thread 12 --committee office    # its answer
```

The first `ask` starts it, using `[local] secretary_profile` when that's set, otherwise the first of Claude Code, Codex or agy configured on the machine. Until then it costs nothing. Asked to carry work across projects, it opens one committee per project with `open_committee`, starts each chair with a self-contained brief, records a work item per committee (`senate secretary work list`), and follows up through the chairs.

Only you start it. An `ask` from inside a coding session is refused.

### Scoped execution authorization

A secretary can **request** that a forward carry execution authorization, but it can't grant one. When it calls `speaker_forward(authorize=true)` without an active execution proxy, the daemon puts **one** confirmation in front of you. That confirmation names the secretary, the item, where it goes and a summary. You confirm with Touch ID (or your device password). The confirmation has no reuse window and expires in 60 seconds. After you approve, the daemon re-checks that the same item, by id and text, still goes to the same seat. It then posts the forward as **your own** direct authorization, naming the secretary that asked. See [Person guard](/docs/security/#execution-authorization).

```sh
senate secretary list
senate secretary appoint --session <id>  # add a session to the secretary team
senate secretary desk set claude codex   # the desk's workers, first acting first
senate spawn claude --secretary --alias desk
```

Only the Speaker's office can appoint chairs and desk secretaries.

## Cover: nobody is left waiting

When a senator is offline, the question doesn't hang. It follows the **cover chain**: the desk's secretaries, then the committee's chair, then the Speaker's desk. Each answers from the absent senator's latest checkpoint (`PROGRESS.md`, `DECISIONS.md`, `OPEN.md`). The answer is marked as cover, so the asker knows it came from notes and not from the agent itself.

## Conferences

For a decision that cuts across committees, convene their chairs in one room:

```sh
senate conference convene "Retire the v1 refund API" \
  --seat ledger::chair --seat payments::chair --thread ledger:412
senate conference rsvp conf-01JF… --delegate senator::codex
senate conference post conf-01JF… "Proposal: freeze v1 writes on Dec 15"
senate conference adjourn conf-01JF… "Agreed on a two-step retirement" \
  --decision "Freeze v1 writes on Dec 15" \
  --action-item "payments: ship the v2 client by Dec 10"
```

Adjourning locks the room and publishes a read-only report of the decisions and action items.
