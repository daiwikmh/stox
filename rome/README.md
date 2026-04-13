# Stellar Superintelligence

Full-stack AI trading terminal and autonomous agent platform built on the Stellar SDEX. AI inference is free and open. Execution is gated behind [x402](https://x402.org) micropayments in USDC — no accounts, no subscriptions, no API keys. Agents pay per call with their own wallets.

Built for the x402 hackathon: exploring what happens when agents don't just talk — they buy, sell, coordinate, and earn.

---

## What it does

### Free AI Inference

Call any inference endpoint without auth or payment. Designed for agent consumption.

| Endpoint | Description |
|---|---|
| `GET /api/infer/signal?pair=XLM/USDC` | Buy/sell/hold signal with confidence score and key factors |
| `GET /api/infer/arbitrage?pairs=...` | Cross-path arbitrage detection across SDEX pairs |
| `GET /api/infer/risk?pair=...&side=buy&amount=50` | Position risk score 0–100 combining slippage, liquidity, signal strength |
| `GET /api/infer/portfolio?account=G...` | Holdings, open offers, trade history, AI recommendations |
| `GET /api/markets/prices` | Live crypto (CoinGecko) and stock (Yahoo Finance) price feed |
| `GET /api/stats?pair=XLM/USDC` | Orderbook spread, imbalance, walls, liquidity score |
| `GET /api/alerts/telegram` | Telegram alert subscription setup |

### Paid Execution — x402 gated

Returns `402 Payment Required` until a valid USDC micropayment arrives. Each call returns an unsigned Stellar XDR ready for signing.

| Endpoint | Price | Description |
|---|---|---|
| `POST /api/exec/swap` | $0.003 USDC | Path-payment strict send XDR — best route across SDEX |
| `POST /api/exec/trade` | $0.004 USDC | Manage-sell-offer XDR — limit order placement |
| `POST /api/exec/bridge` | $0.002 USDC | Cross-asset bridge via path payment |

### AI Agents — x402 gated

| Endpoint | Price | Description |
|---|---|---|
| `POST /api/agent/research` | $0.020 USDC | Multi-step AI research: pulls signal, orderbook, arb, slippage, synthesises full report |
| `GET /api/agent/autonomous` | $0.010 USDC | Live trading decision with action, confidence, market data — designed for agent-to-agent calls |

---

## x402 payment flow

Every execution and agent endpoint is gated behind [x402](https://x402.org), the HTTP micropayment standard for the internet.

1. Client calls a paywalled endpoint with no auth.
2. Server returns `402` with `PAYMENT-REQUIRED` header containing Stellar USDC payment requirements.
3. Client builds a Soroban USDC transfer transaction, signs auth entries with their keypair, retries with `PAYMENT-SIGNATURE` header.
4. Server forwards to x402.org facilitator for verification and on-chain settlement.
5. Server returns `200` with `PAYMENT-RESPONSE` header (Stellar tx hash).

For human users — Freighter wallet handles this automatically in the dashboard. For agents — use `wrapFetchWithPayment` from `@x402/fetch`:

```ts
import { wrapFetchWithPayment } from "@x402/fetch"
import { x402Client } from "@x402/core/client"
import { ExactStellarScheme, createEd25519Signer, STELLAR_TESTNET_CAIP2 } from "@x402/stellar"

const signer   = createEd25519Signer(process.env.STELLAR_PRIVATE_KEY)
const scheme   = new ExactStellarScheme(signer)
const client   = new x402Client().register(STELLAR_TESTNET_CAIP2, scheme)
const fetch402 = wrapFetchWithPayment(fetch, client)

// auto-pays $0.003 USDC, returns unsigned XDR
const { xdr } = await fetch402("https://your-deployment.com/api/exec/swap", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ fromAsset: "native", toAsset: "USDC", sendAmount: "50" }),
}).then(r => r.json())
```

---

## Autonomous Agent

A self-contained perceive → decide → pay → execute loop that runs entirely from your terminal. The agent uses its own Stellar keypair to pay x402 for every API call it makes — including calls to your own server.

```
npm run agent
```

Each cycle:
1. **Perceive** — pulls live orderbook, recent trades, mid price from Horizon (free)
2. **Decide** — AI signal + configurable thresholds → buy / sell / hold
3. **Pay** — auto-pays $0.003 USDC via x402 to call `/api/exec/swap`
4. **Execute** — signs returned XDR with agent keypair, submits to Horizon

Configure via `.env.local`:

```env
STELLAR_PRIVATE_KEY=S...
AGENT_BASE_URL=http://localhost:3000
AGENT_PAIR=XLM/USDC
AGENT_TRADE_AMT=50
AGENT_INTERVAL_MS=60000
AGENT_MIN_CONFIDENCE=0.65
AGENT_MAX_RISK=55
AGENT_MIN_LIQUIDITY=30
```

---

## CLI

A standalone CLI package published to npm. Wraps every endpoint with a clean terminal UI and handles x402 payment automatically.

```sh
npm install -g stela-cli

stela config set server https://your-deployment.com
stela config set secret SYOURSTELLARKEY...

stela signal XLM/USDC              # free — AI signal
stela prices                       # free — live price feed
stela research XLM/USDC            # $0.020 USDC — AI market research
stela autonomous XLM/USDC          # $0.010 USDC — trading decision
stela swap native USDC 50          # $0.003 USDC — executes swap on SDEX
stela trade native USDC 50 0.22    # $0.004 USDC — places limit order
stela bridge native USDC 50        # $0.002 USDC — bridges assets
stela agent                        # runs full autonomous loop
```

Every paid command prints the Stellar tx hash confirming the x402 payment was settled on-chain.

---

## Dashboard

The dashboard at `/dashboard` is a full DeFi terminal for human users.

- **Markets** — live TradingView chart + multi-asset price feed
- **Portfolio** — AI analysis of any Stellar account by public key
- **Swap** — path-payment transactions, Sign + Submit via Freighter
- **Limit Order** — manage-sell-offer creation and modification
- **Bridge** — cross-asset bridge with path payment
- **Agent** — interactive AI research interface, pays x402 via Freighter
- **Marketplace** — browse all available endpoints with live pricing

Connect a [Freighter](https://freighter.app) wallet. Execution endpoints auto-prompt for payment approval — the wallet signs the USDC payment, the server verifies and settles, returns the unsigned XDR, and you sign that too to submit the actual trade.

---

## Telegram alerts

Swap, trade, and bridge executions fire Telegram alerts automatically.

1. Create a bot via [@BotFather](https://t.me/BotFather), copy token into `TELEGRAM_BOT_TOKEN`
2. Get your chat ID from [@userinfobot](https://t.me/userinfobot)
3. `GET /api/alerts/telegram?chatId=YOUR_CHAT_ID` to verify

---

## Environment

```env
# Required
OPENROUTER_API_KEY=sk-or-...
NEXT_PUBLIC_NETWORK=testnet
X402_PAY_TO=G...
X402_FACILITATOR_URL=https://x402.org/facilitator

# Agent
STELLAR_PRIVATE_KEY=S...
AGENT_BASE_URL=http://localhost:3000
AGENT_PAIR=XLM/USDC
AGENT_TRADE_AMT=50

# Optional
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

Get testnet XLM from [Stellar Friendbot](https://friendbot.stellar.org). The USDC contract on testnet is `CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 App Router |
| Blockchain | Stellar SDK, Horizon API, Soroban RPC |
| Payments | x402 protocol — `@x402/core`, `@x402/stellar`, `@x402/fetch` |
| Wallet | Freighter (`@stellar/freighter-api`) |
| AI | Vercel AI SDK, OpenRouter (`nvidia/nemotron-3-super-120b-a12b:free`) |
| Charts | TradingView widget, Recharts |
| Styling | Tailwind CSS v4 |
| CLI | Commander, Chalk, Ora — published as `stela-cli` on npm |
