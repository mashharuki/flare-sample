/**
 * スクリプト 04: 引き出しリクエストを出す（redeem）— DRY RUN デフォルト
 *
 * 学習ポイント:
 *   - Firelight の redeem は「すぐ FXRP が返ってくる」操作ではない
 *       1. redeem(shares, receiver, owner) で stXRP が burn され、
 *          現在のピリオドに引き出しリクエストが記録される
 *       2. ピリオドが終わったら 05 の claimWithdraw(period) で受け取る
 *   - 公式ドキュメントでは、リクエストした時点で報酬（emission）は止まり、
 *     受け取るまでの待機中もスラッシュの対象になりうるとされている
 *     → AMA の P4「報酬とリスク」で話すポイント
 *   - redeem はシェア数を指定、withdraw は資産量を指定（どちらもリクエストになる）
 *
 * 重要:
 *   - DRY_RUN=true（デフォルト）ではトランザクションを送信しません
 *   - テストネット（Coston2）専用
 *
 * 必要な環境変数:
 *   PRIVATE_KEY — テストネット用の秘密鍵
 *
 * 実行方法:
 *   bun run 04:request-redeem
 *
 * 参考: https://dev.flare.network/fxrp/firelight/redeem
 */

import {
  createFlareWalletClient,
  DRY_RUN,
  logRunMode,
  publicClient,
  runScript,
} from "@flare-sample/common";
import { formatUnits, parseUnits } from "viem";
import { FIRELIGHT_VAULT_ABI, formatTimestamp, resolveFirelightVault } from "../constants.js";

// ─── 設定 ─────────────────────────────────────────────────────────────
/** 引き出しリクエストを出す stXRP の量（人が読む単位） */
const REDEEM_SHARES = "0.5";

/**
 * メイン関数
 * @returns
 */
async function main() {
  console.log("=== Firelight 引き出しリクエスト（redeem） ===");
  logRunMode();

  const { client: walletClient } = createFlareWalletClient();
  const account = walletClient.account.address;
  // ── 0. ボールトの情報を取得 ─────────────────────────────────────────────s
  const vault = await resolveFirelightVault();

  // ── 1. 引き出しリクエストの量を計算 ─────────────────────────────────────
  const shareDecimals = await publicClient.readContract({
    address: vault.address,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "decimals",
  });
  const shares = parseUnits(REDEEM_SHARES, shareDecimals);

  // ── 1. 事前チェック ──────────────────────────────────────────────────
  const [maxRedeem, previewAssets, period, periodEnd] = await Promise.all([
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "maxRedeem",
      args: [account],
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "previewRedeem",
      args: [shares],
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "currentPeriod",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "currentPeriodEnd",
    }),
  ]);

  console.log(`リクエスト量   : ${REDEEM_SHARES} stXRP`);
  console.log(`maxRedeem      : ${formatUnits(maxRedeem, shareDecimals)} stXRP`);
  console.log(`previewRedeem  : ${previewAssets} (資産の raw 値)`);
  console.log(
    `記録されるピリオド: ${period}（終了 ${formatTimestamp(periodEnd)} JST の後に受け取り可能）\n`,
  );

  if (shares > maxRedeem) {
    throw new Error("maxRedeem を超えています。02:check-position で残高を確認してください。");
  }

  // ── 2. シミュレーション → 送信 ─────────────────────────────────────────
  // redeem(shares, receiver, owner)。自分で自分の分を引き出すので両方 account
  const { request } = await publicClient.simulateContract({
    account: walletClient.account,
    address: vault.address,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "redeem",
    args: [shares, account, account],
  });
  console.log("シミュレーション OK");

  if (DRY_RUN) {
    console.log("\n[DRY RUN] 送信はしません。DRY_RUN=false で実行できます。");
    return;
  }

  const hash = await walletClient.writeContract(request);
  console.log(`redeem 送信: ${hash}`);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  console.log(
    `完了 (status: ${receipt.status})。ピリオド ${period} が終わったら 05:claim-withdraw を実行してください。`,
  );
}

runScript(main);
