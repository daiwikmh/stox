import { Keypair, Networks, Transaction, TransactionBuilder } from "@stellar/stellar-sdk"
import { Horizon } from "@stellar/stellar-sdk"
import { wrapFetchWithPayment } from "@x402/fetch"
import { x402Client } from "@x402/core/client"
import {
  ExactStellarScheme,
  createEd25519Signer,
  STELLAR_TESTNET_CAIP2,
  STELLAR_PUBNET_CAIP2,
} from "@x402/stellar"
import type { StelaConfig } from "./config.js"

export interface FetchClient {
  fetch402: typeof fetch
  sign: (xdr: string) => string
  submit: (signedXdr: string) => Promise<{ hash: string }>
}

export async function buildClient(config: StelaConfig): Promise<FetchClient> {
  if (!config.secret) {
    throw new Error("No secret key configured. Run: stela config set secret S...")
  }
  const caip2      = config.network === "mainnet" ? STELLAR_PUBNET_CAIP2 : STELLAR_TESTNET_CAIP2
  const passphrase = config.network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET
  const horizonUrl = config.network === "mainnet"
    ? "https://horizon.stellar.org"
    : "https://horizon-testnet.stellar.org"

  const signer   = createEd25519Signer(config.secret)
  const scheme   = new ExactStellarScheme(signer)
  const client   = new x402Client().register(caip2, scheme)
  const fetch402 = wrapFetchWithPayment(fetch, client)
  const keypair  = Keypair.fromSecret(config.secret)
  const server   = new Horizon.Server(horizonUrl)

  const sign = (xdr: string): string => {
    const tx = TransactionBuilder.fromXDR(xdr, passphrase) as Transaction
    tx.sign(keypair)
    return tx.toXDR()
  }

  const submit = async (signedXdr: string): Promise<{ hash: string }> => {
    const tx     = TransactionBuilder.fromXDR(signedXdr, passphrase) as Transaction
    const result = await server.submitTransaction(tx)
    return { hash: result.hash }
  }

  return { fetch402, sign, submit }
}

// free fetch — no x402
export const get = (url: string) => fetch(url).then(r => r.json())
