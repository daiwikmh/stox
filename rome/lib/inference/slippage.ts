import type { Orderbook } from "../horizon"

export interface SlippageResult {
  side: "buy" | "sell"
  requestedAmount: number
  fillable: number
  averagePrice: number
  worstPrice: number
  priceImpactPct: number
  estimatedSlippagePct: number
}

export function estimateSlippage(ob: Orderbook, side: "buy" | "sell", amount: number): SlippageResult {
  // buying base: walk asks; selling base: walk bids
  const levels = side === "buy"
    ? ob.asks.map((l) => ({ price: parseFloat(l.price), amount: parseFloat(l.amount) }))
    : ob.bids.map((l) => ({ price: parseFloat(l.price), amount: parseFloat(l.amount) }))

  let remaining = amount
  let totalCost = 0
  let worstPrice = 0
  let fillable = 0

  for (const level of levels) {
    if (remaining <= 0) break
    const filled = Math.min(remaining, level.amount)
    totalCost += filled * level.price
    worstPrice = level.price
    fillable += filled
    remaining -= filled
  }

  const bestPrice = levels[0]?.price ?? 0
  const averagePrice = fillable > 0 ? totalCost / fillable : 0
  const priceImpactPct = bestPrice > 0 ? Math.abs((worstPrice - bestPrice) / bestPrice) * 100 : 0
  const estimatedSlippagePct = bestPrice > 0 ? Math.abs((averagePrice - bestPrice) / bestPrice) * 100 : 0

  return { side, requestedAmount: amount, fillable, averagePrice, worstPrice, priceImpactPct, estimatedSlippagePct }
}
