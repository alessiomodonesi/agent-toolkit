# Architecture & Plugin Design

This document explains the technical design behind the local OpenCode plugins and configuration choices in this repository.

---

## Design Principles

1. **Non-Destructive Linting over Auto-Fix**
   Automated `--fix` flags can silently delete imports or variables that an agent is actively staging across multi-step edits. `ruff-check.ts` intentionally runs in read-only diagnostic mode (`F401`, `F841`, `ERA`) and injects warnings directly into the tool response so the model can reason about them.
2. **Runtime & PATH Resilience**
   When CLI tools or desktop wrappers launch OpenCode, shell profiles (`~/.zshrc`, `~/.bashrc`) are not always sourced. Both `ruff-check.ts` and `rtk.ts` avoid Bun's `$` shell helper (which can fail in Electron/Desktop contexts) in favor of `node:child_process.execFile` and explicit binary discovery across standard installation paths.
3. **Dual-Version Compatibility**
   Each local plugin exports a plain object with an `id`, a `setup(ctx)` method (OpenCode 2.x), and a `server()` method (OpenCode 1.x `>= 1.18.29`), ensuring seamless operation across OpenCode releases.

---

## Plugin Execution Flow

### `ruff-check.ts`

1. **Startup (`setup` / `server`)**: Resolves the `ruff` binary across `PATH`, `/opt/homebrew/bin`, `/usr/local/bin`, `~/.local/bin`, `~/.cargo/bin`, and Neovim's Mason directory. Caches the path in memory. If missing, logs a warning and disables itself gracefully.
2. **Post-Edit Hook (`tool.execute.after`)**:
   * Filters for file modification tools (`edit`, `write`, `patch`, `multiedit`).
   * Checks if the target file path ends with `.py`.
   * Executes `ruff check --select F401,F841,ERA <filePath>` with a 5-second timeout.
   * If issues are found, appends a `[Ruff Check - Review manually, do not auto-fix]` block to the tool's output string.

### `rtk.ts`

1. **Startup**: Probes for `rtk` and verifies support for the `rtk hook opencode` subcommand.
2. **Environment Hook (`shell.env` / `shell.create.before`)**: Appends the directory containing `rtk` to the spawned shell's `PATH`.
3. **Pre-Execution Hook (`tool.execute.before`)**: Intercepts `bash`/`shell` commands and delegates rewriting to `rtk hook opencode`, leaving permission evaluation (`allow`, `ask`, `deny`) intact.
