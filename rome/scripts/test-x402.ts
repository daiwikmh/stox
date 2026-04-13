// full end-to-end: client calls server, server verifies+settles via facilitator
async function main() {
  const { config: dotenvConfig } = await import("dotenv")
  dotenvConfig({ path: ".env.local" })

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  const { createEd25519Signer, USDC_TESTNET_ADDRESS } = await import("@x402/stellar")
  const { ExactStellarScheme } = await import("@x402/stellar/exact/client")
  const { x402Client } = await import("@x402/core/client")
  const { wrapFetchWithPayment } = await import("@x402/fetch")

  const secret = process.env.STELLAR_PRIVATE_KEY!
  const signer = await createEd25519Signer(secret)
  console.log("Agent payer:", signer.address)

  const scheme = new ExactStellarScheme(signer)
  const client = new x402Client().register("stellar:testnet", scheme)
  const fetch402 = wrapFetchWithPayment(fetch, client)

  // test against the autonomous agent endpoint which is x402-gated ($0.010)
  const url = `${baseUrl}/api/agent/autonomous`
  console.log("Calling x402-gated endpoint:", url)
  const res = await fetch402(url)
  console.log("Status:", res.status)
  console.log("Payment-Response header:", res.headers.get("PAYMENT-RESPONSE") ?? res.headers.get("X-PAYMENT-RESPONSE") ?? "not set")
  const text = await res.text()
  console.log("Body:", text.substring(0, 400))
}

main().catch(e => { console.error(e.message); process.exit(1) })
