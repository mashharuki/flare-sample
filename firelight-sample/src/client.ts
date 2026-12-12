/**
 * Viem パブリッククライアントの共通設定
 *
 * Flare Coston2 テストネット (Chain ID: 114) に接続する。
 * 環境変数 FLARE_RPC_URL でエンドポイントを上書き可能。
 */

import "dotenv/config";
import {
	createPublicClient,
	createWalletClient,
	defineChain,
	http,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";

/** 
 * Flare Coston2 テストネット (Chain ID: 114)
 */
export const coston2 = defineChain({
	id: 114,
	name: "Flare Testnet Coston2",
	nativeCurrency: { name: "Coston2 Flare", symbol: "C2FLR", decimals: 18 },
	rpcUrls: {
		default: {
			http: [
				process.env.FLARE_RPC_URL ??
					"https://coston2-api.flare.network/ext/C/rpc",
			],
		},
	},
	blockExplorers: {
		default: {
			name: "Coston2 Explorer",
			url: "https://coston2-explorer.flare.network",
		},
	},
});

/** 
 * Coston2 に接続した viem パブリッククライアント
 */
export const publicClient = createPublicClient({
	chain: coston2,
	transport: http(),
});

/**
 * 署名用のウォレットクライアントを作る（03〜05 の書き込みスクリプト用）
 *
 * PRIVATE_KEY はテストネット専用の鍵だけを使うこと。
 */
export function getWalletClient() {
	const privateKey = process.env.PRIVATE_KEY;
	if (!privateKey?.startsWith("0x") || privateKey.length !== 66) {
		throw new Error(
			"PRIVATE_KEY が設定されていません。.env にテストネット用の秘密鍵を設定してください。",
		);
	}
	const account = privateKeyToAccount(privateKey as `0x${string}`);
	return createWalletClient({ account, chain: coston2, transport: http() });
}
