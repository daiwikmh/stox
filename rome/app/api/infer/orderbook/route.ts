import { getOrderbook, parsePair } from "@/lib/horizon"
import { analyzeOrderbook } from "@/lib/inference/orderbook"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get("pair") ?? "XLM/USDC"
  const assets = parsePair(pair)
  if (!assets) return Response.json({ error: "Unknown pair" }, { status: 400 })
  try {
    const ob = await getOrderbook(assets[0], assets[1])
    const analysis = analyzeOrderbook(ob)
    return Response.json({ pair, ...analysis, timestamp: new Date().toISOString() })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
