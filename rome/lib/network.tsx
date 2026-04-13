"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type Network = "testnet" | "mainnet"

interface NetworkCtx {
  network: Network
  setNetwork: (n: Network) => void
}

const Ctx = createContext<NetworkCtx>({
  network: "testnet",
  setNetwork: () => {},
})

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [network, setNetworkState] = useState<Network>("testnet")

  useEffect(() => {
    const stored = localStorage.getItem("stellar-network") as Network | null
    const env = process.env.NEXT_PUBLIC_NETWORK as Network | undefined
    if (stored === "testnet" || stored === "mainnet") {
      setNetworkState(stored)
    } else if (env === "testnet" || env === "mainnet") {
      setNetworkState(env)
    }
  }, [])

  function setNetwork(n: Network) {
    localStorage.setItem("stellar-network", n)
    setNetworkState(n)
  }

  return <Ctx.Provider value={{ network, setNetwork }}>{children}</Ctx.Provider>
}

export function useNetwork() {
  return useContext(Ctx)
}

export function horizonUrl(network: Network): string {
  return network === "mainnet"
    ? "https://horizon.stellar.org"
    : "https://horizon-testnet.stellar.org"
}
