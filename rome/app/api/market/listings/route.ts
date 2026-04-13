import { SERVICES, SITE, NETWORK } from "@/lib/config"

export const dynamic = "force-dynamic"

const EXAMPLES: Record<string, string> = {
  "/api/infer/signal": `import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"
const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)
const res = await fetch402("/api/infer/signal?pair=XLM/USDC")
const { signal, confidence, reason } = await res.json()`,

  "/api/infer/arbitrage": `const res = await fetch402("/api/infer/arbitrage?pair=XLM/USDC")
const { opportunities, bestPath, analysis } = await res.json()`,

  "/api/exec/swap": `const res = await fetch402("/api/exec/swap", {
  method: "POST",
  body: JSON.stringify({ publicKey, fromAsset: "XLM", toAsset: "USDC", sendAmount: "100", minReceive: "10" }),
})
const { xdr, passphrase } = await res.json()
// sign with Freighter then submit to Horizon`,

  "/api/exec/trade": `const res = await fetch402("/api/exec/trade", {
  method: "POST",
  body: JSON.stringify({ publicKey, selling: "XLM", buying: "USDC", amount: "1000", price: "0.12", offerId: 0 }),
})
const { xdr } = await res.json()`,

  "/api/agent/research": `const res = await fetch402("/api/agent/research", {
  method: "POST",
  body: JSON.stringify({ question: "Is XLM/USDC a good buy?", pair: "XLM/USDC" }),
})
const { headline, verdict, sections, actionItems } = await res.json()`,
}

export function GET() {
  const listings = SERVICES.map((svc) => ({
    ...svc,
    free: svc.price === "0",
    example: EXAMPLES[svc.path] ?? null,
  }))

  return Response.json({
    platform: SITE.name,
    protocol: "x402",
    mpp: "stellar-mpp-sdk (agent/research accepts X-MPP-PAYMENT)",
    network: NETWORK,
    totalServices: SERVICES.length,
    paidServices: SERVICES.filter((s) => s.price !== "0").length,
    freeServices: SERVICES.filter((s) => s.price === "0").length,
    listings,
    quickstart: {
      install: "npm install @x402/fetch @x402/stellar",
      init: `import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"
const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)`,
    },
  })
}
