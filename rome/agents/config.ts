import "dotenv/config"

export const config = {
  baseUrl:     process.env.AGENT_BASE_URL   ?? "http://localhost:3000",
  secret:      process.env.STELLAR_PRIVATE_KEY ?? process.env.STELLAR_SECRET ?? "",
  network:     (process.env.NEXT_PUBLIC_NETWORK ?? "testnet") as "testnet" | "mainnet",
  pair:        process.env.AGENT_PAIR       ?? "XLM/USDC",
  tradeAmount: process.env.AGENT_TRADE_AMT  ?? "50",
  intervalMs:  parseInt(process.env.AGENT_INTERVAL_MS ?? "60000"),
  cooldownMs:  parseInt(process.env.AGENT_COOLDOWN_MS ?? "300000"),
  thresholds: {
    minConfidence: parseFloat(process.env.AGENT_MIN_CONFIDENCE ?? "0.65"),
    maxRiskScore:  parseFloat(process.env.AGENT_MAX_RISK       ?? "55"),
    minLiquidity:  parseFloat(process.env.AGENT_MIN_LIQUIDITY  ?? "30"),
  },
}

export type Network = "testnet" | "mainnet"
