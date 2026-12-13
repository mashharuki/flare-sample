/**
 * スクリプト 06: ダイレクトミント (XRPL → Core Vault の 1 回送金で FXRP をミント)
 *
 * FAssets v1.3 以降の標準のミント方法。
 *   1. XRPL から Core Vault アドレスへ XRP を送金する (メモに受取先の Flare アドレスを入れる)
 *   2. Executor が FDC 証明を使って Flare 上で executeDirectMinting を呼ぶ
 *   3. 受取アドレスに FXRP が届く
 *
 * 用途: firelight-sample の 03:deposit に必要な FTestXRP を用意する。
 *
 * 前提:
 *   - XRPL Testnet のウォレット (XRP 残高あり)
 *     フォーセット: https://xrpl.org/resources/dev-tools/xrp-faucets
 *
 * 環境変数 (.env):
 *   XRPL_SEED         — 送金元 XRPL ウォレットの seed (テストネット専用)
 *   MINT_RECIPIENT    — FXRP を受け取る Flare アドレス (省略時は PRIVATE_KEY のアドレス)
 *   MINT_AMOUNT       — 受け取りたい FXRP の量 (省略時は 2)。手数料は別途上乗せされる
 *   DRY_RUN=false     — 実際に XRPL へ送金する場合のみ設定
 *
 * 注意:
 *   - 送金額が最低手数料を下回ると FXRP は発行されず、送金額は全額手数料として没収される
 *   - 宛先アドレスやメモを間違えると回収できない。必ずテストネットで試すこと
 *   - DRY_RUN=true (デフォルト) では送金しない
 *
 * 実行方法:
 *   bun run 06:direct-mint
 *   DRY_RUN=false bun run 06:direct-mint
 *
 * 参考: https://dev.flare.network/fassets/developer-guides/fassets-mint
 */

import {
  DRY_RUN,
  getContractAddress,
  logRunMode,
  publicClient,
  requireEnv,
  resolveAddressFromEnv,
  runScript,
  toXrplMemoData,
  XRPL_TESTNET_WSS,
} from "@flare-sample/common";
import { erc20Abi, formatUnits, parseUnits } from "viem";
import { Client, Wallet } from "xrpl";
import { ASSET_MANAGER_ABI } from "../constants.js";
import {
  buildDirectMintingMemo,
  computeGrossAmount,
  DIRECT_MINTING_ABI,
} from "../directMinting.js";

/** FXRP / XRP の小数点桁数 (XRP の最小単位 drop と同じ) */
const DECIMALS = 6;
/** FXRP の着金を待つ間隔と上限 */
const POLL_INTERVAL_MS = 10_000;
const POLL_TIMEOUT_MS = 10 * 60_000;

async function main() {
  console.log("=== ダイレクトミント (XRPL → FXRP) ===");
  logRunMode();

  const recipient = resolveAddressFromEnv("MINT_RECIPIENT");
  if (!recipient) {
    throw new Error("MINT_RECIPIENT か PRIVATE_KEY を .env に設定してください。");
  }
  const netAmount = parseUnits(process.env.MINT_AMOUNT ?? "2", DECIMALS);

  // ── 1. オンチェーンから Core Vault のアドレスと手数料を取得する ──────────────
  const assetManager = await getContractAddress("AssetManagerFXRP");
  const [coreVaultAddress, feeBips, minimumFee, executorFee, fxrp] = await Promise.all([
    publicClient.readContract({
      address: assetManager,
      abi: DIRECT_MINTING_ABI,
      functionName: "directMintingPaymentAddress",
    }),
    publicClient.readContract({
      address: assetManager,
      abi: DIRECT_MINTING_ABI,
      functionName: "getDirectMintingFeeBIPS",
    }),
    publicClient.readContract({
      address: assetManager,
      abi: DIRECT_MINTING_ABI,
      functionName: "getDirectMintingMinimumFeeUBA",
    }),
    publicClient.readContract({
      address: assetManager,
      abi: DIRECT_MINTING_ABI,
      functionName: "getDirectMintingExecutorFeeUBA",
    }),
    publicClient.readContract({
      address: assetManager,
      abi: ASSET_MANAGER_ABI,
      functionName: "fAsset",
    }),
  ]);
  const grossAmount = computeGrossAmount(netAmount, { feeBips, minimumFee, executorFee });
  const memoData = toXrplMemoData(buildDirectMintingMemo(recipient));

  console.log("AssetManager (FXRP):", assetManager);
  console.log("Core Vault (XRPL)  :", coreVaultAddress);
  console.log("受取アドレス (Flare):", recipient);
  console.log(`受け取る量         : ${formatUnits(netAmount, DECIMALS)} FXRP`);
  console.log(
    `手数料             : 最低 ${formatUnits(minimumFee, DECIMALS)} / 割合 ${Number(feeBips) / 100}% + Executor ${formatUnits(executorFee, DECIMALS)}`,
  );
  console.log(`XRPL で送る総額    : ${formatUnits(grossAmount, DECIMALS)} XRP`);
  console.log("MemoData           :", memoData);

  if (DRY_RUN) {
    console.log("\n[DRY RUN] 送金はしません。DRY_RUN=false で実行できます。");
    return;
  }

  // ── 2. XRPL から Core Vault へ送金する ───────────────────────────────────
  const wallet = Wallet.fromSeed(requireEnv("XRPL_SEED", ".env.example を参照してください。"));
  console.log("\n送金元 (XRPL)      :", wallet.address);

  const balanceBefore = await publicClient.readContract({
    address: fxrp,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: [recipient],
  });

  const xrplClient = new Client(XRPL_TESTNET_WSS);
  await xrplClient.connect();
  try {
    console.log("XRPL Payment を送信中...");
    const result = await xrplClient.submitAndWait(
      {
        TransactionType: "Payment",
        Account: wallet.address,
        Destination: coreVaultAddress,
        Amount: grossAmount.toString(), // drops
        Memos: [{ Memo: { MemoData: memoData } }],
      },
      { wallet },
    );

    const txResult =
      typeof result.result.meta === "object" ? result.result.meta.TransactionResult : undefined;
    if (txResult !== "tesSUCCESS") {
      throw new Error(`XRPL トランザクションが失敗しました: ${txResult ?? "unknown"}`);
    }
    const txHash = result.result.hash;
    console.log("✅ XRPL 送金完了");
    console.log("  TX ハッシュ :", txHash);
    console.log("  エクスプローラー:", `https://testnet.xrpl.org/transactions/${txHash}`);
  } finally {
    await xrplClient.disconnect();
  }

  // ── 3. Executor が Flare 側で確定するのを待つ ─────────────────────────────
  console.log("\nExecutor による FXRP の発行を待っています (最大 10 分)...");
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const balance = await publicClient.readContract({
      address: fxrp,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [recipient],
    });
    if (balance > balanceBefore) {
      console.log(`✅ FXRP を受け取りました: +${formatUnits(balance - balanceBefore, DECIMALS)}`);
      console.log(`   残高: ${formatUnits(balance, DECIMALS)} FXRP`);
      console.log("\n次のステップ: firelight-sample で bun run 03:deposit");
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  console.log("⚠️ 時間内に着金を確認できませんでした。");
  console.log("  レート制限などで Executor の実行が遅延している可能性があります。");
  console.log(
    "  XRP は Core Vault に残っており、後で bun run 05:get-fxrp-balance で確認できます。",
  );
}

runScript(main);
