/**
 * スクリプトのエントリーポイント用ユーティリティ
 */

/**
 * スクリプトの main 関数を実行する。
 * 成功時は終了コード 0、失敗時はエラーを表示して終了コード 1 で終了する。
 * (WebSocket などが開いたままでもプロセスが確実に終了する)
 */
export function runScript(main: () => Promise<void>): void {
  main()
    .then(() => process.exit(0))
    .catch((error: unknown) => {
      console.error("エラー:", error);
      process.exit(1);
    });
}
