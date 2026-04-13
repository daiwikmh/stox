import type { StelaConfig } from "./config.js";
export interface FetchClient {
    fetch402: typeof fetch;
    sign: (xdr: string) => string;
    submit: (signedXdr: string) => Promise<{
        hash: string;
    }>;
}
export declare function buildClient(config: StelaConfig): Promise<FetchClient>;
export declare const get: (url: string) => Promise<any>;
//# sourceMappingURL=client.d.ts.map