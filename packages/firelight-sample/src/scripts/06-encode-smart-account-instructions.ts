/**
 * スクリプト 06: Smart Accounts の Firelight 命令をエンコードする（送信なし）
 *
 * 学習ポイント:
 *   - ルート A（Flare Smart Accounts）では、XRPL の Payment の memo に
 *     32 バイトの命令を入れるだけで、Flare 上の Firelight 操作が動く
 *     → ユーザーは FLR も EVM ウォレットも持たなくてよい
 *   - Firelight は命令タイプ 1（上位 nibble）
 *       0x11 = deposit       （FXRP を預ける）
 *       0x12 = redeem        （引き出しリクエスト）
 *       0x13 = claimWithdraw （ピリオド終了後に受け取る）
 *     0x10（担保予約 + deposit）は legacy。FAssets でミントしてから 0x11 が推奨
 *   - vaultId は MasterAccountController.getVaults() に登録された ID
 *
 * 32 バイトの並び（公式ドキュメントの説明より、0 始まり）:
 *   Byte 0      : 命令 ID（0x11 / 0x12 / 0x13）
 *   Byte 1      : walletId
 *   Byte 2–11   : value（10 バイト）
 *   Byte 12–13  : 未使用
 *   Byte 14–15  : vaultId（2 バイト）
 *   Byte 16–31  : 未使用
 *
 * 注意（公式ドキュメントでまだはっきりしない点）:
 *   - value の単位: deposit は「lots of FXRP」と書かれているが、
 *     lot の定義や桁数は明記されていない
 *   - 0x13 の value は「redeem 時にボールトが emit するパラメータ」とされ、
 *     量なのかピリオド番号なのかが文面からは断定できない
 *   → ここでは「エンコードの形」を学ぶ目的にとどめ、実際に XRPL から送る前に
 *     公式 CLI（smart-accounts CLI）の出力と突き合わせること
 *
 * 実行方法:
 *   bun run 06:encode-instructions
 *
 * 参考: https://dev.flare.network/smart-accounts/fasset-instructions
 */

import { runScript } from "@flare-sample/common";
import { resolveFirelightVault } from "../constants.js";

// ─── 命令 ID ──────────────────────────────────────────────────────────
const FirelightInstruction = {
  /** legacy: 担保予約 + デポジット（新規実装では使わない） */
  CR_DEPOSIT_LEGACY: 0x10,
  DEPOSIT: 0x11,
  REDEEM: 0x12,
  CLAIM_WITHDRAW: 0x13,
} as const;

type FirelightInstructionId = (typeof FirelightInstruction)[keyof typeof FirelightInstruction];

// ─── エンコード / デコード ─────────────────────────────────────────────

/**
 * 数値を byteLen バイトの hex（0 埋め）にする。
 * 桁あふれはエラー
 */
function toHexBytes(value: bigint, byteLen: number): string {
  const max = (1n << BigInt(byteLen * 8)) - 1n;
  if (value < 0n || value > max) {
    throw new Error(`${value} は ${byteLen} バイトに収まりません`);
  }
  return value.toString(16).padStart(byteLen * 2, "0");
}

/**
 * Firelight 命令を 32 バイトのペイメントリファレンスにエンコードする
 *
 * @param id       命令 ID（0x11 / 0x12 / 0x13）
 * @param walletId ウォレット ID（通常 0）
 * @param value    10 バイトの値（意味は命令ごとに異なる。上の注意を参照）
 * @param vaultId  MasterAccountController に登録された Firelight の ID
 */
function encodeFirelightInstruction(
  id: FirelightInstructionId,
  walletId: number,
  value: bigint,
  vaultId: bigint,
): `0x${string}` {
  const hex =
    toHexBytes(BigInt(id), 1) +
    toHexBytes(BigInt(walletId), 1) +
    toHexBytes(value, 10) +
    "0000" + // Byte 12–13: 未使用
    toHexBytes(vaultId, 2) +
    "0".repeat(32); // Byte 16–31: 未使用
  return `0x${hex}`;
}

/**
 * 32 バイトのリファレンスを読み戻す（XRPL の memo を確認するときに使う）
 */
function decodeFirelightInstruction(ref: `0x${string}`) {
  const hex = ref.slice(2);
  if (hex.length !== 64) {
    throw new Error("32 バイト（64 hex 文字）ではありません");
  }
  return {
    id: Number.parseInt(hex.slice(0, 2), 16),
    walletId: Number.parseInt(hex.slice(2, 4), 16),
    value: BigInt(`0x${hex.slice(4, 24)}`),
    vaultId: BigInt(`0x${hex.slice(28, 32)}`),
  };
}

const NAMES: Record<number, string> = {
  [FirelightInstruction.CR_DEPOSIT_LEGACY]: "Firelight: 担保予約 + deposit (legacy)",
  [FirelightInstruction.DEPOSIT]: "Firelight: deposit",
  [FirelightInstruction.REDEEM]: "Firelight: redeem（引き出しリクエスト）",
  [FirelightInstruction.CLAIM_WITHDRAW]: "Firelight: claimWithdraw（受け取り）",
};

// ─── 実行例 ───────────────────────────────────────────────────────────

/**
 * メイン関数
 */
async function main() {
  console.log("=== Smart Accounts: Firelight 命令のエンコード ===\n");

  // vaultId はチェーンから取得（取れなければ 1 を仮置き）
  let vaultId = 1n;
  try {
    const vault = await resolveFirelightVault();
    if (vault.vaultId !== undefined) {
      vaultId = vault.vaultId;
      console.log(`Firelight vaultId = ${vaultId}（${vault.address}）\n`);
    }
  } catch {
    console.log("vaultId を取得できなかったので 1 を仮に使います\n");
  }

  const walletId = 0;
  const examples: {
    id: FirelightInstructionId;
    value: bigint;
    note: string;
  }[] = [
    { id: FirelightInstruction.DEPOSIT, value: 10n, note: "value = 預ける量" },
    {
      id: FirelightInstruction.REDEEM,
      value: 10n,
      note: "value = 引き出しリクエストの量",
    },
    {
      id: FirelightInstruction.CLAIM_WITHDRAW,
      value: 0n,
      note: "value = redeem 時にボールトが出したパラメータ（要確認）",
    },
  ];

  for (const ex of examples) {
    const ref = encodeFirelightInstruction(ex.id, walletId, ex.value, vaultId);
    const decoded = decodeFirelightInstruction(ref);
    console.log(`${NAMES[ex.id]}`);
    console.log(`  ${ex.note}`);
    console.log(`  memo : ${ref}`);
    console.log(
      `  読み戻し: id=0x${decoded.id.toString(16)}, walletId=${decoded.walletId}, value=${decoded.value}, vaultId=${decoded.vaultId}\n`,
    );
  }

  console.log(
    "この 32 バイトを XRPL の Payment の memo に入れて送ると、Flare 側でスマートアカウントが Firelight を操作する。",
  );
  console.log("このスクリプトは何も送信しません。");
}

runScript(main);
