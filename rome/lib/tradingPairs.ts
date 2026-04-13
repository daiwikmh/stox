export interface TradingPair {
  symbol: string
  baseToken: string
  quoteToken: string
  price: number
  change24h: number
  volume24h: number
  baseLogo: string
  quoteLogo: string
  tvSymbol: string        // TradingView chart symbol
  cgId?: string           // CoinGecko ID (crypto only)
  yahooTicker?: string    // Yahoo Finance ticker (stocks only)
  category: "crypto" | "stock"
}

const pairs: TradingPair[] = [
  {
    symbol: "XLM/USDC", baseToken: "XLM", quoteToken: "USDC",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/slogo.svg", quoteLogo: "/usdc.png",
    tvSymbol: "BINANCE:XLMUSDC", cgId: "stellar", category: "crypto",
  },
  {
    symbol: "BTC/USDC", baseToken: "BTC", quoteToken: "USDC",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "BINANCE:BTCUSDC", cgId: "bitcoin", category: "crypto",
  },
  {
    symbol: "ETH/USDC", baseToken: "ETH", quoteToken: "USDC",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "BINANCE:ETHUSDC", cgId: "ethereum", category: "crypto",
  },
  {
    symbol: "SOL/USDC", baseToken: "SOL", quoteToken: "USDC",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "BINANCE:SOLUSDC", cgId: "solana", category: "crypto",
  },
  {
    symbol: "NVDA/USD", baseToken: "NVDA", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:NVDA", yahooTicker: "NVDA", category: "stock",
  },
  {
    symbol: "AAPL/USD", baseToken: "AAPL", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:AAPL", yahooTicker: "AAPL", category: "stock",
  },
  {
    symbol: "TSLA/USD", baseToken: "TSLA", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:TSLA", yahooTicker: "TSLA", category: "stock",
  },
  {
    symbol: "MSFT/USD", baseToken: "MSFT", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:MSFT", yahooTicker: "MSFT", category: "stock",
  },
  {
    symbol: "GOOGL/USD", baseToken: "GOOGL", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:GOOGL", yahooTicker: "GOOGL", category: "stock",
  },
  {
    symbol: "AMZN/USD", baseToken: "AMZN", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:AMZN", yahooTicker: "AMZN", category: "stock",
  },
  {
    symbol: "META/USD", baseToken: "META", quoteToken: "USD",
    price: 0, change24h: 0, volume24h: 0,
    baseLogo: "/image.png", quoteLogo: "/usdc.png",
    tvSymbol: "NASDAQ:META", yahooTicker: "META", category: "stock",
  },
]

export function getTradingPairs(): TradingPair[] { return pairs }

export const tradingPairs: TradingPair[] = pairs
