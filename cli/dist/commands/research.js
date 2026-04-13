import ora from "ora";
import { loadConfig } from "../config.js";
import { buildClient } from "../client.js";
import { header, row, divider, c, exitWithError } from "../ui.js";
export function registerResearchCommand(program) {
    program
        .command("research [pair]")
        .description("AI market research for a pair — pays $0.020 USDC via x402")
        .option("-j, --json", "output raw JSON")
        .action(async (pair, opts) => {
        const config = loadConfig();
        const p = pair ?? config.pair;
        const spinner = ora(`Paying x402 and fetching research for ${p}...`).start();
        try {
            const { fetch402 } = await buildClient(config);
            const res = await fetch402(`${config.server}/api/agent/research`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ pair: p }),
            });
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
            header(`Research  ${p}`);
            row("summary", data.summary ?? "");
            divider();
            if (Array.isArray(data.signals)) {
                console.log("  " + c.dim("signals:"));
                for (const s of data.signals)
                    console.log("    " + c.dim("• ") + s);
            }
            if (Array.isArray(data.risks)) {
                console.log();
                console.log("  " + c.dim("risks:"));
                for (const r of data.risks)
                    console.log("    " + c.dim("• ") + r);
            }
            if (Array.isArray(data.recommendations)) {
                console.log();
                console.log("  " + c.dim("recommendations:"));
                for (const rec of data.recommendations)
                    console.log("    " + c.dim("• ") + rec);
            }
            divider();
            row("paid", c.dim("$0.020 USDC via x402"));
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=research.js.map