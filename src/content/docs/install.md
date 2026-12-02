---
title: Install & update
description: Prebuilt, checksum-verified binaries for macOS, Linux, WSL and Windows, plus Homebrew and Cargo. How to upgrade, with senate update from v0.18.
section: start
order: 2
nav: Install & update
---

Senate ships as two binaries, `senate` and `senated`. Install both the same way.

## macOS, Linux and WSL

```sh
curl -fsSL https://senate.elata.ai/install.sh | sh
```

The script installs `senate` and `senated` into `~/.local/bin`. It downloads from this site's edge, which proxies the GitHub release, and falls back to GitHub itself. Before installing, it checks the archive against the release's `SHA256SUMS.txt`. It warns you when `~/.local/bin` is not on your `PATH`, or when an older `senate` shadows the new one.

| Option | Environment | Effect |
| :--- | :--- | :--- |
| `--dir <path>` | `SENATE_INSTALL_DIR` | Install somewhere else. |
| `--version v0.17.2` | `SENATE_VERSION` | Pin a release (the default is the latest). |
| `--dry-run` | | Print what would happen and change nothing. |

Prebuilt targets: `aarch64-apple-darwin` (Apple silicon; Rosetta is detected and treated as arm64), `x86_64-unknown-linux-gnu` and `aarch64-unknown-linux-gnu`. On Intel Macs, install with Cargo (below).

## Homebrew

```sh
brew install oops-rs/tap/senate
```

The tap is updated by the release workflow on every tagged version. Upgrade with `brew upgrade senate`.

## Windows (PowerShell)

```powershell
irm https://senate.elata.ai/install.ps1 | iex
```

This installs `senate.exe` and `senated.exe` (x86_64) into `%LOCALAPPDATA%\Programs\senate\bin`, adds that folder to your user `PATH`, and checks the SHA-256. Parameters: `-Version`, `-InstallDir`, `-DryRun`, or the matching `SENATE_*` environment variables.

Native Windows runs hosted sessions on ConPTY. Each agent is contained in a [Job Object](/docs/security/#windows), and the daemon runs as a Task Scheduler logon task. Scratch terminals are not supported on Windows yet. If you'd rather use Linux tooling, everything also works inside **WSL 2**. See the [WSL notes](#wsl-2).

## Cargo (from source)

```sh
cargo install senate senated
```

Requires Rust 1.95+ (edition 2024). On macOS, prefer the signed prebuilt binaries: an unsigned build cannot prove which terminal a request came from, so [person-only commands](/docs/security/) are refused.

## Set up the machine

Whichever way you installed, set up once:

```sh
senate setup init --local --person <you>   # your machine hosts its own Senate; you are its Speaker
senate setup install --yes                 # MCP server + hooks for Claude Code, Codex and agy
senate setup service install --yes         # run senated in the background (launchd / systemd / Task Scheduler)
senate setup doctor                        # check everything; each problem comes with its fix
```

`senate setup service install` copies the `senated` next to `senate` (and that `senate`) into `~/.senate/bin` and runs the copy. That means an upgrade doesn't touch the running service until you run `service install` again.

### Shell completion

```sh
# zsh (~/.zshrc)
autoload -Uz compinit && compinit && source <(senate setup completions zsh)
# bash (~/.bashrc)
source <(senate setup completions bash)
# fish (~/.config/fish/config.fish)
senate setup completions fish | source
```

## Upgrading

### `senate update` <span class="mono">(v0.18+)</span>

From v0.18, Senate updates itself. It reads releases the way `install.sh` does, verifies the download against the release's `SHA256SUMS.txt`, and replaces `senate` and `senated` beside the running `senate`. Each binary is written next to the old one and renamed over it, never rewritten in place.

```sh
senate update --check            # only say whether a newer release exists
senate update --dry-run          # platform, versions, download URLs, install directory
senate update                    # ask once, then install the latest
senate update --version 0.18.0   # a specific release (older ones too)
senate update --yes --json       # unattended, machine-readable
```

A running daemon keeps its version until it restarts, and `senate update` never restarts it. Finish with `senate setup service install --yes`. If Homebrew manages your `senate`, the command leaves it alone and tells you to run `brew upgrade senate`. `SENATE_REPO` and `SENATE_DOWNLOAD_BASE_URL` choose where releases come from.

### Re-running the installer

On v0.17 and earlier, or anywhere you prefer, re-run the installer (or `brew upgrade senate`), then refresh the service:

```sh
curl -fsSL https://senate.elata.ai/install.sh | sh
senate setup service install --yes && senate setup doctor
senate session restart --all-outdated --dry-run   # hosted sessions still on the old host
```

`senate setup doctor` reports `service.binary` when the service's copy is behind the installed `senated`, and `daemon.version` when the daemon runs a different version than the CLI.

## WSL 2

Senate works in WSL 2 exactly as on Linux, hosted sessions included. A few things to know:

- **Use the Linux agents.** WSL appends the Windows `PATH`, so `claude` or `codex` can resolve to Windows programs under `/mnt/c`. Check with `command -v claude codex node`: each must be under `/home` or `/usr`.
- **Keep repositories on the WSL filesystem** (`~/src/...`), not under `/mnt/c`.
- **Keep the daemon alive.** Turn on systemd (`[boot] systemd=true` in `/etc/wsl.conf`) and lingering (`sudo loginctl enable-linger "$USER"`), then `senate setup service install --yes`. WSL stops a distro once no Windows process is attached to it. A logon task that holds one `wsl.exe` open keeps it running; Docker Desktop's WSL integration does the same.
- **Hosted Codex** needs Codex's app-server daemon: `codex app-server daemon bootstrap`.

`senate setup init` and `senate setup service install` detect WSL and print these steps, and `senate setup doctor` checks them (`wsl.*`).

## Uninstalling

```sh
senate setup service uninstall
rm ~/.local/bin/senate ~/.local/bin/senated   # or: brew uninstall senate
rm -rf ~/.senate                              # your Senate's data, if you want it gone
```
