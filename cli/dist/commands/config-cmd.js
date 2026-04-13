import chalk from "chalk";
import { loadConfig, saveConfig, setConfigKey, configFilePath } from "../config.js";
import { DEFAULTS } from "../config.js";
import { c, header, row, exitWithError } from "../ui.js";
export function registerConfigCommand(program) {
    const cmd = program
        .command("config")
        .description("manage CLI configuration");
    cmd
        .command("show")
        .description("show current configuration")
        .action(() => {
        const cfg = loadConfig();
        header("Configuration");
        row("file", configFilePath());
        row("server", c.info(cfg.server));
        row("network", cfg.network === "mainnet" ? chalk.green(cfg.network) : chalk.yellow(cfg.network));
        row("secret", cfg.secret ? chalk.dim("S..." + cfg.secret.slice(-4)) : chalk.red("not set"));
        row("pair", cfg.pair);
        row("tradeAmount", cfg.tradeAmount + " USDC");
        row("intervalMs", (cfg.intervalMs / 1000) + "s");
        row("cooldownMs", (cfg.cooldownMs / 1000) + "s");
        console.log();
        console.log(chalk.dim("  thresholds:"));
        row("  minConfidence", (cfg.thresholds.minConfidence * 100).toFixed(0) + "%");
        row("  maxRiskScore", cfg.thresholds.maxRiskScore.toString());
        row("  minLiquidity", cfg.thresholds.minLiquidity.toString());
        console.log();
    });
    cmd
        .command("set <key> <value>")
        .description("set a config value (e.g. secret S..., server https://..., network testnet)")
        .action((key, value) => {
        try {
            setConfigKey(key, value);
            console.log(c.success("✓") + " " + key + " = " + chalk.dim(key.includes("secret") ? "***" : value));
        }
        catch (e) {
            exitWithError(e.message);
        }
    });
    cmd
        .command("reset")
        .description("reset configuration to defaults")
        .action(() => {
        saveConfig({ ...DEFAULTS });
        console.log(c.success("✓") + " config reset to defaults");
    });
}
//# sourceMappingURL=config-cmd.js.map