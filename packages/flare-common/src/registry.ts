/**
 * FlareContractsRegistry まわりの共通定義
 *
 * レジストリのアドレスは全 Flare ネットワークで共通。
 * それ以外のコントラクトアドレスは必ずレジストリ経由で取得する。
 *
 * 公式ドキュメント: https://dev.flare.network/network/guides/flare-contracts-registry
 */

import type { Address } from "viem";
import { publicClient } from "./chain.js";

/** FlareContractsRegistry — 全 Flare ネットワークで共通のアドレス */
export const FLARE_CONTRACTS_REGISTRY_ADDRESS =
  "0xaD67FE66660Fb8dFE9d6b1b4240d8650e30F6019" as const;

export const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as const;

/** FlareContractsRegistry ABI (最小限) */
export const REGISTRY_ABI = [
  {
    name: "getContractAddressByName",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "_name", type: "string" }],
    outputs: [{ name: "", type: "address" }],
  },
] as const;

/**
 * レジストリからコントラクト名でアドレスを取得する。
 * 未登録 (ゼロアドレス) の場合は null を返す。
 */
export async function findContractAddress(name: string): Promise<Address | null> {
  const address = await publicClient.readContract({
    address: FLARE_CONTRACTS_REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getContractAddressByName",
    args: [name],
  });
  return address === ZERO_ADDRESS ? null : address;
}

/** レジストリからコントラクト名でアドレスを取得する。未登録なら例外を投げる */
export async function getContractAddress(name: string): Promise<Address> {
  const address = await findContractAddress(name);
  if (!address) {
    throw new Error(`FlareContractsRegistry に ${name} が登録されていません。`);
  }
  return address;
}
