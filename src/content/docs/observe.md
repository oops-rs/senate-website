---
title: Observe API & scenes
description: A read-only, scoped view of a machine's Senate for dashboards and visualizations. Tokens, the snapshot and event stream, record and replay, and scenes such as Town that run inside the macOS app.
section: integrations
order: 2
nav: Observe & scenes
---

**Observe** is a read-only window onto your machine's Senate: committees, senators and their states, threads, the desk and approvals. It powers visualizations and dashboards without ever giving them a way to act. **Scenes** are self-contained web bundles that render Observe data inside the macOS app. **Town** is one of them.

## Grants

From your own terminal, issue a scoped token:

```sh
senate observe token create --name my-scene --committees senate
senate observe token create --name wall --committees all --topology --expires-in 7d \
  --origin http://localhost:5173
senate observe token list
senate observe token revoke <token-id>
```

The token is shown once.

| Option | Meaning |
| :--- | :--- |
| `--committees a,b` · `all` | Which committees; `all` includes future ones. |
| `--scope metadata` (default) | No message text at all. |
| `--scope lines` | Adds first-line previews (80 characters at most), either `--lines auto` or only lines you publish with `senate observe line publish <committee> <seq>`. Ordinary issuance refuses lines grants: they are issued only through the app, with your confirmation. |
| `--topology` | Adds parent, child and paired links, plus person and desk rows. |
| `--origin` | Browser origins allowed by CORS: exact, at most 8, no wildcards. |
| `--expires-in` | Default 30 days, maximum 90. At most 64 outstanding tokens. |

On macOS, creating or revoking a token needs your presence (Touch ID).

## Endpoints

```sh
curl -H "Authorization: Bearer $OBSERVE_TOKEN" http://127.0.0.1:<port>/v1/observe/state
curl -N -H "Authorization: Bearer $OBSERVE_TOKEN" http://127.0.0.1:<port>/v1/observe/events
```

- `GET /v1/observe/state`: a JSON snapshot (`schema_version: 1`) of committees, projects, senators, threads, desk items, approvals, links and optional cards.
- `GET /v1/observe/events`: Server-Sent Events. Resume with `Last-Event-ID`. Event types include `state.patch`, `message.posted`, `message.routed`, `senator.*`, `committee.*`, `approval.*`, `link.changed` and `stream.reset`.
- Served only on the machine Senate's **loopback** listener, with an exact numeric-loopback `Host` check. Tokens are accepted only in the `Authorization` header, never in query strings or cookies. Every request is read-only.
- Senator states: `working`, `idle`, `waiting_on_person`, `paused`, `stopped`, `away`, `unknown`. Seqs are sent as decimal strings.

Clients: `@senate/observe` (TypeScript) and `senate-observe-client` (Rust). JSON Schemas are in the repository under `docs/observe/v1/`.

## Record and replay

```sh
senate observe record --out session.ndjson   # a scoped recording, owner-only file
senate observe replay session.ndjson         # serve it over the same local protocol
senate observe replay --demo                 # a synthetic Senate: no Senate needed at all
```

`replay --demo` is the fastest way to build a scene: point it at the demo feed and iterate.

## Cards

A **card** is one opaque JSON object (at most 2 KiB) per committee, seat or person that scenes can read and, where allowed, write:

```sh
senate card set --file my-card.json
senate card clear
```

In MCP, the `card` tool sets the seat's card (`subject: "self"`) or, for a chair, the committee's.

## Scenes

A **scene** is a web bundle with a `manifest.json`:

```json
{
  "name": "My Scene",
  "version": "1.0.0",
  "entry": "index.html",
  "observe": { "major": 1, "required": ["state_patch"], "optional": ["topology", "cards"] },
  "cards": { "reads": [], "writes": ["myscene.badge/v1"] },
  "min_host_version": 1
}
```

`observe.required` and `optional` name the Observe capabilities the scene needs: `state_patch`, `message_routing`, `hosted_viewers`, `approval_metadata`, `cards`, `desk`, `topology`, and so on. `cards.writes` names the card schemas it may ask to write.

```sh
senate scene inspect dist/
senate scene pack dist/ -o town.senatescene   # an uncompressed zip
```

The macOS app installs a scene with **Scenes → Add Scene…** and runs it in a sandboxed WKWebView with no network and no disk access. The scene receives only its own one-click metadata grant (every committee, 30 days, plus topology if the manifest asks). It can keep up to 64 KiB of storage, ask the app to open links (5 per second), and write only its declared part of your own card, confirmed each time. Scenes are not signed, so install only ones you trust.

### Town

**Town** is a scene that renders your Senate as a living place: works, workshops and visitors, drawn from Observe data. It lives in its own repository (`oops-rs/senate-town`) and ships as an optional built-in scene in release builds of Senate.app.

## App links

`senate://open/v1/<committee|session|thread|senator|desk|approvals|inbox|history|profile>…` links open a place in the Senate app. They only navigate. `senate open` prints or follows them:

```sh
senate open thread/refund-v2/412
senate open desk --print
```
