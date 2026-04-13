import {
  Asset,
  Networks,
  Operation,
  Horizon,
  TransactionBuilder,
} from "@stellar/stellar-sdk"
import { horizonBase } from "./horizon"
import type { AssetParam } from "./horizon"

function toStellarAsset(p: AssetParam): Asset {
  if (p.type === "native") return Asset.native()
  return new Asset(p.code, p.issuer)
}

function networkPassphrase(network: string): string {
  return network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET
}

export interface SwapResult {
  xdr: string
  network: string
  passphrase: string
}

export async function buildSwapXdr(
  publicKey: string,
  fromAsset: AssetParam,
  toAsset: AssetParam,
  sendAmount: string,
  minReceive: string,
  network = "testnet"
): Promise<SwapResult> {
  const server = new Horizon.Server(horizonBase(network))
  const account = await server.loadAccount(publicKey)
  const passphrase = networkPassphrase(network)

  const tx = new TransactionBuilder(account, {
    fee: "100000",
    networkPassphrase: passphrase,
  })
    .addOperation(
      Operation.pathPaymentStrictSend({
        sendAsset: toStellarAsset(fromAsset),
        sendAmount,
        destination: publicKey,
        destAsset: toStellarAsset(toAsset),
        destMin: minReceive,
        path: [],
      })
    )
    .setTimeout(300)
    .build()

  return { xdr: tx.toXDR(), network, passphrase }
}

export async function estimateSwapOutput(
  fromAsset: AssetParam,
  toAsset: AssetParam,
  sendAmount: string,
  network = "testnet"
): Promise<string | null> {
  const base = horizonBase(network)
  const src = fromAsset.type === "native"
    ? "source_asset_type=native"
    : `source_asset_type=${fromAsset.type}&source_asset_code=${fromAsset.code}&source_asset_issuer=${fromAsset.issuer}`
  const dst = toAsset.type === "native"
    ? "destination_asset_type=native"
    : `destination_asset_type=${toAsset.type}&destination_asset_code=${toAsset.code}&destination_asset_issuer=${toAsset.issuer}`
  const res = await fetch(`${base}/paths/strict-send?${src}&source_amount=${sendAmount}&${dst}`)
  if (!res.ok) return null
  const data = await res.json()
  const records = data._embedded?.records ?? []
  if (!records.length) return null
  return records[0].destination_asset_amount ?? null
}
