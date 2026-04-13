"use client"

import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts"
import { SERVICES } from "@/lib/config"
import { fmt } from "@/src/utils/format"
import type { LiveStats } from "@/src/types/dashboard"

export default function RightPanel({ stats }: { stats: LiveStats }) {
  const chartData = stats.priceHistory.map((p) => ({ v: p.v }))
  const execServices = SERVICES.filter((s) => s.category === "execution" || s.category === "agent")

  return (
    <div className="app-right">
      <div className="right-panel-section">
        <div className="right-panel-title">XLM/USDC Live</div>
        <div className="mono-lg" style={{ marginBottom: 4 }}>
          {stats.price !== null ? `$${fmt(stats.price, 5)}` : "—"}
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", fontFamily: "var(--font-mono)", marginBottom: 12 }}>SDEX mid price</div>
        {chartData.length > 1 && (
          <div style={{ height: 80, marginBottom: 14 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke="var(--accent-primary)" strokeWidth={1.5} fill="url(#priceGrad)" dot={false} isAnimationActive={false} />
                <Tooltip
                  contentStyle={{ background: "var(--bg-surface-raised)", border: "1px solid var(--border-default)", borderRadius: 6, fontSize: 11, fontFamily: "var(--font-mono)" }}
                  formatter={(v) => [`$${Number(v).toFixed(5)}`, "price"]}
                  labelFormatter={() => ""}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        {[
          { label: "Spread %", value: stats.spreadPct !== null ? `${fmt(stats.spreadPct, 3)}%` : "—" },
          { label: "Liquidity", value: stats.liquidityScore !== null ? `${stats.liquidityScore}/100` : "—" },
        ].map((s) => (
          <div key={s.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
            <span style={{ color: "var(--text-muted)" }}>{s.label}</span>
            <span className="mono">{s.value}</span>
          </div>
        ))}
      </div>

      <div className="right-panel-section">
        <div className="right-panel-title">Execution Services</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          {execServices.map((svc) => (
            <div key={svc.path} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11 }}>
              <span className="mono" style={{ color: "var(--text-secondary)", fontSize: 10 }}>{svc.path.replace("/api/", "")}</span>
              <span className="price-tag" style={{ fontSize: 9 }}>${svc.price}</span>
            </div>
          ))}
        </div>
        <a href="/docs" style={{ display: "block", fontSize: 11, color: "var(--accent-primary)", textDecoration: "none", marginTop: 10 }}>
          View API Docs
        </a>
      </div>

      <div className="right-panel-section">
        <div className="right-panel-title">Machine Payments</div>
        <div style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          <strong style={{ color: "var(--accent-primary)" }}>x402</strong> — HTTP 402 micropayments for all execution calls.<br /><br />
          <strong style={{ color: "var(--accent-cyan)" }}>MPP</strong> — <span className="mono" style={{ fontSize: 10 }}>/api/agent/research</span> also accepts <span className="mono" style={{ fontSize: 10 }}>X-MPP-PAYMENT</span>.
        </div>
      </div>
    </div>
  )
}
