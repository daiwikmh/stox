import ora from "ora";
import { loadConfig } from "../config.js";
import { buildClient } from "../client.js";
import { header, row, divider, signalColor, confidenceBar, riskColor, c, exitWithError } from "../ui.js";
export function registerAutonomousCommand(program) {
    program
        .command("autonomous [pair]")
        .description("fetch a single autonomous trading decision — pays $0.010 USDC via x402")
        .option("-j, --json", "output raw JSON")
        .action(async (pair, opts) => {
        const config = loadConfig();
        const p = pair ?? config.pair;
        const spinner = ora(`Paying x402 and fetching autonomous decision for ${p}...`).start();
        try {
            const { fetch402 } = await buildClient(config);
            const res = await fetch402(`${config.server}/api/agent/autonomous?pair=${encodeURIComponent(p)}`);
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`${res.status}: ${text.slice(0, 120)}`);
            }
            const data = await res.json();
            spinner.stop();
            if (opts.json) {
                console.log(JSON.stringify(data, null, 2));
                return;
            }
            header(`Autonomous Decision  ${p}`);
            row("action", signalColor(data.action ?? "hold"));
            row("reason", data.reason ?? "");
            divider();
            if (data.signal) {
                row("signal", signalColor(data.signal.direction ?? data.signal.signal ?? ""));
                row("confidence", confidenceBar(data.signal.confidence ?? 0));
                if (data.signal.price)
                    row("price", "$" + Number(data.signal.price).toFixed(6));
            }
            if (data.market) {
                divider();
                row("liquidity", riskColor(100 - (data.market.liquidityScore ?? 50)) + " / 100");
                row("spread", c.dim((data.market.spreadPct ?? 0).toFixed(3) + "%"));
            }
            divider();
            row("paid", c.dim("$0.010 USDC via x402"));
            row("payment tx", c.hash(res.headers.get("PAYMENT-RESPONSE") ?? res.headers.get("X-PAYMENT-RESPONSE") ?? "n/a"));
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=autonomous.js.map