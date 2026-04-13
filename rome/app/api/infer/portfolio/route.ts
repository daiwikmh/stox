import { getAccountBalances, getAccountOffers, getAccountTrades } from "@/lib/horizon"
import { createOpenAI } from "@ai-sdk/openai"
import { generateObject } from "ai"
import { z } from "zod"

export const dynamic = "force-dynamic"

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY!,
})

const schema = z.object({
  summary: z.string(),
  riskLevel: z.enum(["low", "medium", "high"]),
  recommendations: z.array(z.string()).max(4),
  topHoldings: z.array(z.object({ asset: z.string(), note: z.string() })).max(5),
})

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const account = searchParams.get("account")
  const network = searchParams.get("network") ?? process.env.NEXT_PUBLIC_NETWORK ?? "testnet"

  if (!account) {
    return Response.json({ error: "Missing required param: account" }, { status: 400 })
  }

  const [balances, offers, trades] = await Promise.allSettled([
    getAccountBalances(account, network),
    getAccountOffers(account, network),
    getAccountTrades(account, network, 20),
  ])

  const balancesData = balances.status === "fulfilled" ? balances.value : []
  const offersData = offers.status === "fulfilled" ? offers.value : []
  const tradesData = trades.status === "fulfilled" ? trades.value : []

  if (!balancesData.length) {
    return Response.json({ error: "Account not found or no balances" }, { status: 404 })
  }

  try {
    const { object } = await generateObject({
      model: openrouter("nvidia/nemotron-3-super-120b-a12b:free"),
      schema,
      prompt: `You are a Stellar DeFi portfolio analyst. Analyze this account's data and provide a concise portfolio assessment.

Account data: ${JSON.stringify({ balances: balancesData, openOffers: offersData.slice(0, 10), recentTrades: tradesData.slice(0, 10) }, null, 2)}

Provide:
- summary: 2-3 sentences on portfolio composition and activity level
- riskLevel: based on concentration, open offers, and trading frequency
- recommendations: 2-4 actionable suggestions
- topHoldings: list notable assets with brief notes`,
    })

    return Response.json({
      account: account.slice(0, 8) + "...",
      ...object,
      raw: { balances: balancesData, openOffers: offersData, recentTrades: tradesData },
      timestamp: new Date().toISOString(),
    })
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 })
  }
}
