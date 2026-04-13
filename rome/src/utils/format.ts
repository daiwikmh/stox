export function ts() {
  return new Date().toLocaleTimeString("en-US", { hour12: false })
}

export function fmt(n: number | null, d = 4) {
  return n === null ? "—" : n.toFixed(d)
}

export function fmtPrice(p: number | null): string {
  if (p === null) return "—"
  if (p >= 1000) return `$${p.toLocaleString("en-US", { maximumFractionDigits: 2 })}`
  if (p >= 1) return `$${p.toFixed(2)}`
  return `$${p.toFixed(5)}`
}

export function fmtChange(c: number | null): string {
  if (c === null) return "—"
  return `${c >= 0 ? "+" : ""}${c.toFixed(2)}%`
}
