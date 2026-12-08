# Agent Toolkit — CLI Agent Plugins, Skills & Configurations

[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/alessiomodonesi/agent-toolkit?utm_source=readme&utm_medium=badge)

A version-controlled toolkit of custom plugins, behavioral rules, and reusable skills for terminal-based AI coding agents. Currently centered around **OpenCode** (living directly inside `~/.config/opencode`) and structured for effortless portability across **Claude Code**, **OpenAI Codex CLI**, **GitHub Copilot CLI**, and **Antigravity**.

---

## Repository Structure

The local Git repository maps directly to `~/.config/opencode`, allowing every change to plugins, agent instructions, or settings to be tracked and synced seamlessly with GitHub.

```text
~/.config/opencode/
├── .gitignore              # Ignores dependencies, caches, temp files, and secrets
├── README.md               # Project overview, structure, and setup guide
├── AGENTS.md               # Global behavioral rules and coding constraints
├── opencode.json           # Core OpenCode settings, providers, and external plugins
├── package.json            # Plugin SDK dependencies (@opencode-ai/plugin)
├── package-lock.json       # Deterministic dependency lockfile
├── docs/
│   ├── ARCHITECTURE.md     # Technical design of local plugins and hook lifecycle
│   └── PORTABILITY.md      # Mapping rules, skills, and hooks to other CLI agents
├── plugins/
│   ├── rtk.ts              # Local plugin for shell output compression via RTK
│   └── ruff-check.ts       # Local plugin for non-destructive Python linting
└── skills/                 # Shared cross-agent skills (SKILL.md standard)
```

---

## Included Components

### 1. Local OpenCode Server Plugins (`plugins/`)

Both local plugins support OpenCode's dual entrypoint architecture (`setup(ctx)` for OpenCode 2.x and `server()` for OpenCode 1.x `>= 1.18.29`) and rely strictly on native Node.js modules (`node:child_process`, `node:fs`) for reliable execution across terminal and GUI environments.

| Plugin | Lifecycle Hook | Purpose |
| :--- | :--- | :--- |
| **`ruff-check.ts`** | `tool.execute.after` | Runs `ruff check --select F401,F841,ERA` on modified `.py` files **without auto-fixing**, appending diagnostics to the tool output for manual agent review. |
| **`rtk.ts`** | `tool.execute.before`<br>`shell.env` | Rewrites shell commands via `rtk hook opencode` to compress verbose CLI output and save context tokens while respecting native permission rules. |

### 2. External Guardrail & Context Plugins (`opencode.json`)

* **`cc-safety-net`**: Intercepts and blocks potentially destructive shell commands prior to execution.
* **`envsitter-guard`**: Protects `.env` files and sensitive credentials from accidental exposure.
* **`opencode-dcp`**: Dynamic Context Pruning to keep long coding sessions lean and focused.
* **`ponytail`**: Session and workflow enhancements.

### 3. Global Agent Rules (`AGENTS.md`) & Skills (`skills/`)

* **`AGENTS.md`**: Declarative system instructions enforcing coding standards, tool usage discipline, and manual review workflows.
* **`skills/`**: Dedicated directory for modular `SKILL.md` capabilities designed to be shared across OpenCode and other compatible CLI agents.

---

## Installation & Setup

### Prerequisites

* [OpenCode](https://opencode.ai) (`>= 1.18.29`)
* [Node.js](https://nodejs.org/) (`>= 18`)
* [Ruff](https://docs.astral.sh/ruff/) installed globally (`brew install ruff` or `uv tool install ruff`)
* *(Optional)* [RTK](https://github.com/rtk-ai/rtk) installed globally for token compression

### Setup on a New Machine

1. **Clone the repository directly into `~/.config/opencode`:**

   ```bash
   git clone https://github.com/<your-username>/agent-toolkit.git ~/.config/opencode
   cd ~/.config/opencode
   ```

2. **Install plugin SDK dependencies:**

   ```bash
   npm install
   ```

3. **Verify active plugins:**
   Run `opencode`, open the **Plugins** menu, and verify that `rtk` and `ruff-check` are loaded with status `local`.

---

## Documentation

* [**Architecture & Plugin Design**](docs/ARCHITECTURE.md) — Detailed breakdown of how the local plugins hook into OpenCode's execution lifecycle.
* [**Cross-CLI Portability Guide**](docs/PORTABILITY.md) — How to reuse `AGENTS.md`, `skills/`, and linter/token-saving workflows in Claude Code, Codex CLI, Copilot CLI, and Antigravity.
