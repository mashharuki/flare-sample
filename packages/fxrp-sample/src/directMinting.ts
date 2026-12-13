/**
 * ダイレクトミント (XRPL から Core Vault への 1 回の送金) の共通ロジック
 *
 * 公式ドキュメント: https://dev.flare.network/fassets/developer-guides/fassets-mint
 */

import type { Address } from "viem";

/** ダイレクトミントを示す 8 バイトのプレフィックス (DIRECT_MINTING) */
export const DIRECT_MINTING_PREFIX = "4642505266410018";

/** AssetManager のダイレクトミント関連の読み取り関数 (最小限) */
export const DIRECT_MINTING_ABI = [
  {
    name: "directMintingPaymentAddress",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string" }],
  },
  {
    name: "getDirectMintingFeeBIPS",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getDirectMintingMinimumFeeUBA",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    name: "getDirectMintingExecutorFeeUBA",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

/**
 * 32 バイトのダイレクトミント用メモを作る。
 * [8 バイト プレフィックス][4 バイト ゼロ][20 バイト 受取アドレス]
 * Executor を指定しないので、誰でも Flare 側で確定できる。
 */
export function buildDirectMintingMemo(recipient: Address): `0x${string}` {
  return `0x${DIRECT_MINTING_PREFIX}00000000${recipient.slice(2).toLowerCase()}`;
}

export type DirectMintingFees = {
  /** 割合手数料 (BIPS) */
  feeBips: bigint;
  /** 最低ミント手数料 (UBA) */
  minimumFee: bigint;
  /** Executor 手数料 (UBA) */
  executorFee: bigint;
};

const BIPS = 10_000n;

/**
 * 受け取りたい FXRP の量 (net) から、XRPL で送る総額 (gross, UBA) を計算する。
 *
 * ミント手数料 = max(総額 × 割合, 最低手数料)、Executor 手数料は固定で、
 * どちらも送金額から差し引かれる。
 */
export function computeGrossAmount(net: bigint, fees: DirectMintingFees): bigint {
  const withMinimumFee = net + fees.executorFee + fees.minimumFee;
  // 最低手数料の方が大きければ、そのまま足した額で足りる
  if ((withMinimumFee * fees.feeBips) / BIPS <= fees.minimumFee) {
    return withMinimumFee;
  }
  // 割合手数料が効く場合: gross - gross × bips / 10000 - executorFee = net を解く (切り上げ)
  const base = (net + fees.executorFee) * BIPS;
  const divisor = BIPS - fees.feeBips;
  return (base + divisor - 1n) / divisor;
}
