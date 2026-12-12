/**
 * Firelight サンプル共通 — 定数・ABI・ヘルパー
 *
 * Firelight ボールトは ERC-4626 ボールト。
 *   - 預ける資産 (asset)  : FXRP（Coston2 では FTestXRP）
 *   - 受け取るシェア      : stXRP（ボールト自身が ERC-20 シェアトークン）
 *
 * 普通の ERC-4626 と違う点:
 *   - withdraw / redeem は「その場で資産が返ってくる」のではなく
 *     「現在のピリオドに紐づく引き出しリクエスト」を作る。
 *     シェア (stXRP) はリクエスト時点で burn される。
 *   - ピリオドが終わった後に claimWithdraw(period) で FXRP を受け取る。
 *
 * アドレスはハードコードせず、FlareContractsRegistry →
 * MasterAccountController.getVaults() の順で取得する（vaultType 1 = Firelight）。
 *
 * 公式ドキュメント:
 *   https://dev.flare.network/fxrp/firelight
 *   https://dev.flare.network/fxrp/firelight/claim
 */

import { type Address, erc20Abi, erc4626Abi, getAddress } from "viem";
import { publicClient } from "./client.js";

// ─── 定数 ────────────────────────────────────────────────────────────────────

/** FlareContractsRegistry — 全 Flare ネットワークで共通のアドレス */
export const FLARE_CONTRACTS_REGISTRY_ADDRESS =
	"0xaD67FE66660Fb8dFE9d6b1b4240d8650e30F6019" as const;

/** MasterAccountController.getVaults() の vaultType で Firelight を表す値 */
export const VAULT_TYPE_FIRELIGHT = 1;

export const ZERO_ADDRESS =
	"0x0000000000000000000000000000000000000000" as const;

/** DRY_RUN=false を明示しない限りトランザクションは送らない */
export const DRY_RUN = process.env.DRY_RUN !== "false";

// ─── ABIs ────────────────────────────────────────────────────────────────────

export const REGISTRY_ABI = [
	{
		name: "getContractAddressByName",
		type: "function",
		stateMutability: "view",
		inputs: [{ name: "_name", type: "string" }],
		outputs: [{ name: "", type: "address" }],
	},
] as const;

/** MasterAccountController ABI（ボールト一覧の取得だけ） */
export const MASTER_ACCOUNT_CONTROLLER_ABI = [
	{
		name: "getVaults",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [
			{
				name: "",
				type: "tuple[]",
				components: [
					{ name: "id", type: "uint256" },
					{ name: "addr", type: "address" },
					{ name: "vaultType", type: "uint8" },
				],
			},
		],
	},
] as const;

/**
 * Firelight 固有の関数（ピリオドと引き出しリクエスト）
 *
 * 公式ガイドのスクリプトで使われている関数だけを載せている。
 * 戻り値の型は uint256 として扱う（ガイドでも数値として読んでいる）。
 */
const FIRELIGHT_EXTRA_ABI = [
	{
		name: "currentPeriod",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "uint256" }],
	},
	{
		name: "currentPeriodStart",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "uint256" }],
	},
	{
		name: "currentPeriodEnd",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "uint256" }],
	},
	{
		name: "nextPeriodEnd",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "uint256" }],
	},
	{
		/** ある期間 (period) に account が出した引き出しリクエストの残量 */
		name: "withdrawalsOf",
		type: "function",
		stateMutability: "view",
		inputs: [
			{ name: "period", type: "uint256" },
			{ name: "account", type: "address" },
		],
		outputs: [{ name: "", type: "uint256" }],
	},
	{
		/** 終わったピリオドの引き出しを受け取る。受け取った資産量を返す */
		name: "claimWithdraw",
		type: "function",
		stateMutability: "nonpayable",
		inputs: [{ name: "period", type: "uint256" }],
		outputs: [{ name: "", type: "uint256" }],
	},
] as const;

/** viem の erc4626Abi に含まれない ERC-20 のメタデータ関数 */
const ERC20_METADATA_ABI = [
	{
		name: "symbol",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "string" }],
	},
	{
		name: "decimals",
		type: "function",
		stateMutability: "view",
		inputs: [],
		outputs: [{ name: "", type: "uint8" }],
	},
] as const;

/** Firelight ボールト ABI = 標準 ERC-4626 + ERC-20 メタデータ + Firelight 固有関数 */
export const FIRELIGHT_VAULT_ABI = [
	...erc4626Abi,
	...ERC20_METADATA_ABI,
	...FIRELIGHT_EXTRA_ABI,
] as const;

/** 預ける資産（FXRP）用の ERC-20 ABI */
export const ASSET_ABI = erc20Abi;

// ─── ヘルパー ─────────────────────────────────────────────────────────────────

/** レジストリから MasterAccountController のアドレスを取得する */
export async function getMasterAccountControllerAddress(): Promise<Address> {
	const address = await publicClient.readContract({
		address: FLARE_CONTRACTS_REGISTRY_ADDRESS,
		abi: REGISTRY_ABI,
		functionName: "getContractAddressByName",
		args: ["MasterAccountController"],
	});
	if (address === ZERO_ADDRESS) {
		throw new Error(
			"レジストリに MasterAccountController が見つかりません。FIRELIGHT_VAULT_ADDRESS を .env で指定してください。",
		);
	}
	return address;
}

/** Firelight ボールトの情報（Smart Accounts の命令で使う vaultId も含む） */
export type FirelightVaultRef = {
	address: Address;
	/** MasterAccountController に登録された ID。手動指定時は undefined */
	vaultId: bigint | undefined;
};

/**
 * Firelight ボールトのアドレスを決める。
 *
 * 1. .env の FIRELIGHT_VAULT_ADDRESS があればそれを使う
 * 2. なければ MasterAccountController.getVaults() から vaultType=1 を探す
 */
export async function resolveFirelightVault(): Promise<FirelightVaultRef> {
	const fromEnv = process.env.FIRELIGHT_VAULT_ADDRESS;
	if (fromEnv) {
		return { address: getAddress(fromEnv), vaultId: undefined };
	}

	const controller = await getMasterAccountControllerAddress();
	const vaults = await publicClient.readContract({
		address: controller,
		abi: MASTER_ACCOUNT_CONTROLLER_ABI,
		functionName: "getVaults",
	});

	const firelight = vaults.find((v) => v.vaultType === VAULT_TYPE_FIRELIGHT);
	if (!firelight) {
		throw new Error(
			"MasterAccountController に Firelight ボールトが登録されていません。FIRELIGHT_VAULT_ADDRESS を .env で指定してください。",
		);
	}
	return { address: firelight.addr, vaultId: firelight.id };
}

/**
 * 調べる対象のアドレスを決める（読み取り専用スクリプト用）。
 * ACCOUNT_ADDRESS → PRIVATE_KEY の順に見る。
 */
export async function resolveAccountAddress(): Promise<Address | undefined> {
	if (process.env.ACCOUNT_ADDRESS) {
		return getAddress(process.env.ACCOUNT_ADDRESS);
	}
	const pk = process.env.PRIVATE_KEY;
	if (pk?.startsWith("0x") && pk.length === 66) {
		const { privateKeyToAccount } = await import("viem/accounts");
		return privateKeyToAccount(pk as `0x${string}`).address;
	}
	return undefined;
}

/** UNIX 秒を日本時間の文字列にする */
export function formatTimestamp(seconds: bigint): string {
	return new Date(Number(seconds) * 1000).toLocaleString("ja-JP", {
		timeZone: "Asia/Tokyo",
	});
}
