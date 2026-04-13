export const NETWORK = (process.env.NEXT_PUBLIC_NETWORK ?? "testnet") as "testnet" | "mainnet"

export const SITE = {
  name: "Stellar Superintelligence",
  tagline: "Full-stack DeFi intelligence on Stellar",
  description:
    "Swap, trade, bridge, and earn on Stellar SDEX. Free AI intelligence. Paid execution via x402 micropayments. No subscriptions. Agents pay per call.",
}

export interface ServiceParam {
  name: string
  example: string
  required: boolean
}


export type ServiceCategory = "intelligence" | "execution" | "agent" | "discovery"

export interface Service {
  path: string
  price: string
  asset: string
  description: string
  params: ServiceParam[]
  category: ServiceCategory
  method?: "GET" | "POST"
}

export const SERVICES: Service[] = [
  // intelligence (free — x402 only on execution)
  {
    path: "/api/infer/signal",
    price: "0",
    asset: "USDC",
    description: "AI-powered buy/sell/hold signal with confidence score",
    params: [{ name: "pair", example: "XLM/USDC", required: true }],
    category: "intelligence",
  },
  {
    path: "/api/infer/orderbook",
    price: "0",
    asset: "USDC",
    description: "Live orderbook depth analysis: spread, imbalance, walls, liquidity score",
    params: [{ name: "pair", example: "XLM/USDC", required: true }],
    category: "intelligence",
  },
  {
    path: "/api/infer/arbitrage",
    price: "0",
    asset: "USDC",
    description: "Cross-path arbitrage opportunity detection on Stellar SDEX",
    params: [{ name: "pair", example: "XLM/USDC", required: true }],
    category: "intelligence",
  },
  {
    path: "/api/infer/slippage",
    price: "0",
    asset: "USDC",
    description: "Estimated slippage and average fill price for a given order size",
    params: [
      { name: "pair", example: "XLM/USDC", required: true },
      { name: "side", example: "buy", required: true },
      { name: "amount", example: "1000", required: true },
    ],
    category: "intelligence",
  },
  {
    path: "/api/infer/portfolio",
    price: "0",
    asset: "USDC",
    description: "AI portfolio analysis: holdings, open offers, trade history, recommendations",
    params: [{ name: "account", example: "GXXXX...", required: true }],
    category: "intelligence",
  },
  {
    path: "/api/infer/risk",
    price: "0",
    asset: "USDC",
    description: "AI position risk score (0-100) combining slippage, liquidity and market signal",
    params: [
      { name: "pair", example: "XLM/USDC", required: true },
      { name: "side", example: "buy", required: true },
      { name: "amount", example: "1000", required: true },
    ],
    category: "intelligence",
  },
  // execution
  {
    path: "/api/exec/swap",
    price: "0.003",
    asset: "USDC",
    description: "Build unsigned SDEX path-payment XDR — sign with Freighter and submit",
    params: [
      { name: "publicKey", example: "GXXXX...", required: true },
      { name: "fromAsset", example: "XLM", required: true },
      { name: "toAsset", example: "USDC", required: true },
      { name: "sendAmount", example: "100", required: true },
      { name: "minReceive", example: "10", required: true },
    ],
    category: "execution",
    method: "POST",
  },
  {
    path: "/api/exec/trade",
    price: "0.004",
    asset: "USDC",
    description: "Build unsigned manage-sell-offer XDR for limit orders on SDEX",
    params: [
      { name: "publicKey", example: "GXXXX...", required: true },
      { name: "selling", example: "XLM", required: true },
      { name: "buying", example: "USDC", required: true },
      { name: "amount", example: "1000", required: true },
      { name: "price", example: "0.12", required: true },
      { name: "offerId", example: "0", required: false },
    ],
    category: "execution",
    method: "POST",
  },
  {
    path: "/api/exec/bridge",
    price: "0.002",
    asset: "USDC",
    description: "Cross-chain bridge quote via Allbridge (Stellar ↔ ETH/BSC/Polygon)",
    params: [
      { name: "fromChain", example: "STELLAR", required: true },
      { name: "toChain", example: "ETH", required: true },
      { name: "token", example: "USDC", required: true },
      { name: "amount", example: "100", required: true },
    ],
    category: "execution",
  },
  // agent
  {
    path: "/api/agent/research",
    price: "0.020",
    asset: "USDC",
    description: "Autonomous multi-step research: pulls signal, orderbook, arb, slippage then synthesizes",
    params: [
      { name: "question", example: "Is XLM/USDC a good buy right now?", required: true },
      { name: "pair", example: "XLM/USDC", required: false },
    ],
    category: "agent",
    method: "POST",
  },
  {
    path: "/api/agent/autonomous",
    price: "0.010",
    asset: "USDC",
    description: "Live trading decision from our autonomous agent — buy/sell/hold with full market context",
    params: [
      { name: "pair", example: "XLM/USDC", required: false },
      { name: "amount", example: "50", required: false },
    ],
    category: "agent",
    method: "GET",
  },
  // discovery
  {
    path: "/api/catalog",
    price: "0",
    asset: "USDC",
    description: "Machine-readable catalog of all services — free, no payment",
    params: [],
    category: "discovery",
  },
  {
    path: "/api/market/listings",
    price: "0",
    asset: "USDC",
    description: "Full marketplace listings with example code — free, designed for agent discovery",
    params: [],
    category: "discovery",
  },
]

export const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Call an endpoint",
    body: "Any agent or client calls a paywalled route. No auth header needed.",
  },
  {
    step: "02",
    title: "Receive 402",
    body: "Server returns HTTP 402 with X-PAYMENT-REQUIRED header containing Stellar USDC payment details.",
  },
  {
    step: "03",
    title: "Pay and retry",
    body: "Client signs a Stellar transaction, retries with X-PAYMENT header. Server settles and returns 200.",
  },
]
