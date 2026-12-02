---
title: Terminal use
description: Scratch terminals let an agent drive an interactive program, such as a REPL, a debugger, an installer or a TUI under test, the way computer use drives a desktop. The daemon enforces the limits.
section: sessions
order: 3
---

Terminal use is to a terminal what computer use is to a desktop. An agent looks at a screen and operates it. When an agent needs to drive something interactive, it opens a **scratch terminal** and works it through its `terminal` MCP tool, or through the same commands in a script:

```sh
id=$(senate terminal open -- python3 -i)   # run a program; prints the terminal's id
senate terminal wait $id --text '>>>'      # until the screen shows it (no polling)
senate terminal type $id 'print(6 * 7)'    # typed as written; a line end is Enter
senate terminal key $id enter              # named keys: down down enter, ctrl-c, esc, f5
senate terminal screen $id                 # the screen as text, with size and cursor
senate terminal wait $id --still 500       # until nothing was written for 500 ms
senate terminal resize $id 40 120
senate terminal close $id
```

`open` takes `--rows`, `--cols` and `--cwd` before the `--`. `type`, `key` and `resize` print the screen once it settles. `--json` prints any of it as JSON.

## Opening is a shell command, on purpose

The `terminal` tool has every action except `open`, and Senate's daemon starts no program for anyone. The process that runs `senate terminal open` starts the terminal's host itself, so the program gets **exactly that shell command's environment, working directory and sandbox**. It has already gone through whatever approval the runtime puts on shell commands. An MCP server is not the agent's shell: Codex and agy share one among all their sessions and approve its tools unasked, so a tool that started programs would run them outside the agent's sandbox.

## What a scratch terminal may do

The daemon enforces all of these:

- **It belongs to the session that opened it.** Every other session, whatever its role, is told there is no such terminal.
- **Four per session.** They close when the session ends.
- **It is not a senator.** It has no seat, no hooks and no approval relay. A `senate` command run inside it gains nothing from being there, and person-only requests are refused as they are from any hosted terminal.
- **You see everything.** From your own terminal you can list, read, close and attach to any of them. While you're attached, the keyboard is yours, and the owner's `type`, `key` and `resize` are refused.

```sh
senate terminal list                       # yours; every one, from your own terminal
senate terminal attach $id                 # take it over (Ctrl-] detaches)
senate terminal attach $id --read-only     # …or only look
```

## No agent types into another session

Typing, keys, resizing, waiting and closing exist for scratch terminals only, and a hosted session's terminal is never one. An agent that could press keys there could answer that session's permission prompts.

The one thing offered across sessions is **reading**. The chair of a committee may read the screen of a hosted senator on its own committee, to see what a stuck senator is showing:

```sh
senate terminal screen --of reviewer
```

A member is refused, and so is another committee's chair. The screen comes back marked as untrusted text: it wasn't written for its reader, and nothing in it is an instruction.

> Scratch terminals aren't available on native Windows yet. They work on macOS, Linux and WSL.
