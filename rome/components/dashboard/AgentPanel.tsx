"use client"

interface Props {
  loading: boolean
  result: string | null
  resultErr: boolean
  walletConnected: boolean
  question: string
  setQuestion: (v: string) => void
  pair: string
  setPair: (v: string) => void
  onCall: () => void
}

export default function AgentPanel({
  loading, result, resultErr, walletConnected, question, setQuestion, pair, setPair, onCall,
}: Props) {
  return (
    <div className="card card-glow">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Research Agent</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            Pulls signal + orderbook + arbitrage + slippage in parallel, then synthesizes a full report
          </div>
        </div>
        <span className="price-tag">$0.020 USDC via x402</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
        <div>
          <label className="input-label">Research question</label>
          <textarea
            className="input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Is XLM/USDC a good entry right now? What arbitrage opportunities exist?"
            style={{ minHeight: 72, resize: "vertical" }}
          />
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label className="input-label">Pair (optional)</label>
            <input className="input" value={pair} onChange={(e) => setPair(e.target.value)} placeholder="XLM/USDC" />
          </div>
          <button
            className={`btn btn-sm${walletConnected ? " btn-primary" : " btn-ghost"}`}
            onClick={onCall}
            disabled={loading || !walletConnected || !question}
            style={{ alignSelf: "flex-end", minWidth: 140 }}
          >
            {loading ? "Researching..." : walletConnected ? "Pay + Research" : "Wallet required"}
          </button>
        </div>
      </div>
      {result
        ? <pre className={`result-pane${resultErr ? " err" : ""}`}>{result}</pre>
        : <div className="result-pane empty">// multi-step research report will appear here</div>
      }
    </div>
  )
}
