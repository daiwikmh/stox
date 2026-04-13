import { getOrderbook, parsePair } from "@/lib/horizon"
import { estimateSlippage } from "@/lib/inference/slippage"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get("pair") ?? "XLM/USDC"
  const side = (searchParams.get("side") ?? "buy") as "buy" | "sell"
  const amount = parseFloat(searchParams.get("amount") ?? "1000")
  const assets = parsePair(pair)
  if (!assets) return Response.json({ error: "Unknown pair" }, { status: 400 })
  try {
    const ob = await getOrderbook(assets[0], assets[1])
    const result = estimateSlippage(ob, side, amount)
    return Response.json({ pair, ...result, timestamp: new Date().toISOString() })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
