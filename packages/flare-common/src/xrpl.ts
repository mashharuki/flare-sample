/**
 * XRPL (XRP Ledger) まわりの共通定義
 */

/** XRPL Testnet の WebSocket エンドポイント */
export const XRPL_TESTNET_WSS = "wss://s.altnet.rippletest.net:51233";

/** XRPL Payment の Memo.MemoData 用に、0x を外して大文字 hex に変換する */
export function toXrplMemoData(hex: `0x${string}`): string {
  return hex.slice(2).toUpperCase();
}
