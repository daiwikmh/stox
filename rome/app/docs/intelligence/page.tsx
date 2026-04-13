export default function IntelligencePage() {
  return (
    <article className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight gradient-text">
          Intelligence Endpoints
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed">
          Six free endpoints powered by GPT-4o-mini via OpenRouter. No auth, no API key,
          no x402 header — just fetch. All endpoints accept a <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">pair</code> query parameter in the form <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">BASE/QUOTE</code> (e.g. <code className="text-xs bg-bg-secondary px-1.5 py-0.5 rounded text-text-primary">XLM/USDC</code>).
        </p>
      </header>

      {/* signal */}
      <section id="signal" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Signal</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          AI buy / sell / hold signal with a confidence score and key market factors.
          Pulls live orderbook data from Stellar Horizon and feeds it to GPT-4o-mini.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Trading pair, e.g. XLM/USDC</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/signal?pair=XLM/USDC

# response
{
  "signal": "buy",
  "confidence": 0.82,
  "reason": "Bid-side imbalance and rising volume suggest short-term upward pressure.",
  "keyFactors": ["spread tightening", "bid wall at 0.098", "+3.2% trend"],
  "pair": "XLM/USDC",
  "price": 0.1012,
  "timestamp": "2026-04-07T12:00:00.000Z"
}`}</code>
        </div>
      </section>

      {/* orderbook */}
      <section id="orderbook" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Orderbook</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          Depth analysis of the Stellar SDEX orderbook: spread, bid/ask imbalance,
          detected walls, and a 0-100 liquidity score.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Trading pair</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/orderbook?pair=XLM/USDC

# response
{
  "pair": "XLM/USDC",
  "price": 0.1012,
  "spread": 0.0003,
  "spreadPct": 0.297,
  "imbalance": 0.14,
  "liquidityScore": 72,
  "bidWalls": [{ "price": 0.098, "amount": 45000 }],
  "askWalls": [],
  "analysis": "Healthy liquidity. Slight bid-side pressure..."
}`}</code>
        </div>
      </section>

      {/* arbitrage */}
      <section id="arbitrage" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Arbitrage</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          Cross-path arbitrage detection on Stellar SDEX. Compares direct pair vs.
          routed paths through intermediate assets (XLM, BTC, ETH) to find price discrepancies.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Trading pair to analyse</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/arbitrage?pair=XLM/USDC

# response
{
  "pair": "XLM/USDC",
  "opportunities": [
    {
      "path": ["XLM", "BTC", "USDC"],
      "directRate": 0.1012,
      "routedRate": 0.1031,
      "profitPct": 1.88,
      "viable": true
    }
  ],
  "bestOpportunity": { ... },
  "analysis": "A 1.88% arbitrage exists via XLM→BTC→USDC..."
}`}</code>
        </div>
      </section>

      {/* slippage */}
      <section id="slippage" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Slippage</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          Estimates slippage and fill price for a given order size by walking the
          Stellar SDEX orderbook. Returns expected fill price, slippage bps, and market impact.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Trading pair</td></tr>
            <tr><td>side</td><td>buy | sell</td><td><span className="tag tag-required">required</span></td><td>Order direction</td></tr>
            <tr><td>amount</td><td>number</td><td><span className="tag tag-required">required</span></td><td>Order size in base asset</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/slippage?pair=XLM/USDC&side=buy&amount=1000

# response
{
  "pair": "XLM/USDC",
  "side": "buy",
  "amount": 1000,
  "midPrice": 0.1012,
  "expectedFill": 0.1018,
  "slippagePct": 0.59,
  "slippageBps": 59,
  "marketImpact": "low",
  "analysis": "A 1000 XLM buy should fill with ~0.59% slippage..."
}`}</code>
        </div>
      </section>

      {/* risk */}
      <section id="risk" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Risk Score</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          Composite risk score 0-100 combining liquidity depth, slippage estimate, and
          AI signal confidence. Higher score = higher risk.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>pair</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Trading pair</td></tr>
            <tr><td>side</td><td>buy | sell</td><td><span className="tag tag-required">required</span></td><td>Order direction</td></tr>
            <tr><td>amount</td><td>number</td><td><span className="tag tag-required">required</span></td><td>Order size</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/risk?pair=XLM/USDC&side=buy&amount=1000

# response
{
  "pair": "XLM/USDC",
  "side": "buy",
  "amount": 1000,
  "riskScore": 23,
  "riskLevel": "low",
  "components": {
    "liquidityRisk": 15,
    "slippageRisk": 30,
    "signalRisk": 18
  },
  "summary": "Low risk. Adequate liquidity, minimal slippage expected...",
  "recommendation": "Proceed with normal position sizing."
}`}</code>
        </div>
      </section>

      {/* portfolio */}
      <section id="portfolio" className="flex flex-col gap-4 border-t border-border-dim pt-8">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-semibold text-neon-cyan glow-cyan">Portfolio</h2>
          <span className="tag tag-free">free</span>
        </div>
        <p className="text-sm text-text-secondary">
          AI portfolio analysis for a Stellar account. Pulls balances, open offers, and
          recent trade history from Horizon, then synthesizes a full report.
        </p>
        <table className="param-table">
          <thead>
            <tr><th>Param</th><th>Type</th><th>Required</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td>account</td><td>string</td><td><span className="tag tag-required">required</span></td><td>Stellar public key (G...)</td></tr>
          </tbody>
        </table>
        <div className="code-block">
          <code>{`GET /api/infer/portfolio?account=GXXXX...

# response
{
  "account": "GXXXX...",
  "balances": [
    { "asset": "XLM", "balance": "1250.0000000" },
    { "asset": "USDC", "balance": "45.2300000" }
  ],
  "openOffers": 2,
  "recentTrades": 8,
  "analysis": {
    "summary": "Balanced portfolio with 96% XLM exposure...",
    "strengths": ["Diversified across 2 assets"],
    "risks": ["High XLM concentration"],
    "suggestions": ["Consider hedging 20% into USDC stable"]
  }
}`}</code>
        </div>
      </section>
    </article>
  )
}
