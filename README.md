# Stellar Superintelligence

Full-stack DeFi intelligence platform on the Stellar blockchain. Six free AI inference endpoints. Three paid execution endpoints gated behind [x402](https://x402.org) micropayments in USDC. No accounts, no subscriptions — agents pay per call.

Built with Next.js 16, Stellar SDK, Freighter wallet, and the Vercel AI SDK.

---

## What it does

**Free intelligence** — call any inference endpoint without auth or payment:

| Endpoint | Description |
|---|---|
| `GET /api/infer/signal` | Buy/sell/hold signal with confidence score |
| `GET /api/infer/orderbook` | Spread, imbalance, walls, liquidity score |
| `GET /api/infer/arbitrage` | Cross-path arbitrage detection on SDEX |
| `GET /api/infer/slippage` | Estimated slippage and average fill price |
| `GET /api/infer/portfolio` | Holdings, open offers, trade history, recommendations |
| `GET /api/infer/risk` | Position risk score (0–100) combining slippage, liquidity, signal |

**Paid execution** — returns HTTP 402 until USDC payment arrives via x402:

| Endpoint | Price | Description |
|---|---|---|
| `POST /api/exec/swap` | 0.003 USDC | Unsigned SDEX path-payment XDR |
| `POST /api/exec/trade` | 0.004 USDC | Unsigned manage-sell-offer XDR |
| `POST /api/exec/bridge` | 0.002 USDC | Cross-chain bridge quote via Allbridge |

**AI agent** — multi-step autonomous research:

| Endpoint | Price | Description |
|---|---|---|
| `POST /api/agent/research` | 0.020 USDC | Pulls signal, orderbook, arb, slippage, synthesises full report |

**Discovery** — free, designed for agent consumption:

| Endpoint | Description |
|---|---|
| `GET /api/catalog` | Machine-readable service list with params and prices |
| `GET /api/market/listings` | Full listings with copy-paste code examples |

---

## x402 payment flow

Execution and agent endpoints are gated behind [x402](https://x402.org), the HTTP micropayment protocol. The flow:

1. Client calls a paywalled endpoint — no auth header needed.
2. Server returns `402 Payment Required` with `X-PAYMENT-REQUIRED` header containing Stellar USDC payment details.
3. Client signs a Stellar transaction and retries with `X-PAYMENT` header.
4. Server verifies and settles via the x402 facilitator, returns `200` with `X-PAYMENT-RESPONSE`.

For human users, the dashboard handles this automatically via Freighter wallet. For agents, use `@x402/fetch`:

```ts
import { wrapFetchWithPayment } from "@x402/fetch"
import { createEd25519Signer } from "@x402/stellar"

const signer = await createEd25519Signer(process.env.STELLAR_SECRET)
const fetch402 = wrapFetchWithPayment(fetch, signer)

const { xdr, passphrase } = await (
  await fetch402("/api/exec/swap", {
    method: "POST",
    body: JSON.stringify({
      publicKey,
      fromAsset: "XLM",
      toAsset: "USDC",
      sendAmount: "100",
    }),
  })
).json()
```

---

## Project structure

```
rome/
  app/
    api/
      infer/          # Free intelligence routes (signal, orderbook, arb, slippage, portfolio, risk)
      exec/           # Paid execution routes (swap, trade, bridge)
      agent/research/ # Paid AI research agent
      stats/          # Orderbook stats for dashboard polling
      markets/prices/ # CoinGecko + Yahoo Finance price feed
      catalog/        # Machine-readable service catalog
      market/listings/ # Full listings with code examples
      alerts/telegram/ # Telegram alert subscription
    dashboard/        # Dashboard page (orchestrator only, ~120 lines)
    docs/             # Docs pages
    page.tsx          # Landing page
  components/
    dashboard/        # One file per panel (Sidebar, Header, StatsBar, etc.)
    landing/          # Landing page components (canvas, header, sections)
    ui/               # Shared UI primitives (Button)
  lib/
    inference/        # AI inference logic (signal, orderbook, arb, slippage)
    x402.ts           # x402 middleware (withX402 wrapper)
    swap.ts           # SDEX path-payment XDR builder
    trade.ts          # Manage-sell-offer XDR builder
    bridge.ts         # Allbridge cross-chain quote
    freighter.ts      # Freighter wallet integration
    horizon.ts        # Stellar Horizon client
    config.ts         # Service definitions and site config
  src/
    types/            # Shared TypeScript types
    hooks/            # useStats polling hook
    utils/            # Formatting helpers
    configs/          # Dashboard tab/section constants
```

---

## Getting started

**1. Clone and install**

```bash
git clone <repo>
cd rome
npm install
```

**2. Configure environment**

Copy `.env.local.example` to `.env.local` and fill in:

```env
OPENROUTER_API_KEY=sk-or-...         # From openrouter.ai — used by inference + agent routes
NEXT_PUBLIC_NETWORK=testnet          # testnet or mainnet
X402_PAY_TO=G...                     # Your Stellar account to receive payments
X402_FACILITATOR_URL=https://x402.org/facilitator

# Telegram alerts (optional)
TELEGRAM_BOT_TOKEN=...               # From @BotFather
TELEGRAM_CHAT_ID=...                 # From @userinfobot on Telegram
```

**3. Run**

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Networks

Set `NEXT_PUBLIC_NETWORK=testnet` for development (default). USDC on testnet is the Stellar testnet USDC asset. Switch to `mainnet` for production — the x402 middleware automatically uses the correct USDC contract.

Get testnet XLM from the [Stellar Friendbot](https://friendbot.stellar.org).

---

## Dashboard

The dashboard at `/dashboard` is a full DeFi terminal:

- **Markets** — live TradingView chart + CoinGecko/Yahoo price feed
- **Portfolio** — AI analysis of any Stellar account
- **Swap** — build and sign SDEX path-payment transactions
- **Limit Order** — create/modify SDEX sell offers
- **Bridge** — cross-chain bridge quotes via Allbridge
- **Agent** — interactive AI research interface
- **Marketplace** — browse all available endpoints

Connect a [Freighter](https://freighter.app) wallet to auto-pay execution endpoints.

---

## Telegram alerts

Swap, trade, and bridge executions fire Telegram alerts automatically. To activate:

1. Create a bot via [@BotFather](https://t.me/BotFather) and copy the token into `TELEGRAM_BOT_TOKEN`.
2. Get your chat ID from [@userinfobot](https://t.me/userinfobot).
3. Call `GET /api/alerts/telegram?chatId=<YOUR_CHAT_ID>` to verify.

---

## Stack

- **Framework** — Next.js 16 (App Router)
- **Blockchain** — Stellar SDK, Horizon API, Freighter wallet
- **Payments** — x402 protocol, `@x402/core`, `@x402/stellar`
- **AI** — Vercel AI SDK, OpenRouter (GPT-4o-mini)
- **Charts** — TradingView widget, Recharts
- **Styling** — Tailwind CSS v4
