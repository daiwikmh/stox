import { withX402 } from "@/lib/x402"
import { getBridgeQuote, getSupportedBridges, type BridgeChain } from "@/lib/bridge"

export const dynamic = "force-dynamic"

export const POST = withX402("0.002", async (req: Request) => {
  let body: { fromChain?: string; toChain?: string; token?: string; amount?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const fromChain = (body.fromChain ?? "STELLAR") as BridgeChain
  const toChain   = (body.toChain   ?? "ETH")     as BridgeChain
  const token     = body.token  ?? "USDC"
  const amount    = body.amount ?? "100"

  const supported = getSupportedBridges()
  if (!supported.chains.includes(fromChain) || !supported.chains.includes(toChain)) {
    return Response.json({
      error: `Unsupported chain. Supported: ${supported.chains.join(", ")}`,
    }, { status: 400 })
  }

  try {
    const quote = await getBridgeQuote(fromChain, toChain, token, amount)
    return Response.json({ quote, supported, timestamp: new Date().toISOString() })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
})
