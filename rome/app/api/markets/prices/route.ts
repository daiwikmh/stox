export const dynamic = "force-dynamic"

interface PriceResult {
  symbol: string
  price: number | null
  change24h: number | null
  volume24h: number | null
}

const CG_IDS: Record<string, string> = {
  XLM: "stellar",
  BTC: "bitcoin",
  ETH: "ethereum",
  SOL: "solana",
}

const YAHOO_TICKERS = ["NVDA", "AAPL", "TSLA", "MSFT", "GOOGL", "AMZN", "META"]

async function fetchCryptoPrices(): Promise<PriceResult[]> {
  const ids = Object.values(CG_IDS).join(",")
  const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`
  const res = await fetch(url, { next: { revalidate: 60 } })
  if (!res.ok) throw new Error(`CoinGecko ${res.status}`)
  const data = await res.json()

  return Object.entries(CG_IDS).map(([token, cgId]) => {
    const d = data[cgId]
    const symbol = token === "XLM" ? "XLM/USDC"
      : token === "BTC" ? "BTC/USDC"
      : token === "ETH" ? "ETH/USDC"
      : "SOL/USDC"
    return {
      symbol,
      price: d?.usd ?? null,
      change24h: d?.usd_24h_change ?? null,
      volume24h: d?.usd_24h_vol ?? null,
    }
  })
}

async function fetchStockPrice(ticker: string): Promise<PriceResult> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=1d&includePrePost=false`
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0" },
    next: { revalidate: 300 },
  })
  if (!res.ok) return { symbol: `${ticker}/USD`, price: null, change24h: null, volume24h: null }
  const data = await res.json()
  const meta = data?.chart?.result?.[0]?.meta
  return {
    symbol: `${ticker}/USD`,
    price: meta?.regularMarketPrice ?? null,
    change24h: meta?.regularMarketChangePercent ?? null,
    volume24h: meta?.regularMarketVolume ?? null,
  }
}

export async function GET() {
  try {
    const [cryptoResults, ...stockResults] = await Promise.allSettled([
      fetchCryptoPrices(),
      ...YAHOO_TICKERS.map(fetchStockPrice),
    ])

    const prices: PriceResult[] = []

    if (cryptoResults.status === "fulfilled") {
      prices.push(...cryptoResults.value)
    } else {
      // fallback nulls for crypto
      for (const sym of ["XLM/USDC", "BTC/USDC", "ETH/USDC", "SOL/USDC"]) {
        prices.push({ symbol: sym, price: null, change24h: null, volume24h: null })
      }
    }

    for (const r of stockResults) {
      if (r.status === "fulfilled") prices.push(r.value)
    }

    return Response.json({ prices, ts: new Date().toISOString() })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
