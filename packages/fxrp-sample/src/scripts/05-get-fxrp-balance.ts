/**
 * スクリプト 05: 自分のウォレットの FXRP 残高を取得
 *
 * 学習ポイント:
 *   - ERC-20 の balanceOf() で残高を取得する基本パターン
 *   - PRIVATE_KEY からウォレットアドレスを導出（秘密鍵で署名は不要）
 *   - C2FLR（ネイティブトークン）と FXRP（ERC-20）の両方を表示
 *
 * 読み取り専用: balanceOf は view 関数のためトランザクション不要
 *   ただし、アドレス導出のために PRIVATE_KEY または ADDRESS を使用
 *
 * 環境変数:
 *   PRIVATE_KEY — ウォレットの秘密鍵（アドレス導出のみに使用、署名なし）
 *   WALLET_ADDRESS — 秘密鍵の代わりに直接アドレスを指定することも可能
 *
 * 実行方法:
 *   bun run 05:get-fxrp-balance
 */

import {
  getContractAddress,
  publicClient,
  resolveAddressFromEnv,
  runScript,
} from "@flare-sample/common";
import { erc20Abi, formatEther, getContract } from "viem";
import { ASSET_MANAGER_ABI } from "../constants.js";

async function main() {
  console.log("=== FXRP 残高確認 ===\n");

  // 優先順位: WALLET_ADDRESS → PRIVATE_KEY から導出
  const walletAddress = resolveAddressFromEnv("WALLET_ADDRESS");
  if (!walletAddress) {
    throw new Error("WALLET_ADDRESS または PRIVATE_KEY を .env に設定してください。");
  }
  console.log("ウォレットアドレス:", walletAddress);

  // FlareContractsRegistry → AssetManagerFXRP → fAsset()
  const assetManagerAddress = await getContractAddress("AssetManagerFXRP");

  const assetManager = getContract({
    address: assetManagerAddress,
    abi: ASSET_MANAGER_ABI,
    client: publicClient,
  });

  const fxrpAddress = await assetManager.read.fAsset();

  const fxrpToken = getContract({
    address: fxrpAddress,
    abi: erc20Abi,
    client: publicClient,
  });

  // C2FLR（ネイティブ）と FXRP（ERC-20）を並列取得
  const [nativeBalance, fxrpBalance, fxrpDecimals, fxrpSymbol] = await Promise.all([
    publicClient.getBalance({ address: walletAddress }),
    fxrpToken.read.balanceOf([walletAddress]),
    fxrpToken.read.decimals(),
    fxrpToken.read.symbol(),
  ]);

  console.log("\n--- 残高 ---");
  console.log("C2FLR (ネイティブ) :", formatEther(nativeBalance), "C2FLR");
  console.log(
    `FXRP               : ${(Number(fxrpBalance) / 10 ** fxrpDecimals).toFixed(6)} ${fxrpSymbol}`,
  );
  console.log(`\nFXRP コントラクト  : ${fxrpAddress}`);

  if (fxrpBalance === 0n) {
    console.log("\n💡 FXRP 残高が 0 です。");
    console.log("   Coston2 フォーセット: https://faucet.flare.network/coston2");
    console.log("   またはスクリプト 04 でミントしてください。");
  }
}

runScript(main);
