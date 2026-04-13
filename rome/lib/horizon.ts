const HORIZON_TESTNET = "https://horizon-testnet.stellar.org"
const HORIZON_MAINNET = "https://horizon.stellar.org"

export function horizonBase(network?: string): string {
  const net = network ?? process.env.NEXT_PUBLIC_NETWORK
  return net === "mainnet" ? HORIZON_MAINNET : HORIZON_TESTNET
}

function base(): string {
  return horizonBase()
}

export type AssetParam =
  | { type: "native" }
  | { type: "credit_alphanum4" | "credit_alphanum12"; code: string; issuer: string }

function assetQuery(prefix: string, a: AssetParam): string {
  if (a.type === "native") return `${prefix}_asset_type=native`
  return `${prefix}_asset_type=${a.type}&${prefix}_asset_code=${a.code}&${prefix}_asset_issuer=${a.issuer}`
}

export type OrderbookEntry = { price: string; amount: string }

export interface Orderbook {
  bids: OrderbookEntry[]
  asks: OrderbookEntry[]
  base: AssetParam
  counter: AssetParam
}

export async function getOrderbook(base_asset: AssetParam, counter_asset: AssetParam): Promise<Orderbook> {
  const q = `${assetQuery("selling", base_asset)}&${assetQuery("buying", counter_asset)}&limit=20`
  const res = await fetch(`${base()}/order_book?${q}`)
  if (!res.ok) throw new Error(`Horizon orderbook error: ${res.status}`)
  const data = await res.json()
  return { bids: data.bids, asks: data.asks, base: base_asset, counter: counter_asset }
}

export interface Trade {
  id: string
  ledger_close_time: string
  price: { n: string; d: string }
  base_amount: string
  counter_amount: string
  base_is_seller: boolean
}

export async function getRecentTrades(base_asset: AssetParam, counter_asset: AssetParam, limit = 50): Promise<Trade[]> {
  const q = `${assetQuery("base_asset", base_asset)}&${assetQuery("counter_asset", counter_asset)}&limit=${limit}&order=desc`
  const res = await fetch(`${base()}/trades?${q}`)
  if (!res.ok) throw new Error(`Horizon trades error: ${res.status}`)
  const data = await res.json()
  return data._embedded?.records ?? []
}

export interface PathPayment {
  source_asset_amount: string
  destination_asset_amount: string
  path: unknown[]
}

export async function getPathPayments(
  src: AssetParam,
  dest: AssetParam,
  srcAmount: string
): Promise<PathPayment[]> {
  const q = `${assetQuery("source_asset", src)}&source_amount=${srcAmount}&${assetQuery("destination_asset", dest)}`
  const res = await fetch(`${base()}/paths/strict-send?${q}`)
  if (!res.ok) return []
  const data = await res.json()
  return data._embedded?.records ?? []
}

export function getMidPrice(ob: Orderbook): number | null {
  const bestBid = ob.bids[0] ? parseFloat(ob.bids[0].price) : null
  const bestAsk = ob.asks[0] ? parseFloat(ob.asks[0].price) : null
  if (!bestBid || !bestAsk) return null
  return (bestBid + bestAsk) / 2
}

// Parse a "XLM/USDC" style pair into asset params
// For now: XLM = native, others = known testnet issuers
const KNOWN_ISSUERS: Record<string, { code: string; issuer: string; type: "credit_alphanum4" | "credit_alphanum12" }> = {
  USDC: {
    code: "USDC",
    type: "credit_alphanum4",
    issuer:
      process.env.NEXT_PUBLIC_NETWORK === "mainnet"
        ? "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN"
        : "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
  },
}

export interface AccountBalance {
  asset: string
  balance: string
  limit: string | null
}

export async function getAccountBalances(publicKey: string, network?: string): Promise<AccountBalance[]> {
  const res = await fetch(`${horizonBase(network)}/accounts/${publicKey}`)
  if (!res.ok) throw new Error(`Horizon account error: ${res.status}`)
  const data = await res.json()
  return (data.balances ?? []).map((b: { asset_type: string; asset_code?: string; balance: string; limit?: string }) => ({
    asset: b.asset_type === "native" ? "XLM" : (b.asset_code ?? b.asset_type),
    balance: b.balance,
    limit: b.limit ?? null,
  }))
}

export interface OpenOffer {
  id: string
  selling: string
  buying: string
  amount: string
  price: string
}

export async function getAccountOffers(publicKey: string, network?: string): Promise<OpenOffer[]> {
  const res = await fetch(`${horizonBase(network)}/accounts/${publicKey}/offers?limit=50&order=desc`)
  if (!res.ok) return []
  const data = await res.json()
  return (data._embedded?.records ?? []).map((o: { id: string; selling: { asset_type: string; asset_code?: string }; buying: { asset_type: string; asset_code?: string }; amount: string; price: string }) => ({
    id: o.id,
    selling: o.selling.asset_type === "native" ? "XLM" : (o.selling.asset_code ?? "?"),
    buying: o.buying.asset_type === "native" ? "XLM" : (o.buying.asset_code ?? "?"),
    amount: o.amount,
    price: o.price,
  }))
}

export interface AccountTrade {
  id: string
  ledger_close_time: string
  base_asset: string
  counter_asset: string
  base_amount: string
  counter_amount: string
  price: string
  base_is_seller: boolean
}

export async function getAccountTrades(publicKey: string, network?: string, limit = 30): Promise<AccountTrade[]> {
  const res = await fetch(`${horizonBase(network)}/accounts/${publicKey}/trades?limit=${limit}&order=desc`)
  if (!res.ok) return []
  const data = await res.json()
  return (data._embedded?.records ?? []).map((t: { id: string; ledger_close_time: string; base_asset_type: string; base_asset_code?: string; counter_asset_type: string; counter_asset_code?: string; base_amount: string; counter_amount: string; price: { n: string; d: string }; base_is_seller: boolean }) => ({
    id: t.id,
    ledger_close_time: t.ledger_close_time,
    base_asset: t.base_asset_type === "native" ? "XLM" : (t.base_asset_code ?? "?"),
    counter_asset: t.counter_asset_type === "native" ? "XLM" : (t.counter_asset_code ?? "?"),
    base_amount: t.base_amount,
    counter_amount: t.counter_amount,
    price: (parseFloat(t.price.n) / parseFloat(t.price.d)).toFixed(7),
    base_is_seller: t.base_is_seller,
  }))
}

export function parsePair(pair: string): [AssetParam, AssetParam] | null {
  const [a, b] = pair.split("/")
  const resolve = (sym: string): AssetParam | null => {
    if (sym === "XLM") return { type: "native" }
    const k = KNOWN_ISSUERS[sym]
    if (k) return { type: k.type, code: k.code, issuer: k.issuer }
    return null
  }
  const base = resolve(a)
  const counter = resolve(b)
  if (!base || !counter) return null
  return [base, counter]
}
