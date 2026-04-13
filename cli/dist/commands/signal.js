import ora from "ora";
import { loadConfig } from "../config.js";
import { get } from "../client.js";
import { header, row, divider, signalColor, confidenceBar, c, exitWithError } from "../ui.js";
export function registerSignalCommand(program) {
    program
        .command("signal [pair]")
        .description("get AI trading signal for a pair (free)")
        .option("-j, --json", "output raw JSON")
        .action(async (pair, opts) => {
        const config = loadConfig();
        const p = pair ?? config.pair;
        const spinner = ora(`Fetching signal for ${p}...`).start();
        try {
            const data = await get(`${config.server}/api/infer/signal?pair=${encodeURIComponent(p)}`);
            spinner.stop();
            if (opts.json) {
                console.log(JSON.stringify(data, null, 2));
                return;
            }
            header(`Signal  ${p}`);
            row("signal", signalColor(data.signal));
            row("confidence", confidenceBar(data.confidence));
            row("price", data.price != null ? "$" + Number(data.price).toFixed(6) : c.dim("n/a"));
            row("reason", data.reason ?? "");
            divider();
            if (Array.isArray(data.keyFactors)) {
                console.log("  " + c.dim("factors:"));
                for (const f of data.keyFactors)
                    console.log("    " + c.dim("• ") + f);
            }
            console.log();
            row("timestamp", c.dim(data.timestamp ?? new Date().toISOString()));
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=signal.js.map