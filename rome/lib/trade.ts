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

export interface TradeResult {
  xdr: string
  network: string
  passphrase: string
}

export async function buildManageOfferXdr(
  publicKey: string,
  selling: AssetParam,
  buying: AssetParam,
  amount: string,
  price: string,
  offerId: number,
  network = "testnet"
): Promise<TradeResult> {
  const server = new Horizon.Server(horizonBase(network))
  const account = await server.loadAccount(publicKey)
  const passphrase = networkPassphrase(network)

  const tx = new TransactionBuilder(account, {
    fee: "100000",
    networkPassphrase: passphrase,
  })
    .addOperation(
      Operation.manageSellOffer({
        selling: toStellarAsset(selling),
        buying: toStellarAsset(buying),
        amount,
        price,
        offerId,
      })
    )
    .setTimeout(300)
    .build()

  return { xdr: tx.toXDR(), network, passphrase }
}

export async function buildCancelOfferXdr(
  publicKey: string,
  offerId: number,
  selling: AssetParam,
  buying: AssetParam,
  network = "testnet"
): Promise<TradeResult> {
  return buildManageOfferXdr(publicKey, selling, buying, "0", "1", offerId, network)
}
