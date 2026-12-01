import type { Plugin } from "@opencode/plugin"
import { constants } from "node:fs"
import { access } from "node:fs/promises"
import { homedir } from "node:os"
import { join } from "node:path"

async function canAccess(path: string | URL, mode: number = constants.F_OK) {
  try {
    await access(path, mode)
    return true
  } catch {
    return false
  }
}

export default {
  id: "git-ai-fallback",
  async setup(ctx) {
    if (
      await canAccess(new URL("./git-ai.ts", import.meta.url)) ||
      await canAccess(new URL("../plugin/git-ai.ts", import.meta.url)) ||
      !(await canAccess(join(homedir(), ".git-ai", "bin", "git-ai"), constants.X_OK))
    ) return

    const { GitAiPlugin } = await import("../vendor/git-ai/opencode.ts")
    return GitAiPlugin.setup(ctx)
  },
} satisfies Plugin.Plugin
