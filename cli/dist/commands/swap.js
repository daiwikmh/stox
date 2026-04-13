import ora from "ora";
import { loadConfig } from "../config.js";
import { buildClient } from "../client.js";
import { header, row, divider, c, exitWithError } from "../ui.js";
export function registerSwapCommand(program) {
    program
        .command("swap <fromAsset> <toAsset> <amount>")
        .description("swap assets on Stellar SDEX — pays $0.003 USDC via x402, signs + submits")
        .option("-j, --json", "output raw JSON")
        .option("-n, --no-submit", "build and sign but do not submit to Horizon")
        .action(async (fromAsset, toAsset, amount, opts) => {
        const config = loadConfig();
        const spinner = ora("Paying x402, building swap transaction...").start();
        try {
            const { fetch402, sign, submit } = await buildClient(config);
            const res = await fetch402(`${config.server}/api/exec/swap`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fromAsset, toAsset, sendAmount: amount, network: config.network }),
            });
            if (!res.ok) {
                const text = await res.text();
                throw new Error(`${res.status}: ${text.slice(0, 120)}`);
            }
            const data = await res.json();
            if (!data.xdr)
                throw new Error("Server did not return XDR");
            spinner.text = "Signing transaction...";
            const signedXdr = sign(data.xdr);
            let txHash = null;
            if (opts.submit !== false) {
                spinner.text = "Submitting to Horizon...";
                const result = await submit(signedXdr);
                txHash = result.hash;
            }
            spinner.stop();
            if (opts.json) {
                console.log(JSON.stringify({ ...data, txHash }, null, 2));
                return;
            }
            header("Swap Executed");
            row("from", c.info(fromAsset));
            row("to", c.info(toAsset));
            row("amount", amount);
            if (data.estimatedOutput)
                row("est. output", c.info(data.estimatedOutput));
            divider();
            if (txHash) {
                row("tx hash", c.hash(txHash));
                row("explorer", c.dim(`https://stellar.expert/explorer/${config.network}/tx/${txHash}`));
            }
            else {
                row("signed XDR", c.dim(signedXdr.slice(0, 40) + "..."));
            }
            row("paid", c.dim("$0.003 USDC via x402"));
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=swap.js.map