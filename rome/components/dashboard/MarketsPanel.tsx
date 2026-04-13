"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { tradingPairs, type TradingPair } from "@/lib/tradingPairs"
import { fmtPrice, fmtChange } from "@/src/utils/format"
import type { PairPrice } from "@/src/types/dashboard"

const TradingViewChart = dynamic(() => import("@/components/TradingViewChart"), { ssr: false })

export default function MarketsPanel() {
  const [prices, setPrices] = useState<Map<string, PairPrice>>(new Map())
  const [selected, setSelected] = useState<TradingPair>(tradingPairs[0])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "crypto" | "stock">("all")

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/markets/prices")
        if (!res.ok) return
        const data = await res.json()
        const map = new Map<string, PairPrice>()
        for (const p of data.prices ?? []) map.set(p.symbol, p)
        setPrices(map)
      } catch {}
      finally { setLoading(false) }
    }
    load()
    const id = setInterval(load, 120_000)
    return () => clearInterval(id)
  }, [])

  const visible = filter === "all" ? tradingPairs : tradingPairs.filter((p) => p.category === filter)

  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16, alignItems: "start" }}>
      {/* pair list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 0, border: "1px solid var(--border-default)", borderRadius: 10, overflow: "hidden", background: "var(--bg-surface)" }}>
        <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--border-subtle)", display: "flex", gap: 6 }}>
          {(["all", "crypto", "stock"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                fontSize: 10, padding: "3px 10px", borderRadius: 99, border: "1px solid",
                borderColor: filter === f ? "var(--accent-primary)" : "var(--border-default)",
                background: filter === f ? "var(--accent-primary-glow)" : "transparent",
                color: filter === f ? "var(--accent-primary)" : "var(--text-muted)",
                cursor: "pointer", textTransform: "capitalize", letterSpacing: "0.05em",
              }}
            >
              {f}
            </button>
          ))}
        </div>
        {visible.map((pair) => {
          const p = prices.get(pair.symbol)
          const isSelected = selected.symbol === pair.symbol
          const change = p?.change24h ?? null
          return (
            <button
              key={pair.symbol}
              onClick={() => setSelected(pair)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "10px 12px", borderBottom: "1px solid var(--border-subtle)",
                background: isSelected ? "var(--bg-surface-raised)" : "transparent",
                borderLeft: isSelected ? "2px solid var(--accent-primary)" : "2px solid transparent",
                cursor: "pointer", textAlign: "left", width: "100%",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{pair.symbol}</span>
                <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{pair.category === "crypto" ? "crypto" : "stock"}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
                <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>
                  {loading ? "..." : fmtPrice(p?.price ?? null)}
                </span>
                <span style={{ fontSize: 10, fontFamily: "var(--font-mono)", color: change === null ? "var(--text-muted)" : change >= 0 ? "var(--accent-green)" : "var(--accent-red)" }}>
                  {loading ? "" : fmtChange(change)}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* chart + info */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--text-primary)" }}>{selected.symbol}</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>via TradingView · {selected.category === "crypto" ? "Binance" : "NASDAQ"}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
            <span style={{ fontSize: 22, fontWeight: 700, fontFamily: "var(--font-mono)" }}>
              {fmtPrice(prices.get(selected.symbol)?.price ?? null)}
            </span>
            {(() => {
              const c = prices.get(selected.symbol)?.change24h ?? null
              return (
                <span style={{ fontSize: 13, color: c === null ? "var(--text-muted)" : c >= 0 ? "var(--accent-green)" : "var(--accent-red)", fontFamily: "var(--font-mono)" }}>
                  {fmtChange(c)} 24h
                </span>
              )
            })()}
          </div>
        </div>

        <TradingViewChart tvSymbol={selected.tvSymbol} height={600} />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {[
            { label: "Symbol", value: selected.tvSymbol },
            { label: "Category", value: selected.category === "crypto" ? "Crypto" : "Tokenized Stock" },
            { label: "Volume 24h", value: (() => { const v = prices.get(selected.symbol)?.volume24h; return v ? `$${(v / 1e6).toFixed(1)}M` : "—" })() },
          ].map((s) => (
            <div key={s.label} className="stat-tile">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: 12, fontFamily: "var(--font-mono)" }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
