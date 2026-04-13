export interface StelaConfig {
    server: string;
    secret: string;
    network: "testnet" | "mainnet";
    pair: string;
    tradeAmount: string;
    intervalMs: number;
    cooldownMs: number;
    thresholds: {
        minConfidence: number;
        maxRiskScore: number;
        minLiquidity: number;
    };
}
export declare const DEFAULTS: StelaConfig;
export declare function loadConfig(): StelaConfig;
export declare function saveConfig(config: StelaConfig): void;
export declare function setConfigKey(key: string, value: string): void;
export declare function configFilePath(): string;
//# sourceMappingURL=config.d.ts.map