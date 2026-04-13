"use client"

import { useState, useEffect, useRef } from "react"

const codeExamples = [
  {
    label: "curl",
    code: `# Free — no payment required
curl "/api/infer/signal?pair=XLM/USDC"
curl "/api/infer/orderbook?pair=XLM/USDC"
curl "/api/infer/arbitrage?pair=XLM/USDC"
curl "/api/infer/risk?pair=XLM/USDC&side=buy&amount=1000"

# Machine-readable catalog for agent discovery
curl "/api/catalog"
curl "/api/market/listings"`,
  },
  {
    label: "x402",
    code: `import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(
  process.env.STELLAR_SECRET
)
const fetch402 = wrapFetchWithPayment(fetch, signer)

// 0.003 USDC — returns unsigned XDR
const { xdr, passphrase } = await (
  await fetch402("/api/exec/swap", {
    method: "POST",
    body: JSON.stringify({ publicKey, fromAsset: "XLM",
      toAsset: "USDC", sendAmount: "100" }),
  })
).json()`,
  },
  {
    label: "agent",
    code: `// Autonomous research — 0.020 USDC
const res = await fetch402("/api/agent/research", {
  method: "POST",
  body: JSON.stringify({
    question: "Is XLM/USDC a good buy?",
    pair: "XLM/USDC",
  }),
})

const {
  headline,    // punchy one-line summary
  verdict,     // bullish | bearish | neutral
  confidence,  // 0-1
  sections,    // full research report
  actionItems, // concrete next steps
} = await res.json()`,
  },
]

const features = [
  { title: "6 free endpoints", description: "Signal, orderbook, arb, slippage, portfolio, risk." },
  { title: "x402 pay-per-call", description: "No accounts. Pay USDC per execution, per call." },
  { title: "XDR output", description: "Swap and trade return unsigned Stellar XDR ready to sign." },
  { title: "Agent-ready catalog", description: "Machine-readable /api/catalog with code examples." },
]

export function DevelopersSection() {
  const [activeTab, setActiveTab] = useState(0)
  const [copied, setCopied] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  const handleCopy = () => {
    navigator.clipboard.writeText(codeExamples[activeTab].code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.1 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section
      id="developers"
      ref={sectionRef}
      className="relative py-24 lg:py-32 overflow-hidden"
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start">
          <div
            className={`transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <span className="inline-flex items-center gap-3 text-sm font-mono text-foreground/40 mb-6">
              <span className="w-8 h-px bg-foreground/30" />
              For developers
            </span>
            <h2 className="text-4xl lg:text-6xl font-sentient tracking-tight mb-8">
              Built for agents.
              <br />
              <span className="text-foreground/40">Runs on Stellar.</span>
            </h2>
            <p className="text-xl text-foreground/50 mb-12 leading-relaxed">
              Drop x402 into any HTTP client in minutes. Free intelligence, paid execution.
              Agents discover and pay autonomously — no integration required.
            </p>

            <div className="grid grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className={`transition-all duration-500 ${
                    isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}
                  style={{ transitionDelay: `${index * 50 + 200}ms` }}
                >
                  <h3 className="font-medium mb-1">{feature.title}</h3>
                  <p className="text-sm text-foreground/50">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`lg:sticky lg:top-32 transition-all duration-700 delay-200 ${
              isVisible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
            }`}
          >
            <div className="border border-foreground/10">
              <div className="flex items-center border-b border-foreground/10">
                {codeExamples.map((example, idx) => (
                  <button
                    key={example.label}
                    type="button"
                    onClick={() => setActiveTab(idx)}
                    className={`px-6 py-4 text-sm font-mono transition-colors relative ${
                      activeTab === idx ? "text-foreground" : "text-foreground/40 hover:text-foreground"
                    }`}
                  >
                    {example.label}
                    {activeTab === idx && (
                      <span className="absolute bottom-0 left-0 right-0 h-px bg-foreground" />
                    )}
                  </button>
                ))}
                <div className="flex-1" />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-4 text-foreground/40 hover:text-foreground transition-colors font-mono text-xs"
                  aria-label="Copy code"
                >
                  {copied ? "done" : "copy"}
                </button>
              </div>

              <div className="p-8 font-mono text-sm bg-foreground/[0.01] min-h-[220px]">
                <pre className="text-foreground/70">
                  {codeExamples[activeTab].code.split("\n").map((line, lineIndex) => (
                    <div
                      key={`${activeTab}-${lineIndex}`}
                      className="leading-loose dev-code-line"
                      style={{ animationDelay: `${lineIndex * 80}ms` }}
                    >
                      <span className="inline-flex">
                        {line.split("").map((char, charIndex) => (
                          <span
                            key={`${activeTab}-${lineIndex}-${charIndex}`}
                            className="dev-code-char"
                            style={{ animationDelay: `${lineIndex * 80 + charIndex * 15}ms` }}
                          >
                            {char === " " ? "\u00A0" : char}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </pre>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-6 text-sm">
              <a href="/docs" className="text-foreground hover:underline underline-offset-4">
                Read the docs
              </a>
              <span className="text-foreground/20">|</span>
              <a href="/api/catalog" className="text-foreground/40 hover:text-foreground">
                API Catalog
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
