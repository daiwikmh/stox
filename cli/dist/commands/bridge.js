import ora from "ora";
import { loadConfig } from "../config.js";
import { buildClient } from "../client.js";
import { header, row, divider, c, exitWithError } from "../ui.js";
export function registerBridgeCommand(program) {
    program
        .command("bridge <fromAsset> <toAsset> <amount>")
        .description("bridge assets via Stellar path payment — pays $0.002 USDC via x402, signs + submits")
        .option("-d, --destination <address>", "destination Stellar address (default: own account)")
        .option("-j, --json", "output raw JSON")
        .option("-n, --no-submit", "build and sign but do not submit")
        .action(async (fromAsset, toAsset, amount, opts) => {
        const config = loadConfig();
        const spinner = ora("Paying x402, building bridge transaction...").start();
        try {
            const { fetch402, sign, submit } = await buildClient(config);
            const res = await fetch402(`${config.server}/api/exec/bridge`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    fromAsset,
                    toAsset,
                    amount,
                    destination: opts.destination,
                    network: config.network,
                }),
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
            header("Bridge Executed");
            row("from", c.info(fromAsset));
            row("to", c.info(toAsset));
            row("amount", amount);
            if (opts.destination)
                row("destination", c.dim(opts.destination.slice(0, 10) + "..."));
            divider();
            if (txHash) {
                row("tx hash", c.hash(txHash));
                row("explorer", c.dim(`https://stellar.expert/explorer/${config.network}/tx/${txHash}`));
            }
            row("paid", c.dim("$0.002 USDC via x402"));
            console.log();
        }
        catch (e) {
            spinner.fail();
            exitWithError(e.message);
        }
    });
}
//# sourceMappingURL=bridge.js.map