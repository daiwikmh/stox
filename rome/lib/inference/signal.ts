import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"
import { getOrderbook, getRecentTrades, getMidPrice, parsePair } from "../horizon"
import { analyzeOrderbook } from "./orderbook"

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
})

const signalSchema = z.object({
  signal: z.enum(["buy", "sell", "hold"]),
  confidence: z.number().min(0).max(1),
  reason: z.string(),
  keyFactors: z.array(z.string()),
})

export type SignalResult = z.infer<typeof signalSchema> & {
  pair: string
  price: number | null
  timestamp: string
}

export async function getSignal(pair: string): Promise<SignalResult> {
  const assets = parsePair(pair)
  if (!assets) {
    return { pair, signal: "hold", confidence: 0, reason: "Unknown pair", keyFactors: [], price: null, timestamp: new Date().toISOString() }
  }

  const [base, counter] = assets
  const [ob, trades] = await Promise.all([
    getOrderbook(base, counter),
    getRecentTrades(base, counter, 30),
  ])

  const analysis = analyzeOrderbook(ob)
  const price = getMidPrice(ob)

  // compute recent price trend
  const prices = trades
    .map((t) => parseFloat(t.price.n) / parseFloat(t.price.d))
    .filter((p) => !isNaN(p))
    .reverse()

  const recentAvg = prices.slice(-5).reduce((s, p) => s + p, 0) / (prices.slice(-5).length || 1)
  const olderAvg = prices.slice(0, 10).reduce((s, p) => s + p, 0) / (prices.slice(0, 10).length || 1)
  const trendPct = olderAvg > 0 ? ((recentAvg - olderAvg) / olderAvg) * 100 : 0

  const context = {
    pair,
    price,
    spread: analysis.spreadPct.toFixed(3) + "%",
    imbalance: analysis.imbalance.toFixed(3),
    liquidityScore: analysis.liquidityScore,
    trendPct: trendPct.toFixed(3) + "%",
    recentTradeCount: trades.length,
    walls: analysis.walls.length,
  }

  const { object } = await generateObject({
    model: openrouter("nvidia/nemotron-3-super-120b-a12b:free"),
    schema: signalSchema,
    prompt: `You are a Stellar SDEX trading analyst. Given this live market data, produce a trading signal.

Pair: ${pair}
Data: ${JSON.stringify(context)}

Rules:
- signal: "buy" if conditions favor long, "sell" if bearish, "hold" if uncertain
- confidence: 0-1 based on signal strength
- reason: one concise sentence
- keyFactors: 2-3 short bullet points driving the decision`,
  })

  return { ...object, pair, price, timestamp: new Date().toISOString() }
}
