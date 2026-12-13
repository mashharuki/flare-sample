/**
 * Flare Smart Accounts — 共通定数・ABI 定義
 *
 * FlareContractsRegistry のアドレスは全ネットワーク共通。
 * MasterAccountController のアドレスも全ネットワーク共通だが、
 * レジストリ経由で取得することを推奨する。
 *
 * 公式ドキュメント: https://dev.flare.network/smart-accounts/
 */

import { findContractAddress } from "@flare-sample/common";
import type { Address } from "viem";

// ─── 定数 ────────────────────────────────────────────────────────────────────

/**
 * MasterAccountController の既知アドレス (全ネットワーク共通)
 * ※ 動的取得が推奨。`getMasterAccountControllerAddress()` を使用すること。
 */
export const MASTER_ACCOUNT_CONTROLLER_ADDRESS =
  "0x434936d47503353f06750Db1A444DBDC5F0AD37c" as const;

// ─── ABIs ────────────────────────────────────────────────────────────────────

// ─── ヘルパー関数 ─────────────────────────────────────────────────────────────

/**
 * FlareContractRegistry から MasterAccountController アドレスを取得する。
 *
 * ハードコードより動的取得が推奨。ネットワーク移行時にも対応できる。
 */
export async function getMasterAccountControllerAddress(): Promise<Address> {
  // レジストリに未登録の場合は既知アドレスにフォールバック
  return (
    (await findContractAddress("MasterAccountController")) ?? MASTER_ACCOUNT_CONTROLLER_ADDRESS
  );
}
