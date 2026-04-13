import chalk from "chalk";
export const c = {
    buy: (s) => chalk.green(s),
    sell: (s) => chalk.red(s),
    hold: (s) => chalk.yellow(s),
    info: (s) => chalk.cyan(s),
    dim: (s) => chalk.dim(s),
    bold: (s) => chalk.bold(s),
    success: (s) => chalk.green.bold(s),
    error: (s) => chalk.red.bold(s),
    warn: (s) => chalk.yellow(s),
    label: (s) => chalk.white.bold(s),
    hash: (s) => chalk.magenta(s),
    price: (s) => chalk.white(s),
};
export function signalColor(sig) {
    if (sig === "buy")
        return c.buy(sig.toUpperCase());
    if (sig === "sell")
        return c.sell(sig.toUpperCase());
    return c.hold(sig.toUpperCase());
}
export function confidenceBar(val, width = 20) {
    const filled = Math.round(val * width);
    const bar = "█".repeat(filled) + "░".repeat(width - filled);
    const pct = (val * 100).toFixed(0).padStart(3);
    return `${chalk.cyan(bar)} ${pct}%`;
}
export function riskColor(score) {
    if (score < 35)
        return chalk.green(score.toFixed(0));
    if (score < 60)
        return chalk.yellow(score.toFixed(0));
    return chalk.red(score.toFixed(0));
}
export function header(title) {
    const line = "─".repeat(title.length + 4);
    console.log();
    console.log(chalk.cyan(`┌${line}┐`));
    console.log(chalk.cyan(`│  ${chalk.bold.white(title)}  │`));
    console.log(chalk.cyan(`└${line}┘`));
    console.log();
}
export function row(label, value, width = 18) {
    console.log(`  ${chalk.dim(label.padEnd(width))} ${value}`);
}
export function divider() {
    console.log(chalk.dim("  " + "─".repeat(44)));
}
export function formatPrice(price) {
    if (price === null)
        return chalk.dim("n/a");
    return chalk.white("$" + price.toFixed(price < 1 ? 6 : 4));
}
export function formatChange(pct) {
    if (pct === null)
        return chalk.dim("n/a");
    const sign = pct >= 0 ? "+" : "";
    const str = `${sign}${pct.toFixed(2)}%`;
    return pct >= 0 ? chalk.green(str) : chalk.red(str);
}
export function exitWithError(msg) {
    console.error(c.error("Error: ") + msg);
    process.exit(1);
}
//# sourceMappingURL=ui.js.map