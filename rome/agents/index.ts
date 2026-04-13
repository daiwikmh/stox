import "dotenv/config"
import { Keypair } from "@stellar/stellar-sdk"
import { config } from "./config.js"
import { perceive } from "./perceive.js"
import { decide } from "./decide.js"
import { executeSwap } from "./execute.js"
import { log } from "./log.js"

if (!config.secret) {
  console.error("STELLAR_SECRET is required. Set it in .env.local or env.")
  process.exit(1)
}

const publicKey      = Keypair.fromSecret(config.secret).publicKey()
let lastTradeAt      = 0
let cycleCount       = 0
let tradesExecuted   = 0
let totalPaid        = 0

log.info(`agent starting — account ${publicKey.slice(0, 8)}...`)
log.info(`pair: ${config.pair} | interval: ${config.intervalMs / 1000}s | cooldown: ${config.cooldownMs / 1000}s`)
log.info(`thresholds — confidence: ${config.thresholds.minConfidence} | max risk: ${config.thresholds.maxRiskScore} | min liquidity: ${config.thresholds.minLiquidity}`)
log.info(`platform: ${config.baseUrl}`)

async function cycle() {
  cycleCount++
  log.info(`cycle #${cycleCount} — perceiving ${config.pair}`)

  let state
  try {
    state = await perceive(config.pair)
  } catch (e) {
    log.err(`perceive failed: ${e}`)
    return
  }

  const { signal, liquidityScore, riskScore } = state
  log.info(
    `signal=${signal.signal.toUpperCase()} conf=${(signal.confidence * 100).toFixed(0)}% ` +
    `risk=${riskScore.toFixed(0)} liquidity=${liquidityScore.toFixed(0)} ` +
    `price=${signal.price?.toFixed(6) ?? "?"}`
  )

  const decision = decide(state)
  log.info(`decision=${decision.action.toUpperCase()} — ${decision.reason}`)

  if (decision.action === "hold") {
    log.hold(`holding — ${decision.reason}`)
    return
  }

  const now = Date.now()
  if (now - lastTradeAt < config.cooldownMs) {
    const remaining = Math.ceil((config.cooldownMs - (now - lastTradeAt)) / 1000)
    log.warn(`cooldown active — ${remaining}s remaining, skipping`)
    return
  }

  const [fromAsset, toAsset] =
    decision.action === "buy"
      ? [config.pair.split("/")[0], config.pair.split("/")[1]]
      : [config.pair.split("/")[1], config.pair.split("/")[0]]

  log.trade(`executing ${decision.action.toUpperCase()} ${config.tradeAmount} ${fromAsset} → ${toAsset}`)
  log.info(`paying x402 to /api/exec/swap (0.003 USDC)...`)

  try {
    const result = await executeSwap(publicKey, fromAsset, toAsset, config.tradeAmount)
    lastTradeAt   = Date.now()
    tradesExecuted++
    totalPaid    += 0.003

    log.ok(`tx confirmed: ${result.txHash}`)
    log.ok(`sent ${config.tradeAmount} ${fromAsset} → received ~${result.estimatedOut ?? "?"} ${toAsset}`)
    log.info(`total trades: ${tradesExecuted} | total x402 paid: $${totalPaid.toFixed(3)} USDC`)
  } catch (e) {
    log.err(`execute failed: ${e}`)
  }
}

async function main() {
  // run immediately, then on interval
  await cycle()
  setInterval(cycle, config.intervalMs)
}

process.on("SIGINT", () => {
  log.info(`shutting down — cycles: ${cycleCount} | trades: ${tradesExecuted} | x402 paid: $${totalPaid.toFixed(3)}`)
  process.exit(0)
})

main().catch((e) => {
  log.err(`fatal: ${e}`)
  process.exit(1)
})
