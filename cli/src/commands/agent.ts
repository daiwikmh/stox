import { Command } from "commander"
import chalk from "chalk"
import { loadConfig } from "../config.js"
import { buildClient, get } from "../client.js"
import { signalColor, riskColor, c, header, exitWithError } from "../ui.js"

interface MarketState {
  signal: { signal: "buy" | "sell" | "hold"; confidence: number; reason: string; price: number | null }
  liquidityScore: number
  spreadPct: number
  riskScore: number
  riskLabel: string
}

function decide(state: MarketState, cfg: ReturnType<typeof loadConfig>): { action: "buy" | "sell" | "hold"; reason: string } {
  const { minConfidence, maxRiskScore, minLiquidity } = cfg.thresholds
  if (state.riskScore > maxRiskScore)          return { action: "hold", reason: `risk ${state.riskScore.toFixed(0)}/100` }
  if (state.liquidityScore < minLiquidity)     return { action: "hold", reason: `liquidity ${state.liquidityScore.toFixed(0)}/100` }
  if (state.signal.confidence < minConfidence) return { action: "hold", reason: `confidence ${(state.signal.confidence * 100).toFixed(0)}%` }
  if (state.signal.signal !== "hold")          return { action: state.signal.signal, reason: state.signal.reason }
  return { action: "hold", reason: state.signal.reason }
}

function ts() {
  return chalk.dim(new Date().toLocaleTimeString())
}

export function registerAgentCommand(program: Command) {
  program
    .command("agent")
    .description("run the autonomous trading agent loop (perceive → decide → pay x402 → execute)")
    .option("-p, --pair <pair>",         "trading pair (default from config)")
    .option("-a, --amount <amount>",     "trade amount (default from config)")
    .option("-i, --interval <seconds>",  "cycle interval in seconds")
    .option("-c, --cooldown <seconds>",  "cooldown between trades in seconds")
    .action(async (opts: { pair?: string; amount?: string; interval?: string; cooldown?: string }) => {
      const config = loadConfig()
      if (!config.secret) exitWithError("No secret key configured. Run: stela config set secret S...")

      const pair     = opts.pair     ?? config.pair
      const amount   = opts.amount   ?? config.tradeAmount
      const interval = opts.interval ? parseInt(opts.interval) * 1000 : config.intervalMs
      const cooldown = opts.cooldown ? parseInt(opts.cooldown) * 1000 : config.cooldownMs

      header("Autonomous Agent")
      console.log(`  pair      ${c.info(pair)}`)
      console.log(`  amount    ${amount}`)
      console.log(`  interval  ${interval / 1000}s   cooldown ${cooldown / 1000}s`)
      console.log(`  server    ${c.dim(config.server)}`)
      console.log()
      console.log(chalk.dim("  Press Ctrl+C to stop\n"))

      let lastTrade = 0
      let cycleCount = 0

      const cycle = async () => {
        cycleCount++
        const prefix = `[${cycleCount}] ${ts()}`

        let state: MarketState
        try {
          const [sigRes, statsRes] = await Promise.all([
            get(`${config.server}/api/infer/signal?pair=${encodeURIComponent(pair)}`),
            get(`${config.server}/api/stats?pair=${encodeURIComponent(pair)}`),
          ])
          state = {
            signal:        sigRes,
            liquidityScore: statsRes.liquidityScore ?? 0,
            spreadPct:      statsRes.spreadPct      ?? 0,
            riskScore:      50,
            riskLabel:      "medium",
          }
        } catch (e: any) {
          console.log(`${prefix} ${c.error("perceive failed:")} ${e.message}`)
          return
        }

        const decision = decide(state, config)
        const sigStr   = signalColor(state.signal.signal)
        const riskStr  = riskColor(state.riskScore)

        if (decision.action === "hold") {
          console.log(`${prefix}  ${sigStr}  conf=${(state.signal.confidence * 100).toFixed(0)}%  risk=${riskStr}  ${chalk.dim("hold — " + decision.reason)}`)
          return
        }

        const now = Date.now()
        if (now - lastTrade < cooldown) {
          const remaining = Math.round((cooldown - (now - lastTrade)) / 1000)
          console.log(`${prefix}  ${signalColor(decision.action)}  ${chalk.dim(`cooldown ${remaining}s remaining`)}`)
          return
        }

        console.log(`${prefix}  ${signalColor(decision.action)}  ${chalk.bold("executing")}  pair=${pair}  amount=${amount}`)
        try {
          const { fetch402, sign, submit } = await buildClient(config)
          const [base, counter] = pair.split("/")
          const fromAsset = decision.action === "buy" ? counter : base
          const toAsset   = decision.action === "buy" ? base    : counter

          const res = await fetch402(`${config.server}/api/exec/swap`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ fromAsset, toAsset, sendAmount: amount, network: config.network }),
          })
          if (!res.ok) throw new Error(`swap ${res.status}`)
          const { xdr } = await res.json()
          const txHash  = (await submit(sign(xdr))).hash

          lastTrade = Date.now()
          console.log(`${prefix}  ${c.success("confirmed")}  tx=${c.hash(txHash.slice(0, 12))}...  paid x402`)
        } catch (e: any) {
          console.log(`${prefix}  ${c.error("execute failed:")} ${e.message}`)
        }
      }

      await cycle()
      setInterval(cycle, interval)
    })
}
