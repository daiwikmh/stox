import { withX402 } from "@/lib/x402"
import { getSignal } from "@/lib/inference/signal"
import { detectArbitrage } from "@/lib/inference/arbitrage"
import { getOrderbook, parsePair } from "@/lib/horizon"
import { analyzeOrderbook } from "@/lib/inference/orderbook"
import { estimateSlippage } from "@/lib/inference/slippage"
import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

export const dynamic = "force-dynamic"

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
})

const schema = z.object({
  headline: z.string(),
  verdict: z.enum(["bullish", "bearish", "neutral", "uncertain"]),
  confidence: z.number().min(0).max(1),
  sections: z.array(z.object({
    title: z.string(),
    content: z.string(),
  })).max(5),
  actionItems: z.array(z.string()).max(4),
  caveats: z.array(z.string()).max(3),
})

async function coreHandler(req: Request): Promise<Response> {
  let body: { question?: string; pair?: string; account?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { question, pair = "XLM/USDC" } = body
  if (!question) {
    return Response.json({ error: "Missing required field: question" }, { status: 400 })
  }

  const assets = parsePair(pair)

  // parallel data gathering
  const [signalResult, arbResult, obResult] = await Promise.allSettled([
    getSignal(pair),
    detectArbitrage(pair),
    assets ? getOrderbook(assets[0], assets[1]) : Promise.reject("unknown pair"),
  ])

  const signal = signalResult.status === "fulfilled" ? signalResult.value : null
  const arb = arbResult.status === "fulfilled" ? arbResult.value : null
  const ob = obResult.status === "fulfilled" ? obResult.value : null
  const obAnalysis = ob ? analyzeOrderbook(ob) : null
  const slippage = ob ? estimateSlippage(ob, "buy", 1000) : null

  const researchContext = {
    question,
    pair,
    signal: signal ? { signal: signal.signal, confidence: signal.confidence, reason: signal.reason, price: signal.price } : null,
    orderbook: obAnalysis ? { liquidityScore: obAnalysis.liquidityScore, spreadPct: obAnalysis.spreadPct, imbalance: obAnalysis.imbalance, walls: obAnalysis.walls.length } : null,
    arbitrage: arb ? { bestProfitPct: arb.bestPath?.profitPct, profitable: arb.bestPath?.profitable, analysis: arb.analysis } : null,
    slippage: slippage ? { estimatedPct: slippage.estimatedSlippagePct, fillable: slippage.fillable } : null,
  }

  const { object } = await generateObject({
    model: openrouter("nvidia/nemotron-3-super-120b-a12b:free"),
    schema,
    prompt: `You are an autonomous Stellar DeFi research agent. Answer the user's question with a comprehensive, multi-section research report based on the live market data provided.

User question: "${question}"
Live data: ${JSON.stringify(researchContext, null, 2)}

Write a thorough report:
- headline: punchy one-line summary of your findings
- verdict: overall market stance
- confidence: 0-1 confidence in your verdict
- sections: 3-5 sections covering market conditions, key findings, opportunities, risks
- actionItems: concrete steps the user could take
- caveats: important limitations or uncertainties`,
  })

  return Response.json({
    question,
    pair,
    ...object,
    dataSources: {
      signal: !!signal,
      orderbook: !!obAnalysis,
      arbitrage: !!arb,
      slippage: !!slippage,
    },
    timestamp: new Date().toISOString(),
  })
}

// x402-gated; MPP support deferred until stellar-mpp-sdk ships cryptographic verification
export const POST = withX402("0.020", coreHandler)
