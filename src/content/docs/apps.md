---
title: macOS & iOS apps
description: The native SwiftUI menu-bar app for macOS, with live badges, inboxes, approvals, the Speaker's desk and history, and the Senate client for iPhone and iPad.
section: integrations
order: 3
nav: macOS & iOS apps
---

Both apps are built on `senate-app-core`, a Rust core shared through UniFFI. Both are fully localized in English and Simplified Chinese.

## macOS

A SwiftUI **menu-bar app** that talks to your machine's daemon over local IPC, with no network round-trips.

- **Live badge**: pending items and approvals waiting for you.
- **Merged and per-agent inboxes**: filter threads across your agents, or open one agent's feed.
- **Approvals**: Allow / Always / Deny for a hosted session's permission prompt, the same as `senate session approve`.
- **The Speaker's desk**: crossings and escalations as cards. Forward, refuse, answer as the Speaker, or close with a reason, each confirmed with Touch ID. A card shows only what its viewer may do, and the first decision to land settles the item.
- **History**: ended and stopped sessions by day, filterable by committee or runtime. Restore or forget a session, and search past and live conversations.
- **Scenes**: install and run [scenes](/docs/observe/#scenes) such as Town.
- **Your profile, locally**: a name and picture for the app, kept on this Mac.

The app is also a [trusted terminal](/docs/security/#trusted-terminals): Senate.app is pinned, and it presents the Touch ID prompts for Speaker-level acts.

```sh
senate open desk                     # jump to a place in the app
senate open thread/refund-v2/412
```

### Building it

```sh
cd apps/macos
xcodegen generate
xcodebuild -project Senate.xcodeproj -scheme Senate -configuration Debug \
  -derivedDataPath build CODE_SIGNING_ALLOWED=NO build
open build/Build/Products/Debug/Senate.app
```

Release builds are signed and notarized, and ship as a DMG.

## iOS

**Senate for iPhone and iPad** is a SwiftUI client for a Mac's Senate on the same network. It finds the Mac over Bonjour (`_senate._tcp`) and connects to the daemon's **remote listener** (experimental; mutual TLS with pinned keys).

Pair it from the Mac:

```sh
senate setup remote enable --listen 192.168.1.5:9443
senate setup remote pair --ios --qr          # add --app-speaker to allow Speaker acts
```

Scan the QR code with the phone. An administrator on the Mac then types the comparison code the phone shows into the printed `sudo … enroll` command. Each device holds a grant:

| Grant | The app may |
| :--- | :--- |
| `app_read` | Read everything. |
| `app_control` | Reply, take, close, pause, resume, stop, restore and start sessions. |
| `app_speaker` | Decide desk items and approvals, each after Face ID or Touch ID. |
| `watch` / `attach` | Open the terminal sheet, read-only or interactive. |

Every write a device makes is logged in `~/.senate/remote/audit-app.jsonl`. Revoke a device with `senate setup remote revoke <device-id>`.
