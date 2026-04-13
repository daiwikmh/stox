import chalk from "chalk"

export const c = {
  buy:     (s: string) => chalk.green(s),
  sell:    (s: string) => chalk.red(s),
  hold:    (s: string) => chalk.yellow(s),
  info:    (s: string) => chalk.cyan(s),
  dim:     (s: string) => chalk.dim(s),
  bold:    (s: string) => chalk.bold(s),
  success: (s: string) => chalk.green.bold(s),
  error:   (s: string) => chalk.red.bold(s),
  warn:    (s: string) => chalk.yellow(s),
  label:   (s: string) => chalk.white.bold(s),
  hash:    (s: string) => chalk.magenta(s),
  price:   (s: string) => chalk.white(s),
}

export function signalColor(sig: string) {
  if (sig === "buy")  return c.buy(sig.toUpperCase())
  if (sig === "sell") return c.sell(sig.toUpperCase())
  return c.hold(sig.toUpperCase())
}

export function confidenceBar(val: number, width = 20): string {
  const filled = Math.round(val * width)
  const bar    = "█".repeat(filled) + "░".repeat(width - filled)
  const pct    = (val * 100).toFixed(0).padStart(3)
  return `${chalk.cyan(bar)} ${pct}%`
}

export function riskColor(score: number): string {
  if (score < 35) return chalk.green(score.toFixed(0))
  if (score < 60) return chalk.yellow(score.toFixed(0))
  return chalk.red(score.toFixed(0))
}

export function header(title: string) {
  const line = "─".repeat(title.length + 4)
  console.log()
  console.log(chalk.cyan(`┌${line}┐`))
  console.log(chalk.cyan(`│  ${chalk.bold.white(title)}  │`))
  console.log(chalk.cyan(`└${line}┘`))
  console.log()
}

export function row(label: string, value: string, width = 18) {
  console.log(`  ${chalk.dim(label.padEnd(width))} ${value}`)
}

export function divider() {
  console.log(chalk.dim("  " + "─".repeat(44)))
}

export function formatPrice(price: number | null): string {
  if (price === null) return chalk.dim("n/a")
  return chalk.white("$" + price.toFixed(price < 1 ? 6 : 4))
}

export function formatChange(pct: number | null): string {
  if (pct === null) return chalk.dim("n/a")
  const sign = pct >= 0 ? "+" : ""
  const str  = `${sign}${pct.toFixed(2)}%`
  return pct >= 0 ? chalk.green(str) : chalk.red(str)
}

export function exitWithError(msg: string): never {
  console.error(c.error("Error: ") + msg)
  process.exit(1)
}
