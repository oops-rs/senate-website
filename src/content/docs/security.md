---
title: Person guard
description: How Senate keeps agents from ever acting as you. Process containment (macOS coalitions, Windows Job Objects, Linux cgroups), Touch ID for Speaker-level acts, trusted terminals, and scoped, one-shot execution authorization.
section: security
order: 1
nav: Person guard
---

Your agents run as your user, with your token. On paper they could do anything you can. Senate's **person guard** draws the line anyway. Some acts belong to *the person*, and the daemon refuses them from anywhere an agent could be. The check lives in the daemon, not in a prompt an agent could ignore.

## The rule

| Kind of act | Who | Examples |
| :--- | :--- | :--- |
| **Routine** | You or your agents | Ask, tell, reply, attach, stop, restore, alias. |
| **Person-only** | You, from your own terminal | Approving a permission prompt without attaching, explicit bylines, memory corrections, thread takeovers, `cleanup`, archiving committees. |
| **Speaker-level** | You, in person (Touch ID on macOS) | Deciding, forwarding or authorizing desk items; appointing chairs or secretaries; issuing worker credentials or Observe grants; pairing remote devices. |

**Agents propose; people decide.** No agent can approve its own permission prompt or another's, confirm a decision, or authorize execution.

## Containment: knowing a request came from an agent

The daemon has to tell "you, in your terminal" from "an agent's shell". Walking the process tree helps, but a process that detaches from its agent escapes that check. So each platform contains every hosted agent in something that can't be escaped from inside it.

### macOS: resource coalitions

Each hosted agent starts inside its own launchd **resource coalition**. macOS keeps that membership through fork, exec and reparenting, so the daemon can always tell that a request came from inside a hosted agent. Hosted agents can never run Speaker-level or person-only commands from their shell.

A person-only request from your own terminal must carry an **operator proof**. The proof is bound to the exact request digest and the sender's process generation, valid for 5 seconds and usable once, and it requires a known **signed terminal** behind the request (or the system SSH process, or the pinned Senate.app).

### Windows

Each hosted session runs inside its own Win32 **Job Object** with breakaway disabled. Job membership is inherited by every child process and needs no admin rights, so the daemon can reliably tell whether a named-pipe caller belongs to a hosted agent's tree. IPC uses owner-only named pipes (a DACL granting only your SID). An OpenSSH ancestor (`sshd`) marks a caller as a remote operator. Windows has no OS user-presence prompt, so Speaker-level requests are refused while `user_presence_auth = true`.

### Linux and WSL

`senate setup guard` installs a root-owned launcher that puts each host in its own **cgroup v2 scope**. Without it, the ancestry checks on Linux are advisory only.

## Touch ID for Speaker-level acts

On macOS, Speaker-level acts need LocalAuthentication: Touch ID, an Apple Watch or your password. The prompt comes from the pinned Senate.app, or from the daemon's signed helper when the app isn't running. Routine commands from your own terminal need no prompt.

## Trusted terminals

Senate recognizes these signed terminals out of the box: Senate.app, Apple Terminal, Ghostty, iTerm2, Warp, VS Code, Cursor, Zed, and JetBrains IDEs (GoLand, IntelliJ, PyCharm, WebStorm, RustRover, CLion, Rider). To add another, name its macOS signing identifier:

```toml
# ~/.senate/senate.toml
[security]
trusted_terminals = [
  { identifier = "com.vandyke.SecureCRT" },
  { identifier = "com.example.Terminal", team = "TEAMID1234" },
]
```

With `team`, the app must carry a Developer ID signature from that team. Without it, any app with that signing identifier is accepted, which suits ad-hoc-signed terminals such as Alacritty. The list is read at startup only: restart `senated` after changing it. When a terminal is refused, the error names the exact entry to add.

## Execution authorization

A desk secretary may forward work to another committee **with execution authorization**, meaning permission to act rather than only to discuss. A secretary can ask for it but can never grant it:

1. The secretary calls `speaker_forward(authorize=true)` (or `speaker_authorize` for something already forwarded).
2. The daemon checks the item, its target seat and its owner, then puts **one** confirmation in front of you. It names the secretary, the item, where it goes and a summary.
3. You confirm **in person** with Touch ID or your device password. The confirmation has no reuse window and expires after **60 seconds**. Declined, expired, cancelled or disconnected means nothing is posted.
4. The daemon re-checks the same item, by id and text, still goes to the same seat. It then posts the forward as **your own direct authorization**, with `meta.initiated_by` naming the secretary.

Your own form of the same act:

```sh
senate desk authorize refund#412 --note 'logs only'
```

## `user_presence_auth`

`[security] user_presence_auth` defaults to `true` on macOS and `false` on Linux and Windows. It is read at startup and can't be changed by agents. When it's `false`, agent process trees are still blocked, but Speaker-level commands run without an OS prompt. Startup, `senate status` and `senate setup doctor` warn about it. `senate setup init --local --no-user-presence-auth` writes `false`.

## Known limits

Senate is candid about what it doesn't cover:

- An agent you start **by hand in your own terminal** looks exactly like you for prompt-free commands. Host your agents (`senate spawn`) to contain them.
- Any same-user process with write access to `~/.senate` can forge local state, and the log is not hash-chained.
- An unsigned build (`cargo install` on macOS) can't prove its terminal, so person-only commands are refused. Use the signed release binaries.

## Remote machines (experimental)

Direct LAN or mesh access to a machine's sessions is off by default (`[remote] experimental = true`). Pairing goes through a root-owned administrator helper, TLS 1.3 with pinned keys, a typed comparison code, and grants that last at most 30 days. The same remote listener serves the [iOS app](/docs/apps/#ios).
