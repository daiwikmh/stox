// browser-only payment helper — dynamic imports keep server bundle clean

export async function payAndCall(url: string, publicKey: string): Promise<Response> {
  const network = process.env.NEXT_PUBLIC_NETWORK === "mainnet" ? "stellar:pubnet" : "stellar:testnet"

  const [
    { signTransaction: freighterSign, signAuthEntry: freighterAuth },
    { ExactStellarScheme, getNetworkPassphrase },
    { x402Client },
    { wrapFetchWithPayment },
  ] = await Promise.all([
    import("@stellar/freighter-api"),
    import("@x402/stellar"),
    import("@x402/core/client"),
    import("@x402/fetch"),
  ])

  const passphrase = getNetworkPassphrase(network)

  const signer = {
    address: publicKey,
    signTransaction: async (xdr: string, opts?: { networkPassphrase?: string }) => {
      const res = await freighterSign(xdr, { networkPassphrase: opts?.networkPassphrase ?? passphrase })
      return { signedTxXdr: res.signedTxXdr, signerAddress: res.signerAddress }
    },
    signAuthEntry: async (authEntry: string, opts?: { networkPassphrase?: string }) => {
      const res = await freighterAuth(authEntry, { networkPassphrase: opts?.networkPassphrase ?? passphrase })
      return { signedAuthEntry: res.signedAuthEntry ?? "", signerAddress: res.signerAddress }
    },
  }

  const scheme = new ExactStellarScheme(signer)
  const client = new x402Client().register(network, scheme)
  const fetch402 = wrapFetchWithPayment(fetch, client)
  return fetch402(url)
}
