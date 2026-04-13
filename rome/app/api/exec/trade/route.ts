import { withX402 } from "@/lib/x402"
import { buildManageOfferXdr } from "@/lib/trade"
import { parsePair } from "@/lib/horizon"
import { sendTelegramAlert, formatTradeAlert } from "@/lib/telegram"

export const dynamic = "force-dynamic"

export const POST = withX402("0.004", async (req: Request) => {
  let body: {
    publicKey?: string
    selling?: string
    buying?: string
    amount?: string
    price?: string
    offerId?: number
    network?: string
  }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { publicKey, selling, buying, amount, price, offerId = 0, network = "testnet" } = body

  if (!publicKey || !selling || !buying || !amount || !price) {
    return Response.json({ error: "Missing required fields: publicKey, selling, buying, amount, price" }, { status: 400 })
  }

  const sellAsset = parsePair(`${selling}/XLM`)?.[0] ?? null
  const buyAsset = parsePair(`${buying}/XLM`)?.[0] ?? null

  if (!sellAsset || !buyAsset) {
    return Response.json({ error: "Unknown asset. Supported: XLM, USDC" }, { status: 400 })
  }

  try {
    const result = await buildManageOfferXdr(publicKey, sellAsset, buyAsset, amount, price, offerId, network)

    void sendTelegramAlert({
      message: formatTradeAlert({ selling, buying, amount, price, offerId, network }),
    })

    return Response.json({
      ...result,
      offerId,
      instructions: "Sign xdr with Freighter then submit to Horizon /transactions. offerId=0 creates a new offer.",
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
})
