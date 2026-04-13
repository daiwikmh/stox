// browser-only; do not import on server

export async function isFreighterAvailable(): Promise<boolean> {
  if (typeof window === "undefined") return false
  try {
    const { isConnected } = await import("@stellar/freighter-api")
    const r = await isConnected()
    return (r as { isConnected?: boolean }).isConnected ?? false
  } catch {
    return false
  }
}

export async function connectWallet(): Promise<string | null> {
  if (typeof window === "undefined") return null
  const { requestAccess, getAddress } = await import("@stellar/freighter-api")
  await requestAccess()
  const r = await getAddress()
  return (r as { address?: string }).address ?? null
}
