/**
 * 署名用ウォレットクライアントの生成
 */

import { createWalletClient, http } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { coston2 } from "./chain.js";
import { requirePrivateKey } from "./env.js";

/**
 * PRIVATE_KEY から Coston2 用のウォレットクライアントを作る。
 * トランザクションを送信するスクリプトで使う。
 */
export function createFlareWalletClient() {
  const account = privateKeyToAccount(requirePrivateKey());
  return {
    client: createWalletClient({ account, chain: coston2, transport: http() }),
    account,
  };
}
