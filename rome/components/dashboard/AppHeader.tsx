"use client"

import { TAB_LABELS } from "@/src/configs/dashboard"
import type { Tab } from "@/src/types/dashboard"

interface Props {
  tab: Tab
  network: string
  publicKey: string | null
}

export default function AppHeader({ tab, network, publicKey }: Props) {
  return (
    <header className="app-header">
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-secondary)" }}>
        <span>Dashboard</span>
        <span style={{ color: "var(--border-default)" }}>/</span>
        <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{TAB_LABELS[tab]}</span>
      </div>
      <div className="status-row">
        <span className="status-live" />
        <span>x402 live</span>
        <span style={{ margin: "0 8px", color: "var(--border-default)" }}>|</span>
        <span className="mono" style={{ fontSize: 11, color: network === "mainnet" ? "var(--accent-green)" : "var(--accent-cyan)" }}>
          {network}
        </span>
        {publicKey && (
          <>
            <span style={{ margin: "0 8px", color: "var(--border-default)" }}>|</span>
            <span style={{ fontSize: 11, color: "var(--accent-green)" }}>wallet connected</span>
          </>
        )}
      </div>
    </header>
  )
}
