// Agent-to-agent endpoint: other agents pay to get our live market decision
// Demonstrates both sides — we buy services (swap), we sell services (this)
import { withX402 } from "@/lib/x402"
import { getSignal } from "@/lib/inference/signal"
import { getOrderbook, parsePair } from "@/lib/horizon"
import { analyzeOrderbook } from "@/lib/inference/orderbook"
import { estimateSlippage } from "@/lib/inference/slippage"

export const dynamic = "force-dynamic"

export const GET = withX402("0.010", async (req: Request) => {
  const { searchParams } = new URL(req.url)
  const pair       = searchParams.get("pair")   ?? "XLM/USDC"
  const tradeAmt   = parseFloat(searchParams.get("amount") ?? "50")

  const assets = parsePair(pair)
  if (!assets) {
    return Response.json({ error: "unknown pair" }, { status: 400 })
  }

  const [signalResult, ob] = await Promise.all([
    getSignal(pair),
    getOrderbook(assets[0], assets[1]),
  ])

  const analysis = analyzeOrderbook(ob)
  const slippage  = estimateSlippage(ob, "buy", tradeAmt)

  // apply same decision logic as the autonomous agent
  const minConfidence = 0.65
  const maxRisk       = 55
  const minLiquidity  = 30

  let action: "buy" | "sell" | "hold" = "hold"
  let reason = signalResult.reason

  if (analysis.liquidityScore < minLiquidity) {
    reason = `liquidity too low (${analysis.liquidityScore.toFixed(0)}/100)`
  } else if (signalResult.confidence >= minConfidence) {
    if (signalResult.signal === "buy")  action = "buy"
    if (signalResult.signal === "sell") action = "sell"
  } else {
    reason = `confidence too low (${(signalResult.confidence * 100).toFixed(0)}%)`
  }

  return Response.json({
    pair,
    action,
    reason,
    signal: {
      direction:  signalResult.signal,
      confidence: signalResult.confidence,
      price:      signalResult.price,
      factors:    signalResult.keyFactors,
    },
    market: {
      liquidityScore: analysis.liquidityScore,
      spreadPct:      analysis.spreadPct,
      imbalance:      analysis.imbalance,
      estimatedSlippage: slippage.estimatedSlippagePct,
    },
    thresholds: { minConfidence, maxRisk, minLiquidity },
    timestamp: new Date().toISOString(),
    note: "This decision is what our autonomous agent is acting on. Pay 0.010 USDC via x402.",
  })
})
