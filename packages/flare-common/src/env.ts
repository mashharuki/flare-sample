/**
 * 環境変数まわりの共通ユーティリティ
 */

import "dotenv/config";
import { type Address, getAddress, isAddress } from "viem";
import { privateKeyToAccount } from "viem/accounts";

/** DRY_RUN=false を明示しない限りトランザクションは送らない */
export const DRY_RUN = process.env.DRY_RUN !== "false";

/** 実行モード (DRY RUN / 実行) をコンソールに表示する */
export function logRunMode(dryRun: boolean = DRY_RUN): void {
  console.log(dryRun ? "モード: DRY RUN（送信なし）\n" : "モード: 実行\n");
}

/** 必須の環境変数を取得する。未設定なら例外を投げる */
export function requireEnv(name: string, hint = ".env を確認してください。"): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} が設定されていません。${hint}`);
  }
  return value;
}

/** 0x + 32 バイト (66 文字) 形式の秘密鍵かどうか */
export function isPrivateKey(value: string | undefined): value is `0x${string}` {
  return value?.startsWith("0x") === true && value.length === 66;
}

/**
 * PRIVATE_KEY を検証して取得する。
 * テストネット専用の鍵だけを使うこと。
 */
export function requirePrivateKey(): `0x${string}` {
  const privateKey = process.env.PRIVATE_KEY;
  if (!isPrivateKey(privateKey)) {
    throw new Error(
      "PRIVATE_KEY が正しく設定されていません。.env にテストネット用の秘密鍵 (0x + 64桁) を設定してください。",
    );
  }
  return privateKey;
}

/**
 * 調べる対象のアドレスを決める。
 *
 * 引数の環境変数名を順に見て、アドレスが設定されていればそれを使う。
 * どれも無ければ PRIVATE_KEY から導出する。見つからなければ undefined。
 */
export function resolveAddressFromEnv(...addressEnvNames: string[]): Address | undefined {
  for (const name of addressEnvNames) {
    const value = process.env[name];
    if (!value) continue;
    if (!isAddress(value)) {
      throw new Error(`${name} が無効なアドレスです: ${value}`);
    }
    return getAddress(value);
  }
  const privateKey = process.env.PRIVATE_KEY;
  return isPrivateKey(privateKey) ? privateKeyToAccount(privateKey).address : undefined;
}
