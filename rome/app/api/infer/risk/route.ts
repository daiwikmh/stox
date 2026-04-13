import { getOrderbook, parsePair } from "@/lib/horizon"
import { analyzeOrderbook } from "@/lib/inference/orderbook"
import { estimateSlippage } from "@/lib/inference/slippage"
import { getSignal } from "@/lib/inference/signal"
import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

export const dynamic = "force-dynamic"

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
})

const schema = z.object({
  score: z.number().min(0).max(100),
  label: z.enum(["very-low", "low", "medium", "high", "critical"]),
  breakdown: z.object({
    liquidityRisk: z.number().min(0).max(100),
    slippageRisk: z.number().min(0).max(100),
    marketRisk: z.number().min(0).max(100),
  }),
  summary: z.string(),
  warnings: z.array(z.string()).max(3),
})

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get("pair") ?? "XLM/USDC"
  const side = (searchParams.get("side") ?? "buy") as "buy" | "sell"
  const amount = parseFloat(searchParams.get("amount") ?? "1000")

  const assets = parsePair(pair)
  if (!assets) {
    return Response.json({ error: "Unknown pair" }, { status: 400 })
  }

  try {
    const ob = await getOrderbook(assets[0], assets[1])
    const analysis = analyzeOrderbook(ob)
    const slippage = estimateSlippage(ob, side, amount)
    const signal = await getSignal(pair)

    const { object } = await generateObject({
      model: openrouter("nvidia/nemotron-3-super-120b-a12b:free"),
      schema,
      prompt: `You are a Stellar DeFi risk analyst. Produce a risk assessment for this trade.

Trade: ${side} ${amount} on ${pair}
Market data: ${JSON.stringify({ liquidityScore: analysis.liquidityScore, spreadPct: analysis.spreadPct, slippagePct: slippage.estimatedSlippagePct, priceImpactPct: slippage.priceImpactPct, fillable: slippage.fillable, signal: signal.signal, signalConfidence: signal.confidence, walls: analysis.walls.length })}

score: 0=no risk, 100=extreme risk. label: map score (0-20=very-low, 21-40=low, 41-60=medium, 61-80=high, 81-100=critical)`,
    })

    return Response.json({
      pair, side, amount,
      ...object,
      timestamp: new Date().toISOString(),
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
