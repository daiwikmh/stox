import { Keypair, Networks, Transaction, TransactionBuilder } from "@stellar/stellar-sdk"
import { Horizon } from "@stellar/stellar-sdk"
import { wrapFetchWithPayment } from "@x402/fetch"
import { x402Client } from "@x402/core/client"
import {
  ExactStellarScheme,
  createEd25519Signer,
  getNetworkPassphrase,
  STELLAR_TESTNET_CAIP2,
  STELLAR_PUBNET_CAIP2,
} from "@x402/stellar"
import { config } from "./config.js"

const HORIZON_URL = config.network === "mainnet"
  ? "https://horizon.stellar.org"
  : "https://horizon-testnet.stellar.org"

const NETWORK_PASSPHRASE = config.network === "mainnet"
  ? Networks.PUBLIC
  : Networks.TESTNET

const CAIP2 = config.network === "mainnet" ? STELLAR_PUBNET_CAIP2 : STELLAR_TESTNET_CAIP2

export interface ExecuteResult {
  txHash:       string
  fromAsset:    string
  toAsset:      string
  sendAmount:   string
  estimatedOut: string | null
}

export async function executeSwap(
  publicKey: string,
  fromAsset: string,
  toAsset: string,
  sendAmount: string,
): Promise<ExecuteResult> {
  // build x402 client using agent keypair
  const signer   = await createEd25519Signer(config.secret)
  const scheme   = new ExactStellarScheme(signer)
  const client   = new x402Client().register(CAIP2, scheme)
  const fetch402 = wrapFetchWithPayment(fetch, client)

  // pay x402 — auto intercepts 402, pays USDC, retries
  const res = await fetch402(`${config.baseUrl}/api/exec/swap`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ publicKey, fromAsset, toAsset, sendAmount, network: config.network }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`swap ${res.status}: ${err.slice(0, 120)}`)
  }

  const { xdr, estimatedOutput } = await res.json() as { xdr: string; estimatedOutput?: string }

  // sign the returned unsigned XDR with agent keypair
  const keypair = Keypair.fromSecret(config.secret)
  const tx      = TransactionBuilder.fromXDR(xdr, NETWORK_PASSPHRASE) as Transaction
  tx.sign(keypair)

  // submit to Horizon
  const server = new Horizon.Server(HORIZON_URL)
  const result = await server.submitTransaction(tx)

  return {
    txHash:       result.hash,
    fromAsset,
    toAsset,
    sendAmount,
    estimatedOut: estimatedOutput ?? null,
  }
}
