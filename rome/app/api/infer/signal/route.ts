import { getSignal } from "@/lib/inference/signal"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const pair = searchParams.get("pair") ?? "XLM/USDC"
  try {
    const result = await getSignal(pair)
    return Response.json(result)
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
