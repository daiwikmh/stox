import { Command } from "commander";
import { registerConfigCommand } from "./commands/config-cmd.js";
import { registerSignalCommand } from "./commands/signal.js";
import { registerPricesCommand } from "./commands/prices.js";
import { registerResearchCommand } from "./commands/research.js";
import { registerSwapCommand } from "./commands/swap.js";
import { registerTradeCommand } from "./commands/trade.js";
import { registerBridgeCommand } from "./commands/bridge.js";
import { registerAutonomousCommand } from "./commands/autonomous.js";
import { registerAgentCommand } from "./commands/agent.js";
const program = new Command();
program
    .name("stela")
    .description("Stellar Superintelligence CLI — AI trading signals and x402-paid execution on Stellar SDEX")
    .version("0.1.0");
registerConfigCommand(program);
registerSignalCommand(program);
registerPricesCommand(program);
registerResearchCommand(program);
registerSwapCommand(program);
registerTradeCommand(program);
registerBridgeCommand(program);
registerAutonomousCommand(program);
registerAgentCommand(program);
program.parse();
//# sourceMappingURL=index.js.map