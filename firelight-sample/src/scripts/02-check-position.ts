/**
 * スクリプト 02: 自分のポジションを確認する（読み取り専用）
 *
 * 学習ポイント:
 *   - stXRP 残高 (balanceOf) と、それが今いくらの FXRP か (convertToAssets)
 *   - maxDeposit / maxRedeem … ボールト側の上限や状態で 0 になることがある
 *   - withdrawalsOf(period, account) … 出した引き出しリクエストの残り
 *     → ピリオドが終わるまでは受け取れない（その間もスラッシュの対象になりうる）
 *
 * 必要な環境変数（どちらか）:
 *   ACCOUNT_ADDRESS — 見たいアドレス
 *   PRIVATE_KEY     — 未設定ならここからアドレスを導出
 *
 * 実行方法:
 *   bun run 02:check-position
 */

import { formatUnits } from "viem";
import { publicClient } from "../client.js";
import {
	ASSET_ABI,
	FIRELIGHT_VAULT_ABI,
	resolveAccountAddress,
	resolveFirelightVault,
} from "../constants.js";

/** 何ピリオド前までさかのぼって引き出しリクエストを探すか */
const LOOKBACK_PERIODS = 10n;

/**
 * メイン関数
 */
async function main() {
	console.log("=== Firelight ポジション確認 ===\n");

	const account = await resolveAccountAddress();
	if (!account) {
		throw new Error(
			"ACCOUNT_ADDRESS か PRIVATE_KEY を .env に設定してください。",
		);
	}
	const vault = await resolveFirelightVault();
	console.log(`アカウント : ${account}`);
	console.log(`ボールト   : ${vault.address}\n`);

	// ── 0. ボールトの資産 (FXRP) とシェア (stXRP) の情報 ─────────────────────────────
	const assetAddress = await publicClient.readContract({
		address: vault.address,
		abi: FIRELIGHT_VAULT_ABI,
		functionName: "asset",
	});

	// FXRP のシンボルと小数点桁数、stXRP の小数点桁数をまとめて取得
	const [assetSymbol, assetDecimals, shareDecimals] = await Promise.all([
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
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "decimals",
		}),
	]);

	// ── 1. 手元の FXRP と、預けている stXRP ───────────────────────────────
	const [assetBalance, shares] = await Promise.all([
		publicClient.readContract({
			address: assetAddress,
			abi: ASSET_ABI,
			functionName: "balanceOf",
			args: [account],
		}),
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "balanceOf",
			args: [account],
		}),
	]);
	const sharesInAssets = await publicClient.readContract({
		address: vault.address,
		abi: FIRELIGHT_VAULT_ABI,
		functionName: "convertToAssets",
		args: [shares],
	});

	console.log(
		`手元の ${assetSymbol}     : ${formatUnits(assetBalance, assetDecimals)}`,
	);
	console.log(
		`stXRP 残高        : ${formatUnits(shares, shareDecimals)}（≒ ${formatUnits(sharesInAssets, assetDecimals)} ${assetSymbol}）`,
	);

	// ── 2. 今いくらまで預けられる／引き出しリクエストを出せるか ────────────
	const [maxDeposit, maxRedeem] = await Promise.all([
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "maxDeposit",
			args: [account],
		}),
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "maxRedeem",
			args: [account],
		}),
	]);
	console.log(
		`maxDeposit        : ${formatUnits(maxDeposit, assetDecimals)} ${assetSymbol}  ← 0 ならボールトが受付停止か上限到達`,
	);
	console.log(
		`maxRedeem         : ${formatUnits(maxRedeem, shareDecimals)} stXRP\n`,
	);

	// ── 3. 出している引き出しリクエスト ──────────────────────────────────
	const currentPeriod = await publicClient.readContract({
		address: vault.address,
		abi: FIRELIGHT_VAULT_ABI,
		functionName: "currentPeriod",
	});
	const from =
		currentPeriod > LOOKBACK_PERIODS ? currentPeriod - LOOKBACK_PERIODS : 0n;

	console.log(`引き出しリクエスト（ピリオド ${from}〜${currentPeriod}）:`);
	let found = false;
	for (let period = from; period <= currentPeriod; period++) {
		const pending = await publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "withdrawalsOf",
			args: [period, account],
		});
		if (pending === 0n) continue;
		found = true;
		const status =
			period < currentPeriod
				? "受け取り可能（05:claim-withdraw）"
				: "ピリオド終了待ち";
		// 単位（資産かシェアか）は公式ガイドに明記がないため生の値も表示する
		console.log(
			`  ピリオド ${period}: ${pending} (raw, ≒ ${formatUnits(pending, assetDecimals)}) — ${status}`,
		);
	}
	if (!found) {
		console.log("  （なし）");
	}
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
