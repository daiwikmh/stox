import { detectArbitrage } from "@/lib/inference/arbitrage"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get("pair") ?? "XLM/USDC"
  try {
    const result = await detectArbitrage(pair)
    return Response.json(result)
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
