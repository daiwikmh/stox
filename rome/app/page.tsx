import Link from "next/link"
import "./landing.css"
import { LandingHeader } from "@/components/landing/header"
import { Button } from "@/components/ui/button"
import { RocketAscii } from "@/components/landing/rocket"
import { HowItWorksSection } from "@/components/landing/how-it-works"
import { DevelopersSection } from "@/components/landing/developers"

export default function Home() {
  return (
    <>
      <LandingHeader />

      <div className="flex flex-col min-h-svh justify-center items-center pt-28 pb-16 gap-10">
        <RocketAscii />

        <div className="text-center relative">
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-sentient text-white">
            Stellar Superintelligence
          </h1>
          <p className="font-mono text-sm sm:text-base text-foreground/60 text-balance mt-6 max-w-[520px] mx-auto leading-relaxed">
            Free AI intelligence. Paid execution via x402 micropayments.
            <br />
            No subscriptions. Agents pay per call.
          </p>

          <div className="flex items-center justify-center gap-4 mt-14">
            <Link className="contents" href="/dashboard">
              <Button>[Launch Dashboard]</Button>
            </Link>
          </div>

          <div className="mt-8 font-mono text-sm text-foreground/40">
            <span className="text-neon-green">$</span> curl /api/catalog
          </div>
        </div>
      </div>

      <HowItWorksSection />
      <DevelopersSection />

      <footer className="w-full border-t border-border-dim py-8 mt-auto">
        <div className="container max-w-6xl mx-auto flex items-center justify-between text-xs text-text-muted">
          <span>Stellar Superintelligence — x402 Protocol</span>
          <div className="flex gap-4">
            <a href="/docs" className="hover:text-neon-cyan transition-colors">
              Docs
            </a>
            <a href="/api/catalog" className="hover:text-neon-cyan transition-colors">
              API Catalog
            </a>
            <a href="/dashboard" className="hover:text-neon-cyan transition-colors">
              Dashboard
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
