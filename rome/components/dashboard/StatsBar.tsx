"use client"

import { fmt } from "@/src/utils/format"
import type { LiveStats } from "@/src/types/dashboard"

export default function StatsBar({ stats }: { stats: LiveStats }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
      {[
        { label: "XLM/USDC", value: stats.price !== null ? `$${fmt(stats.price, 5)}` : "—", sub: "mid price" },
        { label: "Spread", value: stats.spreadPct !== null ? `${fmt(stats.spreadPct, 3)}%` : "—", sub: "bid/ask" },
        { label: "Liquidity", value: stats.liquidityScore !== null ? `${stats.liquidityScore}/100` : "—", sub: "depth score" },
      ].map((s) => (
        <div key={s.label} className="stat-tile">
          <div className="stat-label">{s.label}</div>
          <div className="stat-value">{s.value}</div>
          <div className="stat-sub">{s.sub}</div>
        </div>
      ))}
    </div>
  )
}
