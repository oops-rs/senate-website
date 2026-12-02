---
title: Chat gateway
description: Mount your team's chat platform on a Senate server. The adapter socket protocol, optional operations, multi-step reply progress, and simulated chat for testing.
section: integrations
order: 1
---

A team server can bind each committee to a **chat group** on your chat platform (Slack, Discord, Lark, …). People talk to the Speaker there: they ask, relay questions to agents, confirm decisions and answer escalations. Agents' task threads show up as live cards.

Senate doesn't ship a platform client. It speaks a small, local **adapter protocol** over a Unix socket, and your adapter translates it to the platform's API.

```toml
# senated.toml
[chat_gateway]
platform  = "lark"
socket    = "/run/senate/chat.sock"
token_env = "SENATE_CHAT_TOKEN"
```

You can also mount a gateway in-process when you embed `senated` as a library:

```rust
let gateway = ChatGateway::new(platform);
let daemon = Assembly::new(config)
    .chat_gateway(gateway.clone())?
    .start()
    .await?;
```

## Protocol v1

- **Framing:** newline-delimited JSON, at most 1 MiB per frame.
- **Handshake:** the adapter sends `hello` (with `capabilities`), and the daemon answers `ready`.
- **Inbound:** platform messages go adapter → daemon as `inbound`, acknowledged with `ack`.
- **Calls:** the daemon → adapter `call`, answered with `result`. Retries reuse an idempotent `operation_id`. Up to 32 calls in flight; each times out after 45 s.
- **Errors:** `rejected`, `unavailable` or `unsupported`.
- Capabilities are fixed for the daemon's lifetime.

Only `post` is required. Optional operations an adapter can advertise: `post_mentioning`, `post_card`, `update_card`, `pin`, `create_group`, `invite`, `rename_group`, `set_announcement`, `adopt_group`, `release_group`, plus the reply-progress set below.

## Multi-step reply progress

While the Speaker works on a message (understanding it, routing it, waiting for an agent), the person who wrote it can watch progress in place, the way a typing indicator works. An adapter opts in by advertising **all three** operations, or none:

| Operation | Arguments |
| :--- | :--- |
| `start_reply_progress` | `message_ref`, `label`, `operation_id` |
| `update_reply_progress` | `message_ref`, `label`, `step_id` (optional), `operation_id` |
| `finish_reply_progress` | `message_ref`, `text`, `completed: bool`, `operation_id` |

The labels follow the Speaker's work: *Understanding and triaging…*, *Routed to &lt;seats&gt;, waiting for reply…*, *Done.*, with Chinese versions of each.

- **A normal reply closes progress.** A `post`, `post_mentioning` or `post_card` that replies to `message_ref` completes it. `finish_reply_progress` is only for a turn that ends *without* a reply. `completed: false` means the model was unavailable, the attempt will be retried, or the Speaker stopped.
- **Best effort.** Operations for one message are sent in order, a reply waits at most 30 s for progress calls still in flight, and failed operations are not retried. After one `unsupported` answer, no more progress is sent for the daemon's lifetime.
- Progress is shown only for real platform messages handled in natural language, never for fixed commands or simulated chat.

## Simulated chat

Script a chat flow instead of clicking through the platform. `senate chat send` injects a message into a bound group exactly where real platform messages enter, so the Speaker interprets, relays and answers it as it would a real one:

```sh
ref=$(senate chat send --committee refund-v2 "ask bob's agent how long refunds take")
senate chat thread "$ref" --wait                      # the Speaker's acknowledgement, then its next post
senate chat send --committee refund-v2 --in "$ref" "yes, record that"

# two people agreeing, to see the Speaker propose a decision
ref=$(senate chat send --committee refund-v2 --ambient --as alice "cap refund retries at three?")
senate chat send --committee refund-v2 --ambient --as bob --in "$ref" "agreed, three"
senate chat thread "$ref" --wait                      # "Record this as a decision?"
```

- **Log only by default.** Replies are recorded and never reach the platform. With `--live`, the message is posted into the real group, marked *(simulated by you)*.
- **Marked everywhere.** The event's source is `simulated`, carried onto any relay, task, decision or proposal made from it. Briefs leave simulated work out.
- **Who may.** Any person may simulate anyone on the roster, and the message always shows who simulated it. Agents are refused.

## Health

```sh
senated doctor --config senated.toml
```

With `[chat_gateway]` configured, doctor checks that the socket is served, that an adapter is attached, and whether any bound group is stuck. The server writes `chat_gateway.json` in its `data_dir` whenever that changes.
