import { config } from "./config.js"

const base = () => config.baseUrl

export interface Signal {
  signal: "buy" | "sell" | "hold"
  confidence: number
  reason: string
  price: number | null
}

export interface MarketState {
  signal: Signal
  liquidityScore: number
  spreadPct: number
  riskScore: number
  riskLabel: string
  pair: string
  timestamp: string
}

export async function perceive(pair: string): Promise<MarketState> {
  const [signalRes, statsRes, riskRes] = await Promise.all([
    fetch(`${base()}/api/infer/signal?pair=${encodeURIComponent(pair)}`),
    fetch(`${base()}/api/stats?pair=${encodeURIComponent(pair)}`),
    fetch(`${base()}/api/infer/risk?pair=${encodeURIComponent(pair)}&side=buy&amount=${config.tradeAmount}`),
  ])

  if (!signalRes.ok) throw new Error(`signal ${signalRes.status}`)
  if (!statsRes.ok)  throw new Error(`stats ${statsRes.status}`)

  const signal: Signal   = await signalRes.json()
  const stats            = await statsRes.json()
  const risk             = riskRes.ok ? await riskRes.json() : { score: 50, label: "medium" }

  return {
    signal,
    liquidityScore: stats.liquidityScore ?? 0,
    spreadPct:      stats.spreadPct      ?? 0,
    riskScore:      risk.score           ?? 50,
    riskLabel:      risk.label           ?? "medium",
    pair,
    timestamp: new Date().toISOString(),
  }
}
