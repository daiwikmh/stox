"use client"

import { useState, useCallback } from "react"
import { useNetwork } from "@/lib/network"
import { useStats } from "@/src/hooks/useStats"
import { ts } from "@/src/utils/format"
import type { Tab, LogEntry } from "@/src/types/dashboard"

import Sidebar from "@/components/dashboard/Sidebar"
import AppHeader from "@/components/dashboard/AppHeader"
import StatsBar from "@/components/dashboard/StatsBar"
import ActivityLog from "@/components/dashboard/ActivityLog"
import MarketsPanel from "@/components/dashboard/MarketsPanel"
import PortfolioPanel from "@/components/dashboard/PortfolioPanel"
import ExecPanel from "@/components/dashboard/ExecPanel"
import AgentPanel from "@/components/dashboard/AgentPanel"
import MarketplacePanel from "@/components/dashboard/MarketplacePanel"
import RightPanel from "@/components/dashboard/RightPanel"

let _logId = 0

export default function DashboardPage() {
  const { network, setNetwork } = useNetwork()
  const stats = useStats()

  const [tab, setTab] = useState<Tab>("markets")
  const [publicKey, setPublicKey] = useState<string | null>(null)
  const [connecting, setConnecting] = useState(false)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [resultErr, setResultErr] = useState(false)
  const [log, setLog] = useState<LogEntry[]>([])

  const [portAccount, setPortAccount] = useState("")
  const [swapFrom, setSwapFrom] = useState("XLM")
  const [swapTo, setSwapTo] = useState("USDC")
  const [swapAmount, setSwapAmount] = useState("100")
  const [swapMin, setSwapMin] = useState("")
  const [tradeSelling, setTradeSelling] = useState("XLM")
  const [tradeBuying, setTradeBuying] = useState("USDC")
  const [tradeAmount, setTradeAmount] = useState("1000")
  const [tradePrice, setTradePrice] = useState("0.12")
  const [bridgeFrom, setBridgeFrom] = useState("STELLAR")
  const [bridgeTo, setBridgeTo] = useState("ETH")
  const [bridgeToken, setBridgeToken] = useState("USDC")
  const [bridgeAmount, setBridgeAmount] = useState("100")
  const [agentQ, setAgentQ] = useState("")
  const [agentPair, setAgentPair] = useState("XLM/USDC")

  const pushLog = useCallback((status: LogEntry["status"], message: string) => {
    setLog((prev) => [{ id: ++_logId, time: ts(), status, message }, ...prev].slice(0, 100))
  }, [])

  async function handleConnect() {
    setConnecting(true)
    try {
      const { connectWallet } = await import("@/lib/freighter")
      const key = await connectWallet()
      if (key) { setPublicKey(key); setPortAccount(key); pushLog("ok", `Wallet: ${key.slice(0, 8)}...`) }
      else pushLog("err", "Freighter not found — install the browser extension")
    } catch (e) { pushLog("err", String(e)) }
    finally { setConnecting(false) }
  }

  function handleDisconnect() { setPublicKey(null); pushLog("info", "Wallet disconnected") }

  async function callEndpoint(path: string, params: Record<string, string>, method: "GET" | "POST" = "GET") {
    setLoading(true); setResult(null); setResultErr(false)
    const url = method === "GET" ? `${path}?${new URLSearchParams(params)}` : path
    pushLog("info", `${method} ${path}`)
    try {
      let res: Response
      if (publicKey && method === "POST") {
        pushLog("info", "signing payment via Freighter...")
        const { payAndCall } = await import("@/lib/clientX402")
        res = await payAndCall(url, publicKey)
      } else {
        res = await fetch(url, method === "POST" ? { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(params) } : undefined)
      }
      if (res.status === 402) {
        const h = res.headers.get("X-PAYMENT-REQUIRED") ?? ""
        setResult(`HTTP 402 Payment Required\n\nConnect a Freighter wallet to auto-pay.\n\nX-PAYMENT-REQUIRED:\n${h.slice(0, 120)}...`)
        pushLog("info", "402 — payment required")
      } else if (res.ok) {
        const data = await res.json()
        setResult(JSON.stringify(data, null, 2))
        const tx = res.headers.get("X-PAYMENT-RESPONSE")
        pushLog("ok", tx ? `200 — tx: ${tx.slice(0, 20)}...` : `200 — ${path.split("/").pop()}`)
      } else {
        const text = await res.text()
        setResult(`HTTP ${res.status}\n${text}`); setResultErr(true)
        pushLog("err", `${res.status} — ${path.split("/").pop()}`)
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : "fetch failed"
      setResult(msg); setResultErr(true); pushLog("err", msg)
    } finally { setLoading(false) }
  }

  function switchTab(t: Tab) { setTab(t); setResult(null); setResultErr(false) }

  return (
    <div className="app-root">
      <Sidebar
        tab={tab} setTab={switchTab}
        network={network} setNetwork={setNetwork}
        publicKey={publicKey}
        onConnect={handleConnect} onDisconnect={handleDisconnect}
        connecting={connecting}
      />
      <AppHeader tab={tab} network={network} publicKey={publicKey} />

      <main className="app-main">
        {tab !== "markets" && <StatsBar stats={stats} />}

        {tab === "markets" && <MarketsPanel />}

        {tab === "portfolio" && (
          <PortfolioPanel
            loading={loading} result={result} resultErr={resultErr}
            account={portAccount} setAccount={setPortAccount}
            network={network}
            onCall={() => callEndpoint("/api/infer/portfolio", { account: portAccount, network })}
          />
        )}

        {tab === "swap" && (
          <ExecPanel
            title="Swap" description="Build unsigned SDEX path-payment XDR. Sign with Freighter then submit to Horizon."
            path="/api/exec/swap" price="0.003"
            fields={[
              { key: "fromAsset", label: "From", value: swapFrom, setter: setSwapFrom, placeholder: "XLM" },
              { key: "toAsset", label: "To", value: swapTo, setter: setSwapTo, placeholder: "USDC" },
              { key: "sendAmount", label: "Send", value: swapAmount, setter: setSwapAmount, placeholder: "100" },
              { key: "minReceive", label: "Min receive", value: swapMin, setter: setSwapMin, placeholder: "auto" },
            ]}
            loading={loading} result={result} resultErr={resultErr} walletConnected={!!publicKey}
            onCall={() => callEndpoint("/api/exec/swap", { publicKey: publicKey!, fromAsset: swapFrom, toAsset: swapTo, sendAmount: swapAmount, ...(swapMin ? { minReceive: swapMin } : {}), network }, "POST")}
          />
        )}

        {tab === "trading" && (
          <ExecPanel
            title="Limit Order" description="Build unsigned manage-sell-offer XDR. offerId=0 creates new offer."
            path="/api/exec/trade" price="0.004"
            fields={[
              { key: "selling", label: "Selling", value: tradeSelling, setter: setTradeSelling, placeholder: "XLM" },
              { key: "buying", label: "Buying", value: tradeBuying, setter: setTradeBuying, placeholder: "USDC" },
              { key: "amount", label: "Amount", value: tradeAmount, setter: setTradeAmount, placeholder: "1000" },
              { key: "price", label: "Price", value: tradePrice, setter: setTradePrice, placeholder: "0.12" },
            ]}
            loading={loading} result={result} resultErr={resultErr} walletConnected={!!publicKey}
            onCall={() => callEndpoint("/api/exec/trade", { publicKey: publicKey!, selling: tradeSelling, buying: tradeBuying, amount: tradeAmount, price: tradePrice, offerId: "0", network }, "POST")}
          />
        )}

        {tab === "bridge" && (
          <ExecPanel
            title="Bridge" description="Cross-chain bridge quote via Allbridge (Stellar to ETH/BSC/Polygon)"
            path="/api/exec/bridge" price="0.002"
            fields={[
              { key: "fromChain", label: "From chain", value: bridgeFrom, setter: setBridgeFrom, placeholder: "STELLAR" },
              { key: "toChain", label: "To chain", value: bridgeTo, setter: setBridgeTo, placeholder: "ETH" },
              { key: "token", label: "Token", value: bridgeToken, setter: setBridgeToken, placeholder: "USDC" },
              { key: "amount", label: "Amount", value: bridgeAmount, setter: setBridgeAmount, placeholder: "100" },
            ]}
            loading={loading} result={result} resultErr={resultErr} walletConnected={!!publicKey}
            onCall={() => callEndpoint("/api/exec/bridge", { fromChain: bridgeFrom, toChain: bridgeTo, token: bridgeToken, amount: bridgeAmount }, "POST")}
          />
        )}

        {tab === "agent" && (
          <AgentPanel
            loading={loading} result={result} resultErr={resultErr}
            walletConnected={!!publicKey}
            question={agentQ} setQuestion={setAgentQ}
            pair={agentPair} setPair={setAgentPair}
            onCall={() => callEndpoint("/api/agent/research", { question: agentQ, pair: agentPair }, "POST")}
          />
        )}

        {tab === "marketplace" && <MarketplacePanel />}

        {tab !== "markets" && <ActivityLog entries={log} />}
      </main>

      <RightPanel stats={stats} />
    </div>
  )
}
