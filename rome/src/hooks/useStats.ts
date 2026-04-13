"use client"

import { useState, useCallback, useEffect } from "react"
import type { LiveStats } from "@/src/types/dashboard"

const EMPTY: LiveStats = { price: null, spreadPct: null, liquidityScore: null, priceHistory: [] }

export function useStats() {
  const [stats, setStats] = useState<LiveStats>(EMPTY)

  const fetch30s = useCallback(async () => {
    try {
      const res = await fetch("/api/stats?pair=XLM/USDC")
      if (!res.ok) return
      const d = await res.json()
      setStats((prev) => ({
        price: d.price,
        spreadPct: d.spreadPct,
        liquidityScore: d.liquidityScore,
        priceHistory: d.price
          ? [...prev.priceHistory.slice(-29), { t: Date.now(), v: d.price }]
          : prev.priceHistory,
      }))
    } catch {}
  }, [])

  useEffect(() => {
    fetch30s()
    const id = setInterval(fetch30s, 30_000)
    return () => clearInterval(id)
  }, [fetch30s])

  return stats
}
