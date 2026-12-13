/**
 * スクリプト 05: 終わったピリオドの引き出しを受け取る — DRY RUN デフォルト
 *
 * 学習ポイント:
 *   - claimWithdraw(period) は「終わったピリオド」だけ受け取れる
 *   - 受け取りは自動ではない。ピリオドごとに自分でトランザクションを送る
 *     （公式ドキュメントでいう 2 ステップ目の「手動 withdraw」）
 *   - eth_call（simulateContract）で先に受け取れる量を確かめてから送る
 *
 * 重要:
 *   - DRY_RUN=true（デフォルト）ではトランザクションを送信しません
 *   - テストネット（Coston2）専用
 *
 * 必要な環境変数:
 *   PRIVATE_KEY — テストネット用の秘密鍵
 *
 * 実行方法:
 *   bun run 05:claim-withdraw
 *
 * 参考: https://dev.flare.network/fxrp/firelight/claim
 */

import {
  createFlareWalletClient,
  DRY_RUN,
  logRunMode,
  publicClient,
  runScript,
} from "@flare-sample/common";
import { FIRELIGHT_VAULT_ABI, resolveFirelightVault } from "../constants.js";

/** 何ピリオド前までさかのぼるか */
const LOOKBACK_PERIODS = 10n;

/**
 * メイン関数
 * @returns
 */
async function main() {
  console.log("=== Firelight 引き出しの受け取り（claimWithdraw） ===");
  logRunMode();

  const { client: walletClient } = createFlareWalletClient();
  const account = walletClient.account.address;
  const vault = await resolveFirelightVault();

  const currentPeriod = await publicClient.readContract({
    address: vault.address,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "currentPeriod",
  });
  const from = currentPeriod > LOOKBACK_PERIODS ? currentPeriod - LOOKBACK_PERIODS : 0n;

  // ── 1. 受け取れるピリオドを探す（現在のピリオドは対象外） ───────────────
  const claimable: { period: bigint; amount: bigint }[] = [];
  for (let period = from; period < currentPeriod; period++) {
    const pending = await publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "withdrawalsOf",
      args: [period, account],
    });
    if (pending === 0n) continue;

    // 実際に受け取れる量をシミュレーションで確認
    const { result } = await publicClient.simulateContract({
      account: walletClient.account,
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "claimWithdraw",
      args: [period],
    });
    if (result > 0n) {
      claimable.push({ period, amount: result });
    }
  }

  if (claimable.length === 0) {
    console.log(
      `受け取れる引き出しはありません（ピリオド ${from}〜${currentPeriod - 1n} を確認）。`,
    );
    console.log("現在のピリオドに出したリクエストは、ピリオドが終わるまで受け取れません。");
    return;
  }

  for (const { period, amount } of claimable) {
    console.log(`ピリオド ${period}: ${amount} (資産の raw 値) を受け取れます`);
  }

  if (DRY_RUN) {
    console.log("\n[DRY RUN] 送信はしません。DRY_RUN=false で実行できます。");
    return;
  }

  // ── 2. ピリオドごとに 1 トランザクション ─────────────────────────────
  for (const { period } of claimable) {
    const hash = await walletClient.writeContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "claimWithdraw",
      args: [period],
    });
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    console.log(`ピリオド ${period}: ${hash} (status: ${receipt.status})`);
  }
}

runScript(main);
