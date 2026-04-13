import type { Orderbook } from "../horizon"

export interface Wall {
  side: "bid" | "ask"
  price: string
  amount: string
}

export interface OrderbookAnalysis {
  spread: number
  spreadPct: number
  midPrice: number
  bidDepth: number
  askDepth: number
  imbalance: number
  walls: Wall[]
  liquidityScore: number
}

export function analyzeOrderbook(ob: Orderbook): OrderbookAnalysis {
  const bids = ob.bids.map((b) => ({ price: parseFloat(b.price), amount: parseFloat(b.amount) }))
  const asks = ob.asks.map((a) => ({ price: parseFloat(a.price), amount: parseFloat(a.amount) }))

  if (!bids.length || !asks.length) {
    return { spread: 0, spreadPct: 0, midPrice: 0, bidDepth: 0, askDepth: 0, imbalance: 0, walls: [], liquidityScore: 0 }
  }

  const bestBid = bids[0].price
  const bestAsk = asks[0].price
  const mid = (bestBid + bestAsk) / 2
  const spread = bestAsk - bestBid
  const spreadPct = (spread / mid) * 100

  const top10Bids = bids.slice(0, 10)
  const top10Asks = asks.slice(0, 10)
  const bidDepth = top10Bids.reduce((s, b) => s + b.amount, 0)
  const askDepth = top10Asks.reduce((s, a) => s + a.amount, 0)
  const imbalance = bidDepth + askDepth > 0 ? (bidDepth - askDepth) / (bidDepth + askDepth) : 0

  // detect walls: orders > 2x average size
  const avgBidSize = bidDepth / top10Bids.length
  const avgAskSize = askDepth / top10Asks.length
  const walls: Wall[] = []
  for (const b of top10Bids) {
    if (b.amount > avgBidSize * 2) walls.push({ side: "bid", price: b.price.toString(), amount: b.amount.toString() })
  }
  for (const a of top10Asks) {
    if (a.amount > avgAskSize * 2) walls.push({ side: "ask", price: a.price.toString(), amount: a.amount.toString() })
  }

  // liquidity score 0-100: depth-weighted, penalised by spread
  const depthScore = Math.min(100, (bidDepth + askDepth) / 2)
  const spreadPenalty = Math.max(0, 1 - spreadPct / 5)
  const liquidityScore = Math.max(0, Math.round(depthScore * spreadPenalty))

  return { spread, spreadPct, midPrice: mid, bidDepth, askDepth, imbalance, walls, liquidityScore }
}
