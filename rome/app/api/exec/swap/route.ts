import { withX402 } from "@/lib/x402"
import { buildSwapXdr, estimateSwapOutput } from "@/lib/swap"
import { parsePair } from "@/lib/horizon"
import { sendTelegramAlert, formatSwapAlert } from "@/lib/telegram"

export const dynamic = "force-dynamic"

export const POST = withX402("0.003", async (req: Request) => {
  let body: {
    publicKey?: string
    fromAsset?: string
    toAsset?: string
    sendAmount?: string
    minReceive?: string
    network?: string
  }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { publicKey, fromAsset, toAsset, sendAmount, minReceive, network = "testnet" } = body

  if (!publicKey || !fromAsset || !toAsset || !sendAmount) {
    return Response.json({ error: "Missing required fields: publicKey, fromAsset, toAsset, sendAmount" }, { status: 400 })
  }

  const fromParsed = parsePair(`${fromAsset}/XLM`)?.[0] ?? null
  const toParsed = parsePair(`${toAsset}/XLM`)?.[0] ?? null

  if (!fromParsed || !toParsed) {
    return Response.json({ error: "Unknown asset. Supported: XLM, USDC" }, { status: 400 })
  }

  const minRec = minReceive ?? (
    (await estimateSwapOutput(fromParsed, toParsed, sendAmount, network)) ?? "0.0000001"
  )

  try {
    const result = await buildSwapXdr(publicKey, fromParsed, toParsed, sendAmount, minRec.toString(), network)

    // fire-and-forget Telegram alert
    void sendTelegramAlert({
      message: formatSwapAlert({ pair: `${fromAsset}/${toAsset}`, fromAsset, toAsset, sendAmount, network }),
    })

    return Response.json({
      ...result,
      instructions: "Sign xdr with Freighter signTransaction(xdr, { networkPassphrase: passphrase }) then submit to Horizon /transactions",
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
})
