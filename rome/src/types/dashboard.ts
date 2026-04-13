export type Tab = "markets" | "portfolio" | "swap" | "trading" | "bridge" | "agent" | "marketplace"

export interface LogEntry {
  id: number
  time: string
  status: "ok" | "err" | "info"
  message: string
}

export interface LiveStats {
  price: number | null
  spreadPct: number | null
  liquidityScore: number | null
  priceHistory: { t: number; v: number }[]
}

export interface PairPrice {
  symbol: string
  price: number | null
  change24h: number | null
  volume24h: number | null
}
