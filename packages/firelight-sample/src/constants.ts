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
 * MasterAccountController.vaults() の順で取得する（vaultType 1 = Firelight）。
 *
 * 公式ドキュメント:
 *   https://dev.flare.network/fxrp/firelight
 *   https://dev.flare.network/fxrp/firelight/claim
 */

import {
  findContractAddress,
  MASTER_ACCOUNT_CONTROLLER_ABI,
  publicClient,
} from "@flare-sample/common";
import { type Address, erc20Abi, erc4626Abi, getAddress } from "viem";

// ─── 定数 ────────────────────────────────────────────────────────────────────

/** MasterAccountController.vaults() の vaultType で Firelight を表す値 */
export const VAULT_TYPE_FIRELIGHT = 1;

// ─── ABIs ────────────────────────────────────────────────────────────────────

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
  const address = await findContractAddress("MasterAccountController");
  if (!address) {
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
 * 2. なければ MasterAccountController.vaults() から vaultType=1 を探す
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
    functionName: "vaults",
  });

  const firelight = vaults.find((v) => v.vaultType === VAULT_TYPE_FIRELIGHT);
  if (!firelight) {
    throw new Error(
      "MasterAccountController に Firelight ボールトが登録されていません。FIRELIGHT_VAULT_ADDRESS を .env で指定してください。",
    );
  }
  return { address: firelight.vaultAddress, vaultId: firelight.vaultId };
}

/** UNIX 秒を日本時間の文字列にする */
export function formatTimestamp(seconds: bigint): string {
  return new Date(Number(seconds) * 1000).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo",
  });
}

/** ボールトの資産 (FXRP) とシェア (stXRP) の基本情報 */
export async function readVaultAssetInfo(vaultAddress: Address) {
  const assetAddress = await publicClient.readContract({
    address: vaultAddress,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "asset",
  });
  const [assetSymbol, assetDecimals, shareDecimals] = await Promise.all([
    publicClient.readContract({ address: assetAddress, abi: ASSET_ABI, functionName: "symbol" }),
    publicClient.readContract({ address: assetAddress, abi: ASSET_ABI, functionName: "decimals" }),
    publicClient.readContract({
      address: vaultAddress,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "decimals",
    }),
  ]);
  return { assetAddress, assetSymbol, assetDecimals, shareDecimals };
}
