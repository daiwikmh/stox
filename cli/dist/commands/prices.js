import ora from "ora";
import { loadConfig } from "../config.js";
import { get } from "../client.js";
import { header, formatPrice, formatChange, c, exitWithError } from "../ui.js";
export function registerPricesCommand(program) {
    program
        .command("prices")
        .description("show live crypto and stock prices (free)")
        .option("-j, --json", "output raw JSON")
        .action(async (opts) => {
        const config = loadConfig();
        const spinner = ora("Fetching live prices...").start();
        try {
            const data = await get(`${config.server}/api/markets/prices`);
            spinner.stop();
            if (opts.json) {
                console.log(JSON.stringify(data, null, 2));
                return;
            }
            header("Live Prices");
            const pad = 14;
            console.log("  " + c.label("Symbol".padEnd(pad)) +
                c.label("Price".padStart(12)) +
                c.label("24h".padStart(10)) +
                c.label("Volume".padStart(16)));
            console.log("  " + c.dim("─".repeat(50)));
            for (const p of data.prices ?? []) {
                const vol = p.volume24h != null
                    ? (p.volume24h >= 1e9 ? (p.volume24h / 1e9).toFixed(1) + "B"
                        : p.volume24h >= 1e6 ? (p.volume24h / 1e6).toFixed(1) + "M"
                            : p.volume24h.toFixed(0))
                    : c.dim("n/a");
                console.log("  " + c.info(p.symbol.padEnd(pad)) +
                    formatPrice(p.price).padStart(12) +
                    formatChange(p.change24h).padStart(10) +
                    c.dim(String(vol).padStart(16)));
            }
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=prices.js.map