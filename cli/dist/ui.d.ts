export declare const c: {
    buy: (s: string) => string;
    sell: (s: string) => string;
    hold: (s: string) => string;
    info: (s: string) => string;
    dim: (s: string) => string;
    bold: (s: string) => string;
    success: (s: string) => string;
    error: (s: string) => string;
    warn: (s: string) => string;
    label: (s: string) => string;
    hash: (s: string) => string;
    price: (s: string) => string;
};
export declare function signalColor(sig: string): string;
export declare function confidenceBar(val: number, width?: number): string;
export declare function riskColor(score: number): string;
export declare function header(title: string): void;
export declare function row(label: string, value: string, width?: number): void;
export declare function divider(): void;
export declare function formatPrice(price: number | null): string;
export declare function formatChange(pct: number | null): string;
export declare function exitWithError(msg: string): never;
//# sourceMappingURL=ui.d.ts.map