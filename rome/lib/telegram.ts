// Telegram Bot Alert integration

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? ""
const DEFAULT_CHAT_ID = process.env.TELEGRAM_CHAT_ID ?? ""

export interface TelegramAlert {
  chatId?: string
  message: string
  parseMode?: "HTML" | "MarkdownV2"
}

export async function sendTelegramAlert({
  chatId = DEFAULT_CHAT_ID,
  message,
  parseMode = "HTML",
}: TelegramAlert): Promise<boolean> {
  if (!BOT_TOKEN || !chatId) return false
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: parseMode,
      }),
    })
    return res.ok
  } catch {
    return false
  }
}

export function formatSwapAlert(params: {
  pair: string
  fromAsset: string
  toAsset: string
  sendAmount: string
  network: string
  txHash?: string
}): string {
  return [
    `<b>Swap Executed</b>`,
    `Pair: ${params.pair}`,
    `${params.fromAsset} → ${params.toAsset}`,
    `Amount: ${params.sendAmount}`,
    `Network: ${params.network}`,
    params.txHash ? `Tx: <code>${params.txHash.slice(0, 20)}...</code>` : "",
  ].filter(Boolean).join("\n")
}

export function formatTradeAlert(params: {
  selling: string
  buying: string
  amount: string
  price: string
  offerId: number
  network: string
  txHash?: string
}): string {
  const action = params.offerId === 0 ? "Order Placed" : `Order Updated (#${params.offerId})`
  return [
    `<b>${action}</b>`,
    `Sell: ${params.amount} ${params.selling} @ ${params.price} ${params.buying}`,
    `Network: ${params.network}`,
    params.txHash ? `Tx: <code>${params.txHash.slice(0, 20)}...</code>` : "",
  ].filter(Boolean).join("\n")
}

export function formatSignalAlert(params: {
  pair: string
  signal: string
  confidence: number
  reason: string
  price: number | null
}): string {
  const emoji = params.signal === "buy" ? "" : params.signal === "sell" ? "" : ""
  return [
    `${emoji} <b>Signal: ${params.signal.toUpperCase()}</b>`,
    `Pair: ${params.pair}`,
    params.price ? `Price: $${params.price.toFixed(5)}` : "",
    `Confidence: ${(params.confidence * 100).toFixed(0)}%`,
    `Reason: ${params.reason}`,
  ].filter(Boolean).join("\n")
}
