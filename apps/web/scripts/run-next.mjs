import { spawn } from "node:child_process"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const appDir = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const configPath = resolve(appDir, "../../app.config.json")
const rootConfig = JSON.parse(readFileSync(configPath, "utf8"))
const port = rootConfig?.ports?.web

if (!Number.isInteger(port)) {
  console.error("app.config.json: ports.web must be a number")
  process.exit(1)
}

const command = process.argv[2] ?? "dev"

if (command !== "dev" && command !== "start") {
  console.error(`Unsupported command "${command}". Use "dev" or "start".`)
  process.exit(1)
}

const require = createRequire(resolve(appDir, "package.json"))
const nextBin = require.resolve("next/dist/bin/next")
const child = spawn(
  process.execPath,
  [nextBin, command, "--port", String(port), ...process.argv.slice(3)],
  {
    cwd: appDir,
    env: process.env,
    stdio: "inherit",
  },
)

child.on("error", (error) => {
  console.error("Failed to start Next.js:", error)
  process.exit(1)
})

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }

  process.exit(code ?? 0)
})
