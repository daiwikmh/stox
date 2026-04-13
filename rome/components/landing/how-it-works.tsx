"use client"

import { useEffect, useRef, useState } from "react"

const steps = [
  {
    number: "I",
    title: "Free intelligence",
    description:
      "Six AI inference endpoints — signal, orderbook, arbitrage, slippage, portfolio, risk — are free. No auth, no account. Call them directly or wire them into any agent.",
    code: `# Buy/sell signal with confidence score
curl "/api/infer/signal?pair=XLM/USDC"

# Live orderbook depth analysis
curl "/api/infer/orderbook?pair=XLM/USDC"

# Cross-path arbitrage detection
curl "/api/infer/arbitrage?pair=XLM/USDC"

# Full machine-readable service catalog
curl "/api/catalog"`,
  },
  {
    number: "II",
    title: "Pay per execution",
    description:
      "Execution endpoints (swap, trade, bridge) return HTTP 402 until payment arrives. Pay once with Stellar USDC via x402 — no subscription, no account.",
    code: `import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(
  process.env.STELLAR_SECRET
)
const fetch402 = wrapFetchWithPayment(fetch, signer)

// pays 0.003 USDC automatically, returns signed XDR
const res = await fetch402("/api/exec/swap", {
  method: "POST",
  body: JSON.stringify({
    publicKey, fromAsset: "XLM",
    toAsset: "USDC", sendAmount: "100",
  }),
})`,
  },
  {
    number: "III",
    title: "Deploy AI agents",
    description:
      "The research agent pulls signal, orderbook, arbitrage, and slippage data then synthesises a full report. Accepts x402 or MPP payment — designed for autonomous callers.",
    code: `// Autonomous multi-step research
const res = await fetch402("/api/agent/research", {
  method: "POST",
  body: JSON.stringify({
    question: "Is XLM/USDC a good buy right now?",
    pair: "XLM/USDC",
  }),
})

const {
  headline, verdict, confidence,
  sections, actionItems, caveats,
} = await res.json()`,
  },
]

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const sectionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true) },
      { threshold: 0.1 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section
      id="how-it-works"
      ref={sectionRef}
      className="relative py-24 lg:py-32 bg-[#0d0d10] text-foreground overflow-hidden"
    >
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 40px, currentColor 40px, currentColor 41px)`,
          }}
        />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="mb-16 lg:mb-24">
          <span className="inline-flex items-center gap-3 text-sm font-mono text-foreground/40 mb-6">
            <span className="w-8 h-px bg-foreground/20" />
            How it works
          </span>
          <h2
            className={`text-4xl lg:text-6xl font-sentient tracking-tight transition-all duration-700 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            Three layers.
            <br />
            <span className="text-foreground/40">Full DeFi intelligence.</span>
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
          <div className="space-y-0">
            {steps.map((step, index) => (
              <button
                key={step.number}
                type="button"
                onClick={() => setActiveStep(index)}
                className={`w-full text-left py-8 border-b border-foreground/10 transition-all duration-500 group ${
                  activeStep === index ? "opacity-100" : "opacity-40 hover:opacity-70"
                }`}
              >
                <div className="flex items-start gap-6">
                  <span className="font-sentient text-3xl text-foreground/20">{step.number}</span>
                  <div className="flex-1">
                    <h3 className="text-2xl lg:text-3xl font-sentient mb-3 group-hover:translate-x-2 transition-transform duration-300">
                      {step.title}
                    </h3>
                    <p className="text-foreground/50 leading-relaxed">{step.description}</p>
                    {activeStep === index && (
                      <div className="mt-4 h-px bg-foreground/10 overflow-hidden">
                        <div
                          className="h-full bg-foreground/60 w-0"
                          style={{ animation: "how-progress 5s linear forwards" }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="lg:sticky lg:top-32 self-start">
            <div className="border border-foreground/10 overflow-hidden">
              <div className="px-6 py-4 border-b border-foreground/10 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-foreground/10" />
                  <div className="w-3 h-3 rounded-full bg-foreground/10" />
                  <div className="w-3 h-3 rounded-full bg-foreground/10" />
                </div>
                <span className="text-xs font-mono text-foreground/30">
                  {activeStep === 0 ? "terminal" : activeStep === 1 ? "x402.ts" : "agent.ts"}
                </span>
              </div>

              <div className="p-8 font-mono text-sm min-h-[280px]">
                <pre className="text-foreground/60">
                  {steps[activeStep].code.split("\n").map((line, lineIndex) => (
                    <div
                      key={`${activeStep}-${lineIndex}`}
                      className="leading-loose how-code-line"
                      style={{ animationDelay: `${lineIndex * 80}ms` }}
                    >
                      <span className="text-foreground/15 select-none w-8 inline-block">
                        {lineIndex + 1}
                      </span>
                      <span className="inline-flex">
                        {line.split("").map((char, charIndex) => (
                          <span
                            key={`${activeStep}-${lineIndex}-${charIndex}`}
                            className="how-code-char"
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

              <div className="px-6 py-4 border-t border-foreground/10 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                <span className="text-xs font-mono text-foreground/30">Live on Stellar testnet</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
