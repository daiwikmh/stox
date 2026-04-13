import { Keypair, Networks, TransactionBuilder } from "@stellar/stellar-sdk";
import { Horizon } from "@stellar/stellar-sdk";
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactStellarScheme, createEd25519Signer, STELLAR_TESTNET_CAIP2, STELLAR_PUBNET_CAIP2, } from "@x402/stellar";
export async function buildClient(config) {
    if (!config.secret) {
        throw new Error("No secret key configured. Run: stela config set secret S...");
    }
    const caip2 = config.network === "mainnet" ? STELLAR_PUBNET_CAIP2 : STELLAR_TESTNET_CAIP2;
    const passphrase = config.network === "mainnet" ? Networks.PUBLIC : Networks.TESTNET;
    const horizonUrl = config.network === "mainnet"
        ? "https://horizon.stellar.org"
        : "https://horizon-testnet.stellar.org";
    const signer = createEd25519Signer(config.secret);
    const scheme = new ExactStellarScheme(signer);
    const client = new x402Client().register(caip2, scheme);
    const fetch402 = wrapFetchWithPayment(fetch, client);
    const keypair = Keypair.fromSecret(config.secret);
    const server = new Horizon.Server(horizonUrl);
    const sign = (xdr) => {
        const tx = TransactionBuilder.fromXDR(xdr, passphrase);
        tx.sign(keypair);
        return tx.toXDR();
    };
    const submit = async (signedXdr) => {
        const tx = TransactionBuilder.fromXDR(signedXdr, passphrase);
        const result = await server.submitTransaction(tx);
        return { hash: result.hash };
    };
    return { fetch402, sign, submit };
}
// free fetch — no x402
export const get = (url) => fetch(url).then(r => r.json());
//# sourceMappingURL=client.js.map