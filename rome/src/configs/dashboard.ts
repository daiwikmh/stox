import type { Tab } from "@/src/types/dashboard"

export const TAB_LABELS: Record<Tab, string> = {
  markets: "Charts",
  portfolio: "Portfolio",
  swap: "Swap",
  trading: "Trading",
  bridge: "Bridge",
  agent: "Research Agent",
  marketplace: "Marketplace",
}

export const SIDEBAR_SECTIONS: {
  label: string
  items: { id: Tab; label: string; price?: string }[]
}[] = [
  {
    label: "Markets",
    items: [
      { id: "markets", label: "Charts" },
      { id: "portfolio", label: "Portfolio" },
    ],
  },
  {
    label: "Execution",
    items: [
      { id: "swap", label: "Swap", price: "$0.003" },
      { id: "trading", label: "Trading", price: "$0.004" },
      { id: "bridge", label: "Bridge", price: "$0.002" },
    ],
  },
  {
    label: "Agent",
    items: [
      { id: "agent", label: "Research", price: "$0.020" },
      { id: "marketplace", label: "Marketplace" },
    ],
  },
]
