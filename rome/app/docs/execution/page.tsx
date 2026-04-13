export default function ExecutionPage() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight gradient-text">
          Execution Endpoints
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          Three x402-gated endpoints that build unsigned Stellar XDRs.
          The server never holds private keys — it returns an XDR you sign client-side
          with Freighter (browser) or the Stellar SDK (server), then submit to Horizon yourself.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">XDR Pattern</h2>
        <p className="text-sm text-text-secondary">
          Every execution endpoint returns the same envelope. Sign it and submit independently.
        </p>
        <div className="code-block">
          <code>{`// response shape (all exec endpoints)
{
  "xdr": "AAAAAgAAAA...",          // unsigned transaction XDR
  "passphrase": "Test SDF Network ; September 2015",
  "fee": "100",
  "operations": 1
}

// browser — sign with Freighter
import { signTransaction } from "@stellar/freighter-api"
const { signedXDR } = await signTransaction(xdr, { networkPassphrase: passphrase })

// submit to Horizon
await fetch("https://horizon-testnet.stellar.org/transactions", {
  method: "POST",
  body: new URLSearchParams({ tx: signedXDR }),
})`}</code>
        </div>
      </section>

      {/* swap */}
      <section id="swap" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Swap</h2>
          <span className="tag tag-paid">$0.003 USDC</span>
        </div>
        <p className="text-sm text-text-secondary">
          Builds an unsigned path-payment XDR for swapping any Stellar asset pair via SDEX.
          Automatically finds the best path through Horizon.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Field</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>publicKey</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Source account public key</td></tr>
            <tr><td>fromAsset</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Asset to sell (e.g. XLM)</td></tr>
            <tr><td>toAsset</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Asset to receive (e.g. USDC)</td></tr>
            <tr><td>sendAmount</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Amount to send</td></tr>
            <tr><td>minReceive</td><td>string</td><td><span className="tag tag-optional">optional</span></td><td>Minimum to receive (auto: 0.5% slippage)</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`POST /api/exec/swap
Content-Type: application/json
X-PAYMENT: <x402 payment header>

{
  "publicKey": "GXXXX...",
  "fromAsset": "XLM",
  "toAsset": "USDC",
  "sendAmount": "100",
  "minReceive": "9.8"
}

# response
{
  "xdr": "AAAAAgAAAA...",
  "passphrase": "Test SDF Network ; September 2015",
  "estimatedOutput": "9.9124",
  "fee": "100",
  "operations": 1
}`}</code>
        </div>
      </section>

      {/* trade */}
      <section id="trade" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Trading</h2>
          <span className="tag tag-paid">$0.004 USDC</span>
        </div>
        <p className="text-sm text-text-secondary">
          Builds an unsigned <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">manage_sell_offer</code> XDR for placing or modifying limit orders on SDEX.
          Set <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">offerId</code> to <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">0</code> to create a new offer, or to an existing offer ID to modify/cancel it.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Field</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>publicKey</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Account public key</td></tr>
            <tr><td>selling</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Asset to sell (e.g. XLM)</td></tr>
            <tr><td>buying</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Asset to buy (e.g. USDC)</td></tr>
            <tr><td>amount</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Amount to sell</td></tr>
            <tr><td>price</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Limit price (selling/buying ratio)</td></tr>
            <tr><td>offerId</td><td>string</td><td><span className="tag tag-optional">optional</span></td><td>0 = new offer, existing ID = modify/cancel</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`POST /api/exec/trade
Content-Type: application/json
X-PAYMENT: <x402 payment header>

{
  "publicKey": "GXXXX...",
  "selling": "XLM",
  "buying": "USDC",
  "amount": "1000",
  "price": "0.12",
  "offerId": "0"
}

# response
{
  "xdr": "AAAAAgAAAA...",
  "passphrase": "Test SDF Network ; September 2015",
  "offerId": 0,
  "fee": "100"
}`}</code>
        </div>
      </section>

      {/* bridge */}
      <section id="bridge" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Bridge</h2>
          <span className="tag tag-paid">$0.002 USDC</span>
        </div>
        <p className="text-sm text-text-secondary">
          Cross-chain bridge quote via Allbridge. Returns estimated fees and receive amount
          for bridging USDC between Stellar and EVM chains. Actual bridge execution
          goes through Allbridge&apos;s frontend or SDK — this endpoint provides the quote.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>fromChain</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Source chain: STELLAR, ETH, BSC, POL, ARB, SOL</td></tr>
            <tr><td>toChain</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Destination chain</td></tr>
            <tr><td>token</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Token to bridge (e.g. USDC)</td></tr>
            <tr><td>amount</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Amount to bridge</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/exec/bridge?fromChain=STELLAR&toChain=ETH&token=USDC&amount=100
X-PAYMENT: <x402 payment header>

# response
{
  "fromChain": "STELLAR",
  "toChain": "ETH",
  "token": "USDC",
  "sendAmount": "100",
  "receiveAmount": "99.35",
  "fee": "0.65",
  "feePct": 0.65,
  "provider": "Allbridge",
  "estimatedTime": "2-5 minutes"
}`}</code>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-sm text-text-secondary">Supported chains:</p>
          <div className="flex gap-2 flex-wrap">
            {["STELLAR", "ETH", "BSC", "POL", "ARB", "SOL"].map((c) => (
              <code key={c} className="text-xs bg-bg-secondary px-2 py-1 rounded text-text-primary border border-border-dim">{c}</code>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">x402 Client Setup</h2>
        <p className="text-sm text-text-secondary">
          Use <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">@x402/fetch</code> to handle payment automatically in server-side or agent contexts.
        </p>
        <div className="code-block">
          <code>{`npm install @x402/fetch @x402/stellar

import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)

const { xdr, passphrase } = await fetch402("/api/exec/swap", {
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
    </article>
  )
}
