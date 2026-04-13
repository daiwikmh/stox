// Free endpoint — no x402 — manage Telegram alert subscription
import { sendTelegramAlert } from "@/lib/telegram"

export const dynamic = "force-dynamic"

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const chatId = searchParams.get("chatId") ?? process.env.TELEGRAM_CHAT_ID

  if (!chatId) {
    return Response.json({
      error: "No chatId provided. Pass ?chatId=YOUR_CHAT_ID or set TELEGRAM_CHAT_ID env var.",
      setup: [
        "1. Create a Telegram bot via @BotFather and copy the token into TELEGRAM_BOT_TOKEN",
        "2. Get your chat ID: message @userinfobot on Telegram",
        "3. GET /api/alerts/telegram?chatId=<YOUR_CHAT_ID> to verify",
      ],
    }, { status: 400 })
  }

  const ok = await sendTelegramAlert({
    chatId,
    message: [
      "<b>Stellar Superintelligence</b>",
      "",
      "Telegram alerts are active.",
      "You will receive alerts for swap, trade, and bridge transactions.",
      "",
      "<i>Free. No payment required.</i>",
    ].join("\n"),
  })

  if (!ok) {
    return Response.json({
      error: "Failed to send test message. Check TELEGRAM_BOT_TOKEN and chatId.",
    }, { status: 502 })
  }

  return Response.json({ ok: true, chatId, message: "Test alert sent successfully." })
}

export async function POST(req: Request) {
  let body: { chatId?: string; message?: string }
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const { chatId, message } = body
  if (!chatId || !message) {
    return Response.json({ error: "Missing chatId or message" }, { status: 400 })
  }

  const ok = await sendTelegramAlert({ chatId, message })
  return Response.json({ ok })
}
