import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const CONFIG_DIR  = join(homedir(), ".stela")
const CONFIG_FILE = join(CONFIG_DIR, "config.json")

export interface StelaConfig {
  server:  string
  secret:  string
  network: "testnet" | "mainnet"
  pair:    string
  tradeAmount: string
  intervalMs:  number
  cooldownMs:  number
  thresholds: {
    minConfidence: number
    maxRiskScore:  number
    minLiquidity:  number
  }
}

export const DEFAULTS: StelaConfig = {
  server:      "http://localhost:3000",
  secret:      "",
  network:     "testnet",
  pair:        "XLM/USDC",
  tradeAmount: "50",
  intervalMs:  60000,
  cooldownMs:  300000,
  thresholds: {
    minConfidence: 0.65,
    maxRiskScore:  55,
    minLiquidity:  30,
  },
}

export function loadConfig(): StelaConfig {
  if (!existsSync(CONFIG_FILE)) return { ...DEFAULTS }
  try {
    const raw = readFileSync(CONFIG_FILE, "utf8")
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveConfig(config: StelaConfig): void {
  if (!existsSync(CONFIG_DIR)) mkdirSync(CONFIG_DIR, { recursive: true })
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2))
}

export function setConfigKey(key: string, value: string): void {
  const config = loadConfig()
  const parts  = key.split(".")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let obj: any = config
  for (let i = 0; i < parts.length - 1; i++) {
    if (typeof obj[parts[i]] !== "object") obj[parts[i]] = {}
    obj = obj[parts[i]]
  }
  const last = parts[parts.length - 1]
  const num  = Number(value)
  obj[last]  = isNaN(num) ? value : num
  saveConfig(config)
}

export function configFilePath(): string {
  return CONFIG_FILE
}
