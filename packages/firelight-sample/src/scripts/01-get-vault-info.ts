/**
 * スクリプト 01: Firelight ボールトの状態を読む（読み取り専用）
 *
 * 学習ポイント:
 *   - Firelight ボールトは ERC-4626。asset = FXRP、シェア = stXRP
 *   - totalAssets / totalSupply から「1 stXRP が何 FXRP か」が分かる
 *     → 報酬が入ると上がり、スラッシュがあると下がりうる
 *   - 引き出しは「ピリオド」単位で処理される
 *     （リクエストしたピリオドが終わってから受け取れる）
 *
 * AMA で話す内容との対応:
 *   P2「FXRP と stXRP」… stXRP はボールトのシェア。為替レートで価値が決まる
 *   P4「報酬とリスク」… 為替レートは上がるだけとは限らない
 *
 * 実行方法:
 *   bun run 01:vault-info
 *
 * 参考: https://dev.flare.network/fxrp/firelight/status
 */

import { coston2, publicClient, runScript } from "@flare-sample/common";
import { formatUnits } from "viem";
import {
  ASSET_ABI,
  FIRELIGHT_VAULT_ABI,
  formatTimestamp,
  resolveFirelightVault,
} from "../constants.js";

/**
 * main 関数
 *  - Firelight ボールトの状態を読み取り、コンソールに出力する
 */
async function main() {
  console.log("=== Firelight ボールトの状態 ===\n");

  // ── 1. ボールトのアドレスを決める ──────────────────────────────────────
  const vault = await resolveFirelightVault();
  console.log(`ボールト (stXRP) : ${vault.address}`);
  console.log(
    `ボールト ID      : ${vault.vaultId ?? "(手動指定のため不明)"}  ← Smart Accounts の命令で使う`,
  );
  console.log(
    `Explorer         : ${coston2.blockExplorers.default.url}/address/${vault.address}\n`,
  );

  // ── 2. 預ける資産 (FXRP) の情報 ────────────────────────────────────────
  const assetAddress = await publicClient.readContract({
    address: vault.address,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "asset",
  });
  const [assetSymbol, assetDecimals] = await Promise.all([
    publicClient.readContract({
      address: assetAddress,
      abi: ASSET_ABI,
      functionName: "symbol",
    }),
    publicClient.readContract({
      address: assetAddress,
      abi: ASSET_ABI,
      functionName: "decimals",
    }),
  ]);
  console.log(`資産 (asset)     : ${assetSymbol} ${assetAddress}`);

  // ── 3. シェア (stXRP) と総額 ──────────────────────────────────────────
  const [shareSymbol, shareDecimals, totalAssets, totalSupply] = await Promise.all([
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "symbol",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "decimals",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "totalAssets",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "totalSupply",
    }),
  ]);

  console.log(`シェア           : ${shareSymbol}`);
  console.log(`預かり総額       : ${formatUnits(totalAssets, assetDecimals)} ${assetSymbol}`);
  console.log(`発行済みシェア   : ${formatUnits(totalSupply, shareDecimals)} ${shareSymbol}`);

  // ── 4. 為替レート: 1 シェアは何 FXRP か ─────────────────────────────────
  // convertToAssets(1 シェア) を使うのが ERC-4626 の素直なやり方
  const oneShare = 10n ** BigInt(shareDecimals);
  const assetsPerShare = await publicClient.readContract({
    address: vault.address,
    abi: FIRELIGHT_VAULT_ABI,
    functionName: "convertToAssets",
    args: [oneShare],
  });
  console.log(
    `為替レート       : 1 ${shareSymbol} = ${formatUnits(assetsPerShare, assetDecimals)} ${assetSymbol}`,
  );
  console.log("  ※ 報酬がボールトに入ると上がり、スラッシュがあると下がりうる\n");

  // ── 5. ピリオド（引き出しの処理単位） ─────────────────────────────────
  const [period, periodStart, periodEnd, nextEnd] = await Promise.all([
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "currentPeriod",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "currentPeriodStart",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "currentPeriodEnd",
    }),
    publicClient.readContract({
      address: vault.address,
      abi: FIRELIGHT_VAULT_ABI,
      functionName: "nextPeriodEnd",
    }),
  ]);

  console.log(`現在のピリオド   : ${period}`);
  console.log(`  開始           : ${formatTimestamp(periodStart)} (JST)`);
  console.log(`  終了           : ${formatTimestamp(periodEnd)} (JST)`);
  console.log(`次のピリオド終了 : ${formatTimestamp(nextEnd)} (JST)`);
  console.log("\n今引き出しリクエストを出すと、上の「終了」の後に claimWithdraw できる。");
  console.log(
    "（テストネットのピリオドの長さは本番と同じとは限らない。本番の目安は公式ドキュメントで確認）",
  );
}

runScript(main);
