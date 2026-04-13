export default function DocsPage() {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight gradient-text">
          Getting Started
        </h1>
        <p className="text-text-secondary leading-relaxed">
          Stellar Superintelligence is a full-stack DeFi platform on Stellar SDEX.
          Free AI intelligence for every trading pair. Paid execution via the x402 protocol —
          agents and clients pay fractions of a cent in USDC per call. No API keys. No subscriptions.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Architecture</h2>
        <p className="text-sm text-text-secondary">
          The platform is split into two layers. Intelligence is free — call it from any HTTP client.
          Execution is gated by x402 micropayments and returns unsigned Stellar XDRs for client-side signing.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Layer</th><th>Endpoints</th><th>Cost</th><th>Auth</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Intelligence</td>
              <td>signal, orderbook, arbitrage, slippage, risk, portfolio</td>
              <td><span className="tag tag-free">free</span></td>
              <td>none</td>
            </tr>
            <tr>
              <td>Execution</td>
              <td>exec/swap, exec/trade, exec/bridge</td>
              <td><span className="tag tag-paid">x402 USDC</span></td>
              <td>x402 header</td>
            </tr>
            <tr>
              <td>Agent</td>
              <td>agent/research</td>
              <td><span className="tag tag-paid">$0.020 USDC</span></td>
              <td>x402 or MPP</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Prerequisites</h2>
        <p className="text-sm text-text-secondary">
          A funded Stellar wallet with testnet USDC to call paid endpoints.
          Free intelligence endpoints require no auth.
        </p>
        <div className="code-block">
          <code>{`# get testnet XLM from the faucet
https://laboratory.stellar.org/#account-creator

# testnet USDC issuer
GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5`}</code>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Quick Start — Free Intelligence</h2>
        <p className="text-sm text-text-secondary">
          Intelligence endpoints need no setup — just fetch.
        </p>
        <div className="code-block">
          <code>{`# trading signal
curl /api/infer/signal?pair=XLM/USDC

# orderbook depth
curl /api/infer/orderbook?pair=XLM/USDC

# arbitrage detection
curl /api/infer/arbitrage?pair=XLM/USDC

# slippage estimate
curl "/api/infer/slippage?pair=XLM/USDC&side=buy&amount=1000"

# risk score
curl "/api/infer/risk?pair=XLM/USDC&side=buy&amount=1000"

# portfolio analysis
curl "/api/infer/portfolio?account=GXXXX..."`}</code>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Quick Start — Paid Execution</h2>
        <p className="text-sm text-text-secondary">
          Execution endpoints require an x402-capable client. The response is an unsigned Stellar XDR —
          sign with Freighter (browser) or the Stellar SDK (server), then submit to Horizon.
        </p>
        <div className="code-block">
          <code>{`npm install @x402/fetch @x402/stellar

import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)

// swap — x402 pays for the XDR build
const { xdr, passphrase } = await fetch402("/api/exec/swap", {
  method: "POST",
  body: JSON.stringify({
    publicKey: "GXXXX...",
    fromAsset: "XLM",
    toAsset: "USDC",
    sendAmount: "100",
  }),
}).then(r => r.json())

// sign and submit (server-side example)
import { TransactionBuilder } from "@stellar/stellar-sdk"
const tx = TransactionBuilder.fromXDR(xdr, passphrase)
const signed = tx.sign(keypair)
await fetch("https://horizon-testnet.stellar.org/transactions", {
  method: "POST",
  body: new URLSearchParams({ tx: signed.toXDR() }),
})`}</code>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Environment Variables</h2>
        <table className="param-table">
          <thead>
            <tr><th>Variable</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            {[
              ["OPENROUTER_API_KEY", "required", "OpenRouter key for AI inference (GPT-4o-mini via OpenRouter)"],
              ["X402_PAY_TO", "required", "Stellar address that receives all x402 micropayments"],
              ["X402_FACILITATOR_URL", "optional", "x402 facilitator URL — defaults to https://x402.org/facilitator"],
              ["NEXT_PUBLIC_NETWORK", "optional", "testnet (default) or mainnet — controls Horizon + USDC addresses"],
              ["TELEGRAM_BOT_TOKEN", "optional", "Telegram bot token from @BotFather for execution alerts"],
              ["TELEGRAM_CHAT_ID", "optional", "Default Telegram chat ID — get from @userinfobot"],
            ].map(([k, r, d]) => (
              <tr key={k}>
                <td>{k}</td>
                <td><span className={`tag ${r === "required" ? "tag-required" : "tag-optional"}`}>{r}</span></td>
                <td className="text-text-secondary text-sm">{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Discovery</h2>
        <p className="text-sm text-text-secondary">
          Two free endpoints expose the full catalog for agent auto-discovery:
        </p>
        <div className="code-block">
          <code>{`# minimal catalog (prices + params)
GET /api/catalog

# full listings with example code — designed for agent tooling
GET /api/market/listings`}</code>
        </div>
      </section>
    </article>
  )
}
