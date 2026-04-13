"use client"

import { useEffect, useRef } from "react"

declare global {
  interface Window {
    TradingView?: { widget: new (config: object) => unknown }
  }
}

interface Props {
  tvSymbol: string
  height?: number
}

export default function TradingViewChart({ tvSymbol, height = 480 }: Props) {
  const containerId = "tv_chart_container"
  const scriptRef = useRef<HTMLScriptElement | null>(null)

  useEffect(() => {
    const container = document.getElementById(containerId)
    if (!container) return

    // clear previous widget
    container.innerHTML = ""

    function mountWidget() {
      if (!window.TradingView || !container) return
      const inner = document.createElement("div")
      inner.id = "tv_widget_inner"
      inner.style.width = "100%"
      inner.style.height = "100%"
      container.appendChild(inner)
      new window.TradingView.widget({
        autosize: true,
        symbol: tvSymbol,
        interval: "60",
        timezone: "Etc/UTC",
        theme: "dark",
        style: "1",
        locale: "en",
        toolbar_bg: "#12121a",
        enable_publishing: false,
        allow_symbol_change: false,
        hide_top_toolbar: false,
        save_image: false,
        container_id: "tv_widget_inner",
      })
    }

    if (window.TradingView) {
      mountWidget()
    } else if (!scriptRef.current) {
      const script = document.createElement("script")
      script.src = "https://s3.tradingview.com/tv.js"
      script.async = true
      script.onload = mountWidget
      document.head.appendChild(script)
      scriptRef.current = script
    } else {
      // script already loading — poll until ready
      const poll = setInterval(() => {
        if (window.TradingView) { clearInterval(poll); mountWidget() }
      }, 100)
      return () => clearInterval(poll)
    }
  }, [tvSymbol])

  return (
    <div
      id={containerId}
      style={{
        height,
        borderRadius: 8,
        overflow: "hidden",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
      }}
    />
  )
}
