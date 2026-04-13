import { HTTPFacilitatorClient } from "@x402/core/server"
import { encodePaymentRequiredHeader, decodePaymentSignatureHeader } from "@x402/core/http"
import { USDC_TESTNET_ADDRESS, USDC_PUBNET_ADDRESS, convertToTokenAmount } from "@x402/stellar"
import type { PaymentRequired, PaymentRequirements } from "@x402/core/types"

const isMainnet = process.env.NEXT_PUBLIC_NETWORK === "mainnet"
const network = isMainnet ? "stellar:pubnet" : ("stellar:testnet" as const)
const usdcAsset = isMainnet ? USDC_PUBNET_ADDRESS : USDC_TESTNET_ADDRESS
const facilitatorUrl = process.env.X402_FACILITATOR_URL ?? "https://x402.org/facilitator"
const payTo = process.env.X402_PAY_TO ?? ""

const facilitator = new HTTPFacilitatorClient({ url: facilitatorUrl })

function buildRequirements(priceUsd: string, url: string): PaymentRequirements {
  return {
    scheme: "exact",
    network,
    asset: usdcAsset,
    amount: convertToTokenAmount(priceUsd),
    payTo,
    maxTimeoutSeconds: 300,
    extra: { areFeesSponsored: true },
  }
}

function build402(priceUsd: string, url: string): Response {
  const reqs = buildRequirements(priceUsd, url)
  const paymentRequired: PaymentRequired = {
    x402Version: 2,
    resource: { url, mimeType: "application/json" },
    accepts: [reqs],
  }
  const encoded = encodePaymentRequiredHeader(paymentRequired)
  return new Response(JSON.stringify({ error: "Payment Required", x402Version: 2 }), {
    status: 402,
    headers: {
      "Content-Type": "application/json",
      "PAYMENT-REQUIRED": encoded,
    },
  })
}

type Handler = (req: Request) => Promise<Response>

export function withX402(priceUsd: string, handler: Handler): Handler {
  return async (req: Request): Promise<Response> => {
    const paymentHeader = req.headers.get("PAYMENT-SIGNATURE") ?? req.headers.get("X-PAYMENT")

    if (!paymentHeader) {
      return build402(priceUsd, req.url)
    }

    let payload
    try {
      payload = decodePaymentSignatureHeader(paymentHeader)
    } catch {
      return Response.json({ error: "Malformed payment header" }, { status: 402 })
    }

    const requirements = buildRequirements(priceUsd, req.url)

    const verified = await facilitator.verify(payload, requirements)
    if (!verified.isValid) {
      return Response.json({ error: "Payment invalid", reason: verified.invalidReason }, { status: 402 })
    }

    const settled = await facilitator.settle(payload, requirements)
    if (!settled.success) {
      return Response.json({ error: "Settlement failed", reason: settled.errorReason }, { status: 402 })
    }

    const response = await handler(req)
    // attach settlement header so client can verify
    const headers = new Headers(response.headers)
    headers.set("PAYMENT-RESPONSE", settled.transaction ?? "")
    return new Response(response.body, { status: response.status, headers })
  }
}
