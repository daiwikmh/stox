"use client"

import { useState } from "react"
import { SIDEBAR_SECTIONS } from "@/src/configs/dashboard"
import type { Tab } from "@/src/types/dashboard"

interface Props {
  tab: Tab
  setTab: (t: Tab) => void
  network: "testnet" | "mainnet"
  setNetwork: (n: "testnet" | "mainnet") => void
  publicKey: string | null
  onConnect: () => void
  onDisconnect: () => void
  connecting: boolean
}

export default function Sidebar({
  tab, setTab, network, setNetwork, publicKey, onConnect, onDisconnect, connecting,
}: Props) {
  const [showWarn, setShowWarn] = useState(false)
  const [showTg, setShowTg] = useState(false)

  return (
    <aside className="app-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-name">Stellar Superintelligence</div>
        <div className="sidebar-brand-sub">DeFi x AI x x402</div>
      </div>

      <div className="net-toggle">
        <button
          className={`net-tab${network === "testnet" ? " active-testnet" : ""}`}
          onClick={() => setNetwork("testnet")}
        >
          Testnet
        </button>
        <button
          className={`net-tab${network === "mainnet" ? " active-mainnet" : ""}`}
          onClick={() => { if (network !== "mainnet") setShowWarn(true); else setNetwork("mainnet") }}
        >
          Mainnet
        </button>
      </div>

      {showWarn && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="card" style={{ maxWidth: 340, width: "90%", borderColor: "var(--accent-red)" }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Switch to Mainnet?</div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 20, lineHeight: 1.6 }}>
              Real USDC will be charged for all execution calls. Transactions are irreversible.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost btn-sm" style={{ flex: 1 }} onClick={() => setShowWarn(false)}>Cancel</button>
              <button
                className="btn btn-sm"
                style={{ flex: 1, background: "var(--accent-red)", color: "#fff", border: "none" }}
                onClick={() => { setNetwork("mainnet"); setShowWarn(false) }}
              >
                Switch
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="sidebar-nav" style={{ marginTop: 16 }}>
        {SIDEBAR_SECTIONS.map((s) => (
          <div key={s.label} style={{ marginBottom: 8 }}>
            <div className="sidebar-section-label" style={{ marginTop: 12 }}>{s.label}</div>
            {s.items.map((item) => (
              <button
                key={item.id}
                className={`nav-item${tab === item.id ? " active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
                {item.price && <span className="nav-item-price">{item.price}</span>}
              </button>
            ))}
          </div>
        ))}
        <div style={{ marginTop: 24, paddingTop: 16, borderTop: "1px solid var(--border-subtle)" }}>
          <div className="sidebar-section-label">Links</div>
          <a href="/docs" className="nav-item" style={{ display: "flex", justifyContent: "space-between", textDecoration: "none" }}>
            <span>API Docs</span>
            <span style={{ fontSize: 10, color: "var(--text-muted)" }}>arrow</span>
          </a>
        </div>
      </nav>

      <div className="sidebar-bottom">
        <button
          className="btn btn-ghost btn-sm"
          style={{ width: "100%", justifyContent: "center", marginBottom: 8, fontSize: 12 }}
          onClick={() => setShowTg((v) => !v)}
        >
          Telegram Alerts
        </button>

        {showTg && (
          <div style={{ background: "var(--bg-surface-raised)", border: "1px solid var(--border-default)", borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 11, lineHeight: 1.7 }}>
            <div style={{ color: "var(--text-muted)", marginBottom: 8, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", fontSize: 10 }}>Setup</div>
            <div style={{ color: "var(--text-secondary)" }}>1. <a href="https://t.me/BotFather" target="_blank" rel="noreferrer" style={{ color: "var(--accent-cyan)" }}>@BotFather</a> create bot, copy token</div>
            <div style={{ color: "var(--text-secondary)" }}>2. <a href="https://t.me/userinfobot" target="_blank" rel="noreferrer" style={{ color: "var(--accent-cyan)" }}>@userinfobot</a> get chat ID</div>
            <div style={{ color: "var(--text-secondary)", marginTop: 8 }}>3. Add to <span className="mono">.env.local</span></div>
            <div className="code-block" style={{ fontSize: 10, marginTop: 6, padding: "8px 10px" }}>{`TELEGRAM_BOT_TOKEN=...\nTELEGRAM_CHAT_ID=...`}</div>
            <div style={{ color: "var(--text-muted)", marginTop: 8 }}>Alerts fire on every swap, trade, and bridge execution.</div>
          </div>
        )}

        {publicKey ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <div className="mono" style={{ fontSize: 11, color: "var(--accent-green)", padding: "4px 8px" }}>
              {publicKey.slice(0, 6)}...{publicKey.slice(-4)}
            </div>
            <button className="btn btn-ghost btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={onDisconnect}>
              Disconnect
            </button>
          </div>
        ) : (
          <button className="btn btn-orange btn-sm" style={{ width: "100%", justifyContent: "center" }} onClick={onConnect} disabled={connecting}>
            {connecting ? "Connecting..." : "Connect Wallet"}
          </button>
        )}
      </div>
    </aside>
  )
}
