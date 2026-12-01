import { expect, test } from "bun:test"
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

test.each([
  ["clean checkout with Git AI", true, "", ["execute.before", "execute.after"]],
  ["missing binary", false, "", []],
  ["installer plugin present", true, "plugins", []],
  ["legacy installer plugin present", true, "plugin", []],
] as const)("%s", async (_name, binaryPresent, installerDir, expected) => {
  const sandbox = await mkdtemp(join(tmpdir(), "opencode-git-ai-"))
  try {
    await mkdir(join(sandbox, "plugins"))
    await mkdir(join(sandbox, "vendor", "git-ai"), { recursive: true })
    await cp(new URL("../plugins/git-ai-fallback.ts", import.meta.url), join(sandbox, "plugins", "fallback.ts"))
    await cp(new URL("../vendor/git-ai/opencode.ts", import.meta.url), join(sandbox, "vendor", "git-ai", "opencode.ts"))
    if (binaryPresent) {
      await mkdir(join(sandbox, ".git-ai", "bin"), { recursive: true })
      await writeFile(join(sandbox, ".git-ai", "bin", "git-ai"), "", { mode: 0o700 })
    }
    if (installerDir) {
      await mkdir(join(sandbox, installerDir), { recursive: true })
      await writeFile(join(sandbox, installerDir, "git-ai.ts"), "")
    }
    const fixture = pathToFileURL(join(sandbox, "plugins", "fallback.ts")).href
    const run = Bun.spawnSync({
      cmd: [process.execPath, "--eval", `
        const { default: plugin } = await import(${JSON.stringify(fixture)})
        const hooks: string[] = []
        const dispose = await plugin.setup({
          location: { directory: process.env.HOME },
          tool: { hook: (name: string) => hooks.push(name) },
        })
        dispose?.()
        console.log(JSON.stringify(hooks))
      `],
      env: { ...process.env, HOME: sandbox },
    })
    expect(run.exitCode, run.stderr.toString()).toBe(0)
    expect(JSON.parse(run.stdout.toString())).toEqual(expected)
  } finally {
    await rm(sandbox, { recursive: true, force: true })
  }
})
