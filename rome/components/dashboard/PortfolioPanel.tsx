"use client"

interface Props {
  loading: boolean
  result: string | null
  resultErr: boolean
  account: string
  setAccount: (v: string) => void
  network: string
  onCall: () => void
}

export default function PortfolioPanel({
  loading, result, resultErr, account, setAccount, onCall,
}: Props) {
  return (
    <div className="card">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Portfolio</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
            AI analysis of balances, open offers, and trade history for any Stellar account
          </div>
        </div>
        <span className="badge badge-green">Free</span>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, marginBottom: 12 }}>
        <div style={{ flex: 1 }}>
          <label className="input-label">Stellar Address</label>
          <input
            className="input"
            style={{ width: "100%" }}
            value={account}
            onChange={(e) => setAccount(e.target.value)}
            placeholder="GXXXX..."
          />
        </div>
        <button className="btn btn-primary btn-sm" onClick={onCall} disabled={loading || !account} style={{ alignSelf: "flex-end" }}>
          {loading ? "Analysing..." : "Analyse"}
        </button>
      </div>
      <div className="mono" style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 10 }}>/api/infer/portfolio</div>
      {result
        ? <pre className={`result-pane${resultErr ? " err" : ""}`}>{result}</pre>
        : <div className="result-pane empty">// portfolio analysis will appear here</div>
      }
    </div>
  )
}
