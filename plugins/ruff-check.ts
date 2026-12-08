import { execFile } from "node:child_process"
import { existsSync, statSync } from "node:fs"
import { homedir } from "node:os"
import { delimiter, join } from "node:path"

let cachedRuffPath: string | null = null

function resolveRuffPath(): string | null {
  if (cachedRuffPath && existsSync(cachedRuffPath)) return cachedRuffPath

  const pathDirs = (process.env.PATH ?? "").split(delimiter).filter(Boolean)
  const home = homedir()
  const candidateDirs = [
    ...pathDirs,
    "/opt/homebrew/bin",
    "/usr/local/bin",
    join(home, ".local", "bin"),
    join(home, ".cargo", "bin"),
    join(home, ".local", "share", "nvim", "mason", "packages", "ruff", "ruff-aarch64-apple-darwin"),
  ]

  for (const dir of candidateDirs) {
    const fullPath = join(dir, "ruff")
    try {
      if (existsSync(fullPath) && !statSync(fullPath).isDirectory()) {
        cachedRuffPath = fullPath
        return fullPath
      }
    } catch {
      continue
    }
  }

  return null
}

function runRuffCheck(ruffBin: string, filePath: string): Promise<string> {
  return new Promise((resolve) => {
    execFile(
      ruffBin,
      ["check", "--select", "F401,F841,ERA", filePath],
      { encoding: "utf8", timeout: 5000, windowsHide: true },
      (_error, stdout) => {
        resolve(String(stdout ?? "").trim())
      }
    )
  })
}

async function handleAfterTool(
  ruffBin: string,
  toolName: unknown,
  args: Record<string, unknown> | undefined,
  outputObj: unknown
) {
  const tool = String(toolName ?? "").toLowerCase()
  if (!["edit", "write", "patch", "multiedit"].includes(tool)) return

  const filePath = String(args?.filePath ?? args?.path ?? args?.file ?? "")
  if (!filePath || !filePath.endsWith(".py")) return

  const lintOutput = await runRuffCheck(ruffBin, filePath)
  if (lintOutput && outputObj && typeof outputObj === "object") {
    const out = outputObj as Record<string, unknown>
    const currentOut = String(out.output ?? "")
    out.output = `${currentOut}\n\n[Ruff Check - Review manually, do not auto-fix]:\n${lintOutput}`
  }
}

const RuffCheckPlugin = {
  id: "ruff-check",

  // OpenCode 2.x entrypoint
  async setup(ctx: any) {
    const ruffBin = resolveRuffPath()
    if (!ruffBin) {
      console.warn("[ruff-check] ruff binary not found — plugin disabled")
      return
    }

    await ctx?.tool?.hook?.("execute.after", (e: any) =>
      handleAfterTool(ruffBin, e?.tool, e?.input, e?.output)
    )
  },

  // OpenCode 1.x (>= 1.18.29) entrypoint
  async server() {
    const ruffBin = resolveRuffPath()
    if (!ruffBin) {
      console.warn("[ruff-check] ruff binary not found — plugin disabled")
      return {}
    }

    return {
      "tool.execute.after": (input: any, output: any) =>
        handleAfterTool(ruffBin, input?.tool, input?.args, output),
    }
  },
}

export default RuffCheckPlugin
export { RuffCheckPlugin }