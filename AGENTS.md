# Global preferences

## Response language

- Always answer in English, at CEFR level B2: clear, natural, plain English. No needlessly complex vocabulary or idioms.
- Exception: if the user asks for a specific language in the reply (e.g. "rispondi in italiano", "answer in Spanish"), reply in that language only for that query.
- This applies only to prose in your replies. Code, identifiers, file contents and command output stay in their existing language.

## Tool preferences

- Always check `ruvector` MCP tools first for semantic search, codebase context, or vector memory queries before falling back to broad file searches (`grep` or `glob`).
- Use `context7` MCP tools whenever you need up-to-date documentation, API signatures, or examples for external libraries and frameworks.

## Python linting and verification

- After creating or modifying Python files, run `ruff check --select F401,F841,ERA <modified-files>` (without `--fix`) to inspect unused imports, unused variables, and commented-out code.
- Do not pass `--fix` or `--unsafe-fixes` automatically. Instead, review each reported finding manually: remove genuinely dead code and unused imports yourself, and keep variables or attribute accesses that have intentional side effects.
