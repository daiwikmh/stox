"use client"

import { useState } from "react"

interface Field {
  key: string
  label: string
  value: string
  setter: (v: string) => void
  placeholder: string
}

interface Props {
  title: string
  description: string
  path: string
  price: string
  fields: Field[]
  loading: boolean
  result: string | null
  resultErr: boolean
  walletConnected: boolean
  onCall: () => void
}

export default function ExecPanel({
  title, description, path, price, fields, loading, result, resultErr, walletConnected, onCall,
}: Props) {
  const [signing, setSigning] = useState(false)
  const [txHash, setTxHash]   = useState<string | null>(null)
  const [txErr, setTxErr]     = useState<string | null>(null)

  // parse xdr + passphrase out of result JSON if present
  let xdr: string | null = null
  let passphrase: string | null = null
  if (result && !resultErr) {
    try {
      const parsed = JSON.parse(result)
      if (parsed.xdr) { xdr = parsed.xdr; passphrase = parsed.passphrase ?? null }
    } catch {}
  }

  async function handleSignAndSubmit() {
    if (!xdr || !passphrase) return
    setSigning(true); setTxHash(null); setTxErr(null)
    try {
      const { signTransaction } = await import("@stellar/freighter-api")
      const result = await signTransaction(xdr, { networkPassphrase: passphrase })
      // freighter v6 returns { signedTxXdr } directly
      const signedXdr: string = (result as { signedTxXdr?: string }).signedTxXdr ?? (result as unknown as string)

      const network  = passphrase?.includes("Test") ? "testnet" : "mainnet"
      const horizon  = network === "mainnet"
        ? "https://horizon.stellar.org"
        : "https://horizon-testnet.stellar.org"

      const res = await fetch(`${horizon}/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `tx=${encodeURIComponent(signedXdr)}`,
      })
      const data = await res.json()
      if (data.hash) {
        setTxHash(data.hash)
      } else {
        setTxErr(data.extras?.result_codes?.transaction ?? JSON.stringify(data).slice(0, 120))
      }
    } catch (e) {
      setTxErr(String(e))
    } finally {
      setSigning(false)
    }
  }

  return (
    <div className="card card-glow">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{title}</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{description}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <span className="price-tag">{price} USDC via x402</span>
          {!walletConnected && <span style={{ fontSize: 10, color: "var(--text-muted)" }}>connect wallet to pay</span>}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, flexWrap: "wrap", marginBottom: 12 }}>
        {fields.map((f) => (
          <div key={f.key}>
            <label className="input-label">{f.label}</label>
            <input
              className="input"
              style={{ width: 140 }}
              value={f.value}
              onChange={(e) => f.setter(e.target.value)}
              placeholder={f.placeholder}
            />
          </div>
        ))}
        <button
          className={`btn btn-sm${walletConnected ? " btn-primary" : " btn-ghost"}`}
          onClick={onCall}
          disabled={loading || !walletConnected}
          style={{ alignSelf: "flex-end" }}
        >
          {loading ? "Building..." : walletConnected ? `Pay + ${title}` : "Wallet required"}
        </button>
      </div>

      <div className="mono" style={{ fontSize: 10, color: "var(--text-muted)", marginBottom: 10 }}>{path}</div>

      {result
        ? <pre className={`result-pane${resultErr ? " err" : ""}`}>{result}</pre>
        : (
          <div className="result-pane empty">
            {walletConnected
              ? "// XDR will appear here after payment"
              : "// connect wallet to use execution"}
          </div>
        )
      }

      {/* sign + submit — only shown when we have an XDR and no tx yet */}
      {xdr && !txHash && (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
          <button
            className="btn btn-sm btn-primary"
            onClick={handleSignAndSubmit}
            disabled={signing}
          >
            {signing ? "Signing..." : "Sign + Submit to Stellar"}
          </button>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
            sign with Freighter and broadcast on-chain
          </span>
        </div>
      )}

      {txHash && (
        <div style={{ marginTop: 10, padding: "8px 12px", background: "var(--accent-green-bg)", borderRadius: "var(--radius-sm)", fontSize: 12 }}>
          <span style={{ color: "var(--accent-green)" }}>tx confirmed</span>
          <span className="mono" style={{ marginLeft: 8, color: "var(--text-secondary)", fontSize: 11 }}>{txHash}</span>
        </div>
      )}

      {txErr && (
        <div style={{ marginTop: 10, padding: "8px 12px", background: "var(--accent-red-bg)", borderRadius: "var(--radius-sm)", fontSize: 12, color: "var(--accent-red)" }}>
          submit failed: {txErr}
        </div>
      )}
    </div>
  )
}
