export default function X402Page() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight gradient-text">x402 Protocol</h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          x402 is a pay-per-request HTTP payment standard built on HTTP 402.
          Clients receive a payment requirement, sign a Stellar USDC microtransaction,
          and retry the request. Settlement is on-chain via a facilitator.
          No subscriptions, no API keys, no accounts.
        </p>
      </header>

      <section id="flow" className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Payment Flow</h2>
        <div className="code-block">
          <code>{`Client                    Server                    Facilitator
  |                          |                            |
  |── POST /api/exec/swap ──►|                            |
  |◄─ 402 X-PAYMENT-REQUIRED─|                            |
  |                          |                            |
  | [sign Stellar USDC tx]   |                            |
  |                          |                            |
  |── POST + X-PAYMENT ──────►|                            |
  |                          |── verify(payload) ────────►|
  |                          |◄── { isValid: true } ──────|
  |                          |── settle(payload) ─────────►|
  |                          |◄── { success: true, tx } ──|
  |◄── 200 + result ──────────|                            |`}</code>
        </div>
      </section>

      <section id="response" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">402 Response</h2>
        <p className="text-sm text-text-secondary">
          When no valid payment is present, the server returns HTTP 402 with an{" "}
          <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">X-PAYMENT-REQUIRED</code> header containing a base64-encoded payment requirements object.
        </p>
        <div className="code-block">
          <code>{`HTTP/1.1 402 Payment Required
X-PAYMENT-REQUIRED: eyJ4NDAyVmVyc2lvbiI6Mi...

// decoded
{
  "x402Version": 2,
  "resource": {
    "url": "https://your-domain.com/api/exec/swap",
    "mimeType": "application/json"
  },
  "accepts": [{
    "scheme": "exact",
    "network": "stellar:testnet",
    "asset": "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA",
    "amount": "30000",       // 0.003 USDC in 7dp
    "payTo": "GXXXX...",
    "maxTimeoutSeconds": 300,
    "extra": {}
  }]
}`}</code>
        </div>
      </section>

      <section id="signing" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">@x402/fetch</h2>
        <p className="text-sm text-text-secondary">
          The official x402 client for Node.js. Wraps <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">fetch</code> to intercept 402 responses,
          sign the Stellar USDC transaction, and retry automatically.
        </p>
        <div className="code-block">
          <code>{`npm install @x402/fetch @x402/stellar`}</code>
        </div>
        <div className="code-block">
          <code>{`import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)

// every paid endpoint now works transparently
const { xdr } = await fetch402("/api/exec/swap", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    publicKey: "GXXXX...",
    fromAsset: "XLM",
    toAsset: "USDC",
    sendAmount: "100",
  }),
}).then(r => r.json())`}</code>
        </div>
      </section>

      <section id="success" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Successful Response</h2>
        <p className="text-sm text-text-secondary">
          After settlement the server returns 200 with the result and an{" "}
          <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">X-PAYMENT-RESPONSE</code> header containing the on-chain transaction hash.
        </p>
        <div className="code-block">
          <code>{`HTTP/1.1 200 OK
X-PAYMENT-RESPONSE: <stellar-transaction-hash>
Content-Type: application/json

{
  "xdr": "AAAAAgAAAA...",
  "passphrase": "Test SDF Network ; September 2015",
  "estimatedOutput": "9.9124",
  "fee": "100",
  "operations": 1
}`}</code>
        </div>
      </section>

      <section id="prices" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Endpoint Prices</h2>
        <table className="param-table">
          <thead>
            <tr><th>Endpoint</th><th>Price</th><th>Description</th></tr>
          </thead>
          <tbody>
            {[
              ["/api/exec/swap", "$0.003 USDC", "Build unsigned swap XDR"],
              ["/api/exec/trade", "$0.004 USDC", "Build unsigned limit order XDR"],
              ["/api/exec/bridge", "$0.002 USDC", "Cross-chain bridge quote"],
              ["/api/agent/research", "$0.020 USDC", "Full AI research report (x402 or MPP)"],
            ].map(([path, price, desc]) => (
              <tr key={path}>
                <td>{path}</td>
                <td><span className="tag tag-paid">{price}</span></td>
                <td className="text-text-secondary text-sm">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="testnet" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Testnet Setup</h2>
        <p className="text-sm text-text-secondary">
          Get testnet assets to call paid endpoints during development.
        </p>
        <div className="code-block">
          <code>{`# 1. Get testnet XLM from the faucet
https://laboratory.stellar.org/#account-creator

# 2. Testnet USDC issuer (for trustline)
GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5

# 3. x402 facilitator (default — no config needed)
https://x402.org/facilitator`}</code>
        </div>
      </section>
    </article>
  )
}
