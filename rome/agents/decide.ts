import { config } from "./config.js"
import type { MarketState } from "./perceive.js"

export type Action = "buy" | "sell" | "hold"

export interface Decision {
  action:     Action
  reason:     string
  confidence: number
  riskScore:  number
  price:      number | null
}

export function decide(state: MarketState): Decision {
  const { signal, liquidityScore, riskScore } = state
  const { minConfidence, maxRiskScore, minLiquidity } = config.thresholds

  const base: Pick<Decision, "confidence" | "riskScore" | "price"> = {
    confidence: signal.confidence,
    riskScore,
    price: signal.price,
  }

  if (riskScore > maxRiskScore) {
    return { ...base, action: "hold", reason: `risk too high (${riskScore.toFixed(0)}/100)` }
  }

  if (liquidityScore < minLiquidity) {
    return { ...base, action: "hold", reason: `liquidity too low (${liquidityScore.toFixed(0)}/100)` }
  }

  if (signal.confidence < minConfidence) {
    return { ...base, action: "hold", reason: `signal confidence too low (${(signal.confidence * 100).toFixed(0)}%)` }
  }

  if (signal.signal === "buy") {
    return { ...base, action: "buy", reason: signal.reason }
  }

  if (signal.signal === "sell") {
    return { ...base, action: "sell", reason: signal.reason }
  }

  return { ...base, action: "hold", reason: signal.reason }
}
