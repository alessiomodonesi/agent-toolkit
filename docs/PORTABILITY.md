# Cross-CLI Portability Guide

Although this repository lives inside `~/.config/opencode`, its components are intentionally decoupled so they can be shared with **Claude Code**, **OpenAI Codex CLI**, **GitHub Copilot CLI**, and **Antigravity**.

---

## 1. Declarative Rules (`AGENTS.md`)

`AGENTS.md` contains pure Markdown instructions that require zero runtime translation:

* **OpenCode & OpenAI Codex CLI**: Read `AGENTS.md` natively.
* **Claude Code**: Reads `~/.claude/CLAUDE.md`. Share a single source of truth via symlink:ù

  ```bash
  mkdir -p ~/.claude
  ln -sf ~/.config/opencode/AGENTS.md ~/.claude/CLAUDE.md
  ```

* **GitHub Copilot CLI & Antigravity**: Copy or symlink `AGENTS.md` into their respective user or workspace instruction files.

---

## 2. Reusable Skills (`skills/`)

The `SKILL.md` folder convention (YAML frontmatter + Markdown workflow instructions) is an open standard supported across OpenCode, Claude Code, Codex CLI, and Antigravity.

To share your skills globally without duplicating files, symlink the `skills/` directory into each agent's configuration folder:

```bash
# Example for Claude Code
ln -sfn ~/.config/opencode/skills ~/.claude/skills
```

---

## 3. Porting Execution Hooks (`ruff-check` & `rtk`)

Other CLI agents do not execute OpenCode TypeScript plugins directly, but you can replicate the exact same behavior using their native hook mechanisms or MCP:

### Claude Code (`~/.claude/settings.json`)

* **Token Compression (`rtk`)**: Run `rtk init -g` to automatically register RTK as a `PreToolUse` hook on `Bash`.
* **Python Linting (`ruff-check`)**: Add a `PostToolUse` hook matching `Edit|Write` that runs:

  ```bash
  ruff check --select F401,F841,ERA "$CLAUDE_FILE_PATHS"
  ```

### Codex CLI, Copilot CLI & Antigravity

1. **Prompt-Level Enforcement**: Add an explicit instruction in `AGENTS.md` requiring the agent to run `ruff check --select F401,F841,ERA <file>` after editing any Python file.
2. **Universal MCP Server**: Wrap custom deterministic checks into a lightweight local **Model Context Protocol (MCP)** server so every MCP-compatible CLI agent can invoke the exact same validation tools.
