/**
 * スクリプト 03: FXRP を預けて stXRP を受け取る — DRY RUN デフォルト
 *
 * 学習ポイント:
 *   - ルート B（Firelight UI）で裏側に起きていること
 *       1. FXRP の approve（ボールトに使ってよい量を許可）
 *       2. vault.deposit(assets, receiver)（stXRP がミントされる）
 *   - 事前に maxDeposit と previewDeposit を見て、受け取る stXRP を確認する
 *   - ルート A（Smart Accounts）なら、この 2 つの手順を XRPL の
 *     1 回の支払い（命令 0x11）でまとめて実行できる → 06 を参照
 *
 * 重要:
 *   - DRY_RUN=true（デフォルト）ではトランザクションを送信しません
 *   - 実際に送る場合は .env で DRY_RUN=false を設定してください
 *   - テストネット（Coston2）専用。本番の鍵や資金は使わないこと
 *   - 預けた後の引き出しは即時ではない（04 → ピリオド終了 → 05）
 *
 * 必要な環境変数:
 *   PRIVATE_KEY — テストネット用の秘密鍵（C2FLR と FTestXRP の残高が必要）
 *
 * 実行方法:
 *   bun run 03:deposit
 *
 * 参考: https://dev.flare.network/fxrp/firelight/deposit
 */

import { formatUnits, parseUnits } from "viem";
import { getWalletClient, publicClient } from "../client.js";
import {
	ASSET_ABI,
	DRY_RUN,
	FIRELIGHT_VAULT_ABI,
	resolveFirelightVault,
} from "../constants.js";

// ─── 設定 ─────────────────────────────────────────────────────────────
/** 預ける FXRP の量（人が読む単位）。小さめにしておく */
const DEPOSIT_AMOUNT = "1";

/**
 * メイン関数
 * @returns 
 */
async function main() {
	console.log("=== Firelight に預ける（deposit） ===");
	console.log(DRY_RUN ? "モード: DRY RUN（送信なし）\n" : "モード: 実行\n");

	const walletClient = getWalletClient();
	const account = walletClient.account.address;
	const vault = await resolveFirelightVault();

	const assetAddress = await publicClient.readContract({
		address: vault.address,
		abi: FIRELIGHT_VAULT_ABI,
		functionName: "asset",
	});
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
	const assets = parseUnits(DEPOSIT_AMOUNT, assetDecimals);

	console.log(`アカウント : ${account}`);
	console.log(`ボールト   : ${vault.address}`);
	console.log(`預ける量   : ${DEPOSIT_AMOUNT} ${assetSymbol}\n`);

	// ── 1. 事前チェック ──────────────────────────────────────────────────
	const [balance, maxDeposit, expectedShares, allowance] = await Promise.all([
		publicClient.readContract({
			address: assetAddress,
			abi: ASSET_ABI,
			functionName: "balanceOf",
			args: [account],
		}),
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "maxDeposit",
			args: [account],
		}),
		publicClient.readContract({
			address: vault.address,
			abi: FIRELIGHT_VAULT_ABI,
			functionName: "previewDeposit",
			args: [assets],
		}),
		publicClient.readContract({
			address: assetAddress,
			abi: ASSET_ABI,
			functionName: "allowance",
			args: [account, vault.address],
		}),
	]);

	console.log(
		`手元の残高     : ${formatUnits(balance, assetDecimals)} ${assetSymbol}`,
	);
	console.log(
		`maxDeposit     : ${formatUnits(maxDeposit, assetDecimals)} ${assetSymbol}`,
	);
	console.log(
		`受け取る見込み : ${formatUnits(expectedShares, shareDecimals)} stXRP\n`,
	);

	if (balance < assets) {
		throw new Error(
			`${assetSymbol} が足りません。先に fxrp-sample で FXRP を用意してください。`,
		);
	}
	if (assets > maxDeposit) {
		throw new Error(
			"maxDeposit を超えています（ボールトの上限到達か受付停止の可能性）。",
		);
	}

	// ── 2. approve（不足しているときだけ） ───────────────────────────────
	const needsApprove = allowance < assets;
	if (DRY_RUN) {
		console.log(
			needsApprove
				? `[DRY RUN] approve(${vault.address}, ${assets}) を送る予定`
				: "[DRY RUN] approve は不要（許可量が足りている）",
		);
		if (!needsApprove) {
			// approve 済みなら deposit もシミュレーションできる
			const { result } = await publicClient.simulateContract({
				account: walletClient.account,
				address: vault.address,
				abi: FIRELIGHT_VAULT_ABI,
				functionName: "deposit",
				args: [assets, account],
			});
			console.log(
				`[DRY RUN] deposit のシミュレーション結果: ${formatUnits(result, shareDecimals)} stXRP`,
			);
		} else {
			console.log(
				"[DRY RUN] deposit のシミュレーションは approve 後でないと失敗するため省略",
			);
		}
		console.log("\n送信するには .env で DRY_RUN=false にしてください。");
		return;
	}

	if (needsApprove) {
		// Approve が必要な場合は、まず approve を送信して待つ
		const approveHash = await walletClient.writeContract({
			address: assetAddress,
			abi: ASSET_ABI,
			functionName: "approve",
			args: [vault.address, assets],
		});
		console.log(`approve 送信: ${approveHash}`);
		await publicClient.waitForTransactionReceipt({ hash: approveHash });
	}

	// ── 3. deposit ────────────────────────────────────────────────────────
	const { request } = await publicClient.simulateContract({
		account: walletClient.account,
		address: vault.address,
		abi: FIRELIGHT_VAULT_ABI,
		functionName: "deposit",
		args: [assets, account],
	});
	const depositHash = await walletClient.writeContract(request);
	console.log(`deposit 送信: ${depositHash}`);
	const receipt = await publicClient.waitForTransactionReceipt({
		hash: depositHash,
	});
	console.log(
		`完了 (status: ${receipt.status})。02:check-position で確認できます。`,
	);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
