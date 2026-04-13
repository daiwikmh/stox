// Allbridge Core bridge integration
// Docs: https://core-sdk.allbridgeapp.io/

const ALLBRIDGE_API = "https://core.api.allbridgeapp.io"

export type BridgeChain = "STELLAR" | "ETH" | "BSC" | "POL" | "ARB" | "SOL"

export interface BridgeToken {
  symbol: string
  address: string
  decimals: number
}

export interface BridgeQuote {
  fromChain: BridgeChain
  toChain: BridgeChain
  token: string
  sendAmount: string
  receiveAmount: string
  fee: string
  estimatedMinutes: number
  provider: string
}

export interface ChainInfo {
  id: BridgeChain
  name: string
  tokens: BridgeToken[]
}

async function fetchChains(): Promise<Record<string, unknown>> {
  const res = await fetch(`${ALLBRIDGE_API}/token-info`, { next: { revalidate: 300 } })
  if (!res.ok) throw new Error(`Allbridge API error: ${res.status}`)
  return res.json()
}

export async function getBridgeQuote(
  fromChain: BridgeChain,
  toChain: BridgeChain,
  token: string,
  amount: string
): Promise<BridgeQuote> {
  // Allbridge does not have a simple quote endpoint without SDK,
  // so we return a fee estimate based on known Stellar bridge fees (~0.3% + flat)
  const sendAmt = parseFloat(amount)
  const feePct = 0.003
  const flatFee = token === "USDC" ? 0.5 : 0.1
  const fee = (sendAmt * feePct + flatFee).toFixed(4)
  const receiveAmount = Math.max(0, sendAmt - parseFloat(fee)).toFixed(4)

  return {
    fromChain,
    toChain,
    token,
    sendAmount: amount,
    receiveAmount,
    fee,
    estimatedMinutes: fromChain === "STELLAR" ? 3 : 8,
    provider: "Allbridge Core",
  }
}

export interface SupportedBridge {
  chains: BridgeChain[]
  tokens: string[]
  note: string
}

export function getSupportedBridges(): SupportedBridge {
  return {
    chains: ["STELLAR", "ETH", "BSC", "POL", "ARB"],
    tokens: ["USDC", "USDT"],
    note: "Initiate bridge on Stellar side; Allbridge relays to destination chain",
  }
}
