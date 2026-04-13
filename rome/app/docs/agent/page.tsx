export default function AgentPage() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight gradient-text">
          Agent & Automation
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          Autonomous agents and LLM systems can discover, pay for, and consume every endpoint
          without human setup. Accepts x402 micropayments or MPP machine payments.
        </p>
      </header>

      {/* research */}
      <section id="research" className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Research Agent</h2>
          <span className="tag tag-paid">$0.020 USDC</span>
        </div>
        <p className="text-sm text-text-secondary">
          Full autonomous research report. Pulls signal + orderbook + arbitrage + slippage in parallel,
          then GPT-4o-mini synthesizes a structured report. Accepts <strong className="text-text-primary">x402</strong> or <strong className="text-text-primary">MPP</strong> payment headers.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Field</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>question</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Natural language research question</td></tr>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-optional">optional</span></td><td>Trading pair (default: XLM/USDC)</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`POST /api/agent/research
Content-Type: application/json
X-PAYMENT: <x402 or MPP payment header>

{
  "question": "Is XLM/USDC a good entry right now?",
  "pair": "XLM/USDC"
}

# response
{
  "headline": "Moderate buy bias — tight spread, bid pressure, low slippage",
  "verdict": "buy",
  "confidence": 0.76,
  "sections": [
    { "title": "Signal", "content": "AI model returns buy at 0.82 confidence..." },
    { "title": "Liquidity", "content": "Spread at 0.29%, liquidity score 72/100..." },
    { "title": "Arbitrage", "content": "1.88% arb via XLM→BTC→USDC detected..." }
  ],
  "actionItems": ["Consider entry below $0.102", "Set stop at $0.097"],
  "caveats": ["Testnet data — verify on mainnet before trading real funds"]
}`}</code>
        </div>
      </section>

      {/* marketplace */}
      <section id="marketplace" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Marketplace</h2>
        <p className="text-sm text-text-secondary">
          Two free discovery endpoints expose the full service catalog for agent auto-discovery,
          LLM tool definitions, and MCP server configuration.
        </p>
        <div className="code-block">
          <code>{`# minimal catalog — prices + params + auth requirements
GET /api/catalog

# full listings with code examples — designed for agent tooling
GET /api/market/listings`}</code>
        </div>
        <div className="code-block">
          <code>{`# agent auto-discovery pattern
const catalog = await fetch("/api/catalog").then(r => r.json())
// catalog.services → [{ path, price, asset, description, params }]

// pick cheapest relevant service
const signal = catalog.services.find(s => s.path.includes("signal"))
const swap   = catalog.services.find(s => s.path.includes("swap"))`}</code>
        </div>
      </section>

      {/* MPP */}
      <section id="mpp" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">MPP Protocol</h2>
        <p className="text-sm text-text-secondary">
          Machine Payments Protocol — an alternative to x402 for agent-to-agent flows.
          The <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">/api/agent/research</code> endpoint accepts either x402 or an <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">X-MPP-PAYMENT</code> header.
          Useful when the calling agent is already managing Stellar keypairs via stellar-mpp-sdk.
        </p>
        <div className="code-block">
          <code>{`npm install stellar-mpp-sdk

import { createMppClient } from "stellar-mpp-sdk"

const client = createMppClient({
  secretKey: process.env.STELLAR_SECRET,
  network: "testnet",
})

const res = await client.fetch("/api/agent/research", {
  method: "POST",
  body: JSON.stringify({ question: "XLM/USDC outlook?", pair: "XLM/USDC" }),
})
// client automatically attaches X-MPP-PAYMENT header`}</code>
        </div>
        <table className="param-table">
          <thead>
            <tr><th>Header</th><th>Value</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>X-MPP-PAYMENT</td><td>string</td><td>Base64-encoded MPP payment payload</td></tr>
            <tr><td>X-PAYMENT</td><td>string</td><td>x402 payment header (alternative)</td></tr>
          </tbody>
        </table>
      </section>

      {/* telegram */}
      <section id="telegram" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Telegram Alerts</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          The platform fires Telegram alerts for every successful swap, trade, and bridge execution.
          Setup takes two minutes — no code changes needed, just two env vars.
        </p>
        <div className="code-block">
          <code>{`# 1. Create bot
# Open @BotFather in Telegram → /newbot → copy the token

# 2. Get your chat ID
# Open @userinfobot → /start → copy the Id field

# 3. Add to .env.local
TELEGRAM_BOT_TOKEN=123456789:AAF...
TELEGRAM_CHAT_ID=987654321

# 4. Test the connection
GET /api/alerts/telegram?chatId=987654321`}</code>
        </div>
        <p className="text-sm text-text-secondary">
          You can also send custom alerts via the API:
        </p>
        <div className="code-block">
          <code>{`POST /api/alerts/telegram
Content-Type: application/json

{
  "chatId": "987654321",
  "message": "Custom alert from my agent",
  "parseMode": "HTML"
}`}</code>
        </div>
        <table className="param-table">
          <thead>
            <tr><th>Variable</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>TELEGRAM_BOT_TOKEN</td><td><span className="tag tag-required">required</span></td><td>Token from @BotFather</td></tr>
            <tr><td>TELEGRAM_CHAT_ID</td><td><span className="tag tag-optional">optional</span></td><td>Default chat ID — override per-call with chatId param</td></tr>
          </tbody>
        </table>
      </section>
    </article>
  )
}
