import { getPathPayments, parsePair, type AssetParam } from "../horizon"
import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
})

export interface ArbitrageOpportunity {
  path: string
  buyAmount: string
  sellAmount: string
  profitPct: number
  profitable: boolean
}

export interface ArbitrageResult {
  pair: string
  opportunities: ArbitrageOpportunity[]
  bestPath: ArbitrageOpportunity | null
  analysis: string
  timestamp: string
}

const STELLAR_FEE_PCT = 0.003 // 0.3% round-trip fee estimate

export async function detectArbitrage(pair: string): Promise<ArbitrageResult> {
  const assets = parsePair(pair)
  if (!assets) {
    return { pair, opportunities: [], bestPath: null, analysis: "Unknown pair", timestamp: new Date().toISOString() }
  }

  const [base, counter] = assets

  // check both directions: base→counter→base
  const [fwdPaths, revPaths] = await Promise.all([
    getPathPayments(base, counter, "100"),
    getPathPayments(counter, base, "100"),
  ])

  const opportunities: ArbitrageOpportunity[] = []

  for (const fwd of fwdPaths.slice(0, 3)) {
    const fwdOut = parseFloat(fwd.destination_asset_amount)
    if (!fwdOut) continue
    for (const rev of revPaths.slice(0, 3)) {
      const revOut = parseFloat(rev.destination_asset_amount)
      if (!revOut) continue
      // simulate: start with 100 base, get fwdOut counter, then get revOut base
      const roundTripReturn = (fwdOut / 100) * revOut
      const profitPct = (roundTripReturn - 1 - STELLAR_FEE_PCT) * 100
      opportunities.push({
        path: `${pair} fwd→rev`,
        buyAmount: "100",
        sellAmount: fwdOut.toFixed(7),
        profitPct: parseFloat(profitPct.toFixed(4)),
        profitable: profitPct > 0,
      })
    }
  }

  opportunities.sort((a, b) => b.profitPct - a.profitPct)
  const bestPath = opportunities[0] ?? null
  const topN = opportunities.slice(0, 5)

  let analysis = "No arbitrage opportunities found."
  if (topN.length > 0 && process.env.OPENROUTER_API_KEY) {
    try {
      const { object } = await generateObject({
        model: openrouter("nvidia/nemotron-3-super-120b-a12b:free"),
        schema: z.object({ analysis: z.string() }),
        prompt: `Stellar SDEX arbitrage analysis for ${pair}. Top opportunities: ${JSON.stringify(topN)}. In 1-2 sentences, summarize whether there is a viable arbitrage opportunity and the risk level.`,
      })
      analysis = object.analysis
    } catch {
      analysis = bestPath?.profitable ? `Best opportunity: ${bestPath.profitPct.toFixed(2)}% profit estimated.` : "No profitable arb after fees."
    }
  }

  return { pair, opportunities: topN, bestPath, analysis, timestamp: new Date().toISOString() }
}
