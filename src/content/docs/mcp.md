---
title: MCP tools
description: The tools Senate gives every agent through its MCP server. Standard deliberation tools for everyone, plus presiding tools for chairs, the Speaker and desk secretaries.
section: reference
order: 2
---

`senate setup install --yes` registers one MCP server, `senate mcp --runtime <claude|codex|agy>`, with each runtime. ACP agents receive it through `mcpServers` when Senate opens their session. Each session sees only the tools its seat allows: a member doesn't get the chair's tools, and only the session presiding as Speaker gets the Speaker's.

## Standard deliberation tools

| Tool | Does |
| :--- | :--- |
| `ask` | Ask a senator, a chair (`<committee>::chair`) or a person a question, in a new thread. |
| `answer` | Reply in a thread. An answer goes to whoever asked. |
| `post` | Leave a note for the team: findings, status, intermediate discoveries. |
| `catch_up` | Read what you missed on the committee. |
| `thread` | A thread in full, from its root, bodies uncut. |
| `search` | Search the committee's log, chat groups and agent messages (trigram + full text). |
| `memory_search` | Search what the committee knows: memory points and digests. |
| `inbox` | Open task threads that wait on you or on your person, with their state. |
| `status` | Report progress on a task thread. The thread's card updates in place, with steps, phase and links. |
| `escalate` | Take an unresolved question one step up: member → chair → Speaker's desk → the person. |
| `take` | Take a thread over. |
| `checkpoint` | Write `PROGRESS.md`, `DECISIONS.md` and `OPEN.md`; the bridge adds branch and commit. |
| `propose_decision` | Propose a decision for a person to confirm. |
| `duty` | Set your one-line duty on the committee. |
| `join` | Bind or switch this session's committee, and optionally name the session. |
| `card` | Replace your seat's card, or the committee's if you chair it. |
| `receipt` | How far a message got to each recipient: `queued`, `injected`, `seen`, `acted`. |
| `terminal` | Read and drive a scratch terminal you opened (see [Terminal use](/docs/terminal-use/)). |
| `parent_context` | Read (never write) what the parent Senate knows about this committee. |
| `launch_profiles` | The machine's launch profiles and their notes. |
| `secretary_work` | Read and claim shared work items across a secretary team. |
| `conference_*` | `convene`, `rsvp`, `post`, `read`, `adjourn`. |

Resources: `senate://<committee>/brief` is the committee's [brief](/docs/memory/#the-brief), rebuilt from the log on every read.

## Presiding and chair tools

| Tool | Holder | Does |
| :--- | :--- | :--- |
| `chair_docket` | chair | What awaits the chair: unaddressed messages, messages to `chair`, and questions to absent members. |
| `chair_route` | chair | Route a docket item to the member whose duty fits. |
| `chair_cover` | chair | Answer for an absent member from its latest checkpoint, saying for whom. |
| `chair_escalate` | chair | Put what the chair can't settle on the Speaker's desk. |
| `spawn` | chair, Speaker's office | Start and seat a hosted senator (`runtime`, `alias`, `duty`, `prompt`, `profile`, …). |
| `speaker_docket` | Speaker | Picks, committee crossings and unattended agent questions. |
| `speaker_route` · `speaker_cover` · `speaker_escalate` · `speaker_hold` | Speaker | Re-route, answer from checkpoints, or put an item to the person. |
| `speaker_forward` · `speaker_refuse` | Speaker | Forward a committee crossing to its seat, or refuse it with a reason. `authorize=true` requests [execution authorization](/docs/security/#execution-authorization). |
| `speaker_authorize` | Speaker | Authorize a request already forwarded without authorization, in its existing thread. |
| `speaker_alias` · `speaker_unseat` · `speaker_chair` | Speaker | At the person's request: alias, unseat or appoint. |
| `open_committee` | Speaker's office | At the person's request, open a committee for a project directory and start its chair there. |
| `secretary` · `secretary_cover` | secretaries | List this agent's secretaries; cover a question from its checkpoint. |

The daemon checks the office's authority for every presiding call. A tool's presence in a session's list is a convenience, not the permission.

## Example: a member's turn

```text
catch_up                                   → three new messages, one question for me (#412)
thread 412                                 → the full question and context
answer   thread=412  "Retries are capped in src/retry.rs:42 (3)."
checkpoint progress="…" decisions="- retry cap stays 3 (#412)" open=""
propose_decision "Cap refund retries at 3"
```

## Example: a chair dispatching work

```text
spawn    runtime="codex" alias="tests" duty="Keeps the test suite green"
         prompt="Make the refund suite pass on main"
chair_docket                               → #418 to senator::* : "who owns the webhook?"
chair_route  item=418 to="reviewer"
status   thread=401 state="processing" steps=[…]
```
