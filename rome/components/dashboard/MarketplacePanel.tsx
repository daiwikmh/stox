"use client"

import { useState, useEffect } from "react"
import { SERVICES } from "@/lib/config"

export default function MarketplacePanel() {
  const [listings, setListings] = useState<Array<{ path: string; price: string; description: string; example?: string }> | null>(null)

  useEffect(() => {
    fetch("/api/market/listings")
      .then((r) => r.json())
      .then((d) => setListings(d.listings ?? null))
      .catch(() => {})
  }, [])

  const execServices = SERVICES.filter((s) => s.category === "execution" || s.category === "agent")
  const items = listings ?? execServices

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {items.map((svc) => (
          <div key={svc.path} className="card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
              <div className="mono" style={{ fontSize: 11, color: "var(--accent-primary)" }}>{svc.path}</div>
              {svc.price === "0"
                ? <span style={{ fontSize: 9, color: "var(--text-muted)" }}>free</span>
                : <span className="price-tag" style={{ fontSize: 10 }}>${svc.price}</span>
              }
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>{svc.description}</div>
            {"example" in svc && (svc as { example?: string }).example && (
              <div className="code-block" style={{ fontSize: 10 }}>{(svc as { example: string }).example}</div>
            )}
          </div>
        ))}
      </div>
      <div className="card" style={{ borderStyle: "dashed", borderColor: "var(--border-subtle)" }}>
        <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8 }}>
          Free intelligence endpoints (signal, orderbook, arbitrage, slippage, risk, portfolio) are in the API docs.
        </div>
        <a href="/docs/intelligence" style={{ fontSize: 12, color: "var(--accent-primary)", textDecoration: "none" }}>
          View Intelligence Docs
        </a>
      </div>
    </div>
  )
}
