import Link from "next/link"
import "./docs.css"

const sections = [
  {
    label: "Overview",
    items: [
      { title: "Getting Started", href: "/docs" },
    ],
  },
  {
    label: "Intelligence (Free)",
    items: [
      {
        title: "Endpoints",
        href: "/docs/intelligence",
        children: [
          { title: "Signal", href: "/docs/intelligence#signal" },
          { title: "Orderbook", href: "/docs/intelligence#orderbook" },
          { title: "Arbitrage", href: "/docs/intelligence#arbitrage" },
          { title: "Slippage", href: "/docs/intelligence#slippage" },
          { title: "Risk Score", href: "/docs/intelligence#risk" },
          { title: "Portfolio", href: "/docs/intelligence#portfolio" },
        ],
      },
    ],
  },
  {
    label: "Execution (x402)",
    items: [
      {
        title: "Endpoints",
        href: "/docs/execution",
        children: [
          { title: "Swap", href: "/docs/execution#swap" },
          { title: "Trading", href: "/docs/execution#trade" },
          { title: "Bridge", href: "/docs/execution#bridge" },
        ],
      },
    ],
  },
  {
    label: "Agent & Automation",
    items: [
      {
        title: "Agent",
        href: "/docs/agent",
        children: [
          { title: "Research Agent", href: "/docs/agent#research" },
          { title: "Marketplace", href: "/docs/agent#marketplace" },
          { title: "MPP Protocol", href: "/docs/agent#mpp" },
          { title: "Telegram Alerts", href: "/docs/agent#telegram" },
        ],
      },
    ],
  },
  {
    label: "Reference",
    items: [
      { title: "x402 Protocol", href: "/docs/x402" },
      { title: "API Catalog", href: "/api/catalog" },
    ],
  },
]

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col flex-1">
      <nav className="w-full border-b border-border-dim bg-bg-secondary/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-xl font-bold text-white tracking-tight">
              Stellar Superintelligence
            </Link>
            <span className="text-text-muted text-sm">/</span>
            <span className="text-text-secondary text-sm">Docs</span>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-mono px-3 py-1.5 rounded-full border border-border-dim text-text-secondary hover:border-neon-cyan hover:text-neon-cyan transition-all"
          >
            Dashboard
          </Link>
        </div>
      </nav>

      <div className="flex flex-1 max-w-7xl mx-auto w-full">
        <aside className="w-56 shrink-0 border-r border-border-dim py-6 px-4 hidden md:block sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto">
          {sections.map((section) => (
            <div key={section.label} className="mb-6">
              <div className="text-[11px] font-mono uppercase tracking-widest text-text-muted mb-2 px-3">
                {section.label}
              </div>
              {section.items.map((item) => (
                <div key={item.href}>
                  <Link href={item.href} className="sidebar-link">
                    {item.title}
                  </Link>
                  {"children" in item && item.children && (
                    <div className="ml-4 mt-0.5 mb-1">
                      {item.children.map((child) => (
                        <Link
                          key={child.href + child.title}
                          href={child.href}
                          className="sidebar-link text-xs !py-1 !text-text-muted hover:!text-neon-cyan"
                        >
                          {child.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </aside>

        <main className="flex-1 min-w-0 px-8 py-10 max-w-4xl">{children}</main>
      </div>
    </div>
  )
}
