// Command machine は、Google Cloud で動かした TEE マシンを Coston2 に登録し、
// 手を送り、最後に停止する。
//
// fce（v0.0.3）が登録・送信・停止できるのは fce run で起動したテスト用マシンだけ
// なので、同じ手順をここで行う。手順は fce-tooling の cmd/fce/run.go に合わせている。
//
//	machine register -url URL -keystore FILE -password-file FILE
//	machine pause    -url URL -keystore FILE -password-file FILE
//	machine direct OP_TYPE OP_COMMAND 0xMESSAGE   (PROXY_URL, TEE_ID, DIRECT_API_KEY)
package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"os"
	"os/signal"
	"time"

	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/common/hexutil"
)

const (
	coston2RPC = "https://coston2-api.flare.network/ext/C/rpc"
	recordPath = "janken/deployments/coston2.json"
)

// record は fce が書いたデプロイの記録のうち、ここで使う部分。
type record struct {
	ChainID         uint64         `json:"chainId"`
	FlareTeeManager common.Address `json:"flareTeeManager"`
	ExtensionID     uint64         `json:"extensionId"`
	Versions        []struct {
		CodeHash  common.Hash `json:"codeHash"`
		Platforms []string    `json:"platforms"`
	} `json:"versions"`
}

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	err := run(ctx, os.Args[1:])
	stop()
	if err != nil {
		fmt.Fprintln(os.Stderr, "エラー:", err)
		os.Exit(1)
	}
}

func run(ctx context.Context, args []string) error {
	if len(args) == 0 {
		return errors.New("使い方: machine <register|pause|direct> [引数]")
	}
	if args[0] == "direct" {
		return direct(ctx, args[1:])
	}

	fs := flag.NewFlagSet(args[0], flag.ContinueOnError)
	url := fs.String("url", "", "tee-proxy の公開 URL")
	keystore := fs.String("keystore", "", "署名に使うキーストア")
	passwordFile := fs.String("password-file", "", "キーストアのパスワードのファイル")
	if err := fs.Parse(args[1:]); err != nil {
		return err
	}
	if *url == "" || *keystore == "" || *passwordFile == "" {
		return errors.New("-url、-keystore、-password-file が必要です")
	}

	rec, err := loadRecord(recordPath)
	if err != nil {
		return err
	}
	o, err := newOwner(ctx, rec, *keystore, *passwordFile)
	if err != nil {
		return err
	}
	defer o.client.Close()

	switch args[0] {
	case "register":
		return o.register(ctx, newProxy(*url))
	case "pause":
		return o.pause(ctx, newProxy(*url))
	default:
		return fmt.Errorf("知らないコマンドです: %s", args[0])
	}
}

func loadRecord(path string) (*record, error) {
	b, err := os.ReadFile(path) //nolint:gosec // 固定のパス
	if err != nil {
		return nil, err
	}
	r := new(record)
	if err := json.Unmarshal(b, r); err != nil {
		return nil, fmt.Errorf("%s: %w", path, err)
	}
	if r.ChainID != 114 {
		return nil, fmt.Errorf("%s は Coston2 の記録ではありません（chainId %d）", path, r.ChainID)
	}
	return r, nil
}

// direct は手や結果の要求を TEE に直接送り、TEE の署名を確かめた結果を
// fce direct と同じ「data 0x…」の形で出す。チェーンは通らない。
func direct(ctx context.Context, args []string) error {
	if len(args) != 3 {
		return errors.New("使い方: machine direct OP_TYPE OP_COMMAND 0xMESSAGE")
	}
	url, key, tee := os.Getenv("PROXY_URL"), os.Getenv("DIRECT_API_KEY"), os.Getenv("TEE_ID")
	if url == "" || key == "" || !common.IsHexAddress(tee) {
		return errors.New("環境変数 PROXY_URL、DIRECT_API_KEY、TEE_ID が必要です")
	}
	message, err := hexutil.Decode(args[2])
	if err != nil {
		return fmt.Errorf("メッセージ: %w", err)
	}
	data, err := newProxy(url).ask(ctx, key, args[0], args[1], message, 114, common.HexToAddress(tee), 2*time.Minute)
	if err != nil {
		return err
	}
	fmt.Println("data", hexutil.Encode(data))
	return nil
}
