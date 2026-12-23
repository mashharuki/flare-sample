# 本物の TEE で動かす（Terraform + Google Cloud）

秘密のじゃんけんを、Google Cloud の Confidential Space（AMD SEV の本物の TEE）で動かします。手元の `fce run` と違い、マシンを動かしている人にも手が見えません。[公式ガイド](https://dev.flare.network/fcc/guides/deploy-on-gcp)のうち、インデクサを使わない構成です。

2026-12-24 に、実際の Google Cloud と Coston2 で一通り動かしました。証跡は「[実際に動かした記録](#実際に動かした記録2026-12-24)」にあります。

> [!WARNING]
> `terraform apply` をすると課金が始まります。使い終わったら、必ず「[5. 片づける](#5-片づける課金を止める)」まで実行してください。

## 作られるもの

```mermaid
flowchart LR
  P[プレイヤー] -- "暗号化した手（HTTP:80）" --> X[tee-proxy<br/>公開の受付]
  X --- R[(Redis / Cloud Storage)]
  subgraph VPC
    X
    R
    T["tee-machine<br/>Confidential Space（公開IPなし）"]
  end
  T -- 仕事を取りに行く --> X
  X -- 読む --> C[Coston2 RPC]
```

VM、Redis、バケット、ファイアウォールは、Flare 公式の [`fcc-node-suite-deployment`](https://github.com/flare-foundation/fcc-node-suite-deployment) のモジュールを、コミットを固定して呼び出します。公式リポジトリにはライセンスの表記がないため、コードはコピーしていません。

| ファイル | 役割 |
|---|---|
| [`main.tf`](main.tf) | API、サービスアカウント、ネットワーク、公式モジュールの呼び出し |
| [`gcp.sh`](gcp.sh) | 登録・対戦・停止の入口 |
| [`machine/`](machine/) | 登録と停止、手の送信をする Go のプログラム。`fce` にはこの機能がない |

拡張の ID、所有者、ガバナンスは `../deployments/coston2.json` から読むので、書き写す必要はありません。

## 料金の目安

動かしている間、**1時間あたり約 0.31 ドル（1日で約 7.4 ドル）** かかります。2026-12-23 に公式の料金ページで見た、**us-central1** の定価の合計です。既定の europe-west1 の単価は確認していません。ディスク、通信量、ログの料金は含みません。

| もの | 1時間 | 出典 |
|---|---|---|
| tee-machine（c3d-standard-4） | $0.1816 | [Compute Engine](https://cloud.google.com/products/compute/pricing/general-purpose) |
| AMD SEV の追加料金（4 vCPU、16 GiB） | $0.0337 | [Confidential VM](https://cloud.google.com/confidential-computing/confidential-vm/pricing) |
| tee-proxy（e2-medium） | $0.0335 | [Compute Engine](https://cloud.google.com/products/compute/pricing/general-purpose) |
| Redis（Basic、1 GiB） | $0.0490 | [Memorystore](https://cloud.google.com/memorystore/docs/redis/pricing) |
| 公開 IP 2つと Cloud NAT | $0.0114 | [Network](https://cloud.google.com/vpc/network-pricing)、[Cloud NAT](https://cloud.google.com/nat/pricing) |

## 動かす

[手元での手順](../../README.md#動かす)の 1〜3 が済んでいることが前提です。ほかに、課金を有効にした Google Cloud プロジェクト（オーナー権限）、`gcloud`、Terraform 1.11 以上が要ります。以下は `fcc-janken/` で実行します。

### 1. 本番のイメージを許可する

先に変更をすべてコミットしてください。ほかの人が同じハッシュを再現できるようにするためです。

```bash
./janken/scripts/fce.sh add-version -platform GCP_AMD_SEV
```

イメージ `fce/janken` が作られ、そのハッシュがチェーンに登録されます。

### 2. イメージを置く（ここから課金）

同じプロジェクトの、非公開の Artifact Registry に置きます。

```bash
PROJECT=<プロジェクト ID>
gcloud services enable artifactregistry.googleapis.com --project "$PROJECT"
gcloud artifacts repositories create janken --repository-format=docker --location=europe-west1 --project "$PROJECT"
gcloud auth configure-docker europe-west1-docker.pkg.dev
IMAGE=europe-west1-docker.pkg.dev/$PROJECT/janken/fcc-janken
docker tag fce/janken "$IMAGE"
docker push "$IMAGE"          # 出力の sha256:… を控える
```

公式ガイドのように ghcr.io へ置くこともできますが、その場合はパッケージを public にする必要があり、**元に戻せません。**

### 3. Google Cloud に作る

```bash
gcloud auth application-default login
cp janken/gcp/terraform.tfvars.example janken/gcp/terraform.tfvars   # プロジェクトとイメージを書く
terraform -chdir=janken/gcp init
terraform -chdir=janken/gcp apply
```

数分待ち、受付が応答するかを見ます。`codeHash` が、`janken/deployments/coston2.json` の `GCP_AMD_SEV` の版と同じなら成功です。

```bash
curl -s "$(terraform -chdir=janken/gcp output -raw proxy_url)/info" | jq .machineData
```

### 4. 登録して遊ぶ

```bash
./janken/gcp/gcp.sh register
./janken/gcp/gcp.sh play グー チョキ
```

`register` は、プラットフォーム、コードハッシュ、拡張の ID、所有者を確かめてから登録します。登録に使う稼働確認の期限は6時間です。それより長く動かすときは、切れる前にもう一度 `register` を実行すると更新します。

### 5. 片づける（課金を止める）

```bash
./janken/gcp/gcp.sh pause
gcloud storage rm --recursive "gs://$(terraform -chdir=janken/gcp output -raw bucket)/**"
terraform -chdir=janken/gcp destroy
gcloud artifacts repositories delete janken --location=europe-west1 --project "$PROJECT"   # イメージも消す
```

`pause` を先に実行してください。停止せずに VM を消すと、応答しないマシンに新しい試合が割り当てられます。バケットは、中身が残っていると `destroy` で消せません。

## うまくいかないとき

ログを見るには、`terraform.tfvars` に `debug = true` を書き、2台の VM を作り直します。

```bash
terraform -chdir=janken/gcp apply \
  -replace=module.tee.google_compute_instance.tee_proxy \
  -replace=module.tee.google_compute_instance.tee_machine
gcloud compute instances get-serial-port-output tee-machine-janken --zone europe-west1-b --project <プロジェクト>
```

debug 版は登録できません。直ったら `debug` の行を消し、同じ `apply` で作り直します。VM の設定は起動時にしか読まれないので、イメージなどを変えたときも同じです。作り直すと TEE の鍵が変わるため、登録もやり直します。登録済みのマシンは、作り直す前に `pause` してください。

原因ごとの対処は、公式ガイドの [Troubleshooting](https://dev.flare.network/fcc/guides/deploy-on-gcp#troubleshooting) にあります。

## 安全のために

- `terraform.tfstate` には、tee-proxy の秘密鍵と API キーが平文で入ります。`terraform.tfvars` とあわせて git に入らないようにしてあります。
- tee-proxy の鍵は Terraform が作る専用のものです。残高は入れないでください。
- 受付は暗号化なしの HTTP です（公式ガイドどおり）。手は TEE の公開鍵で暗号化してあるので読まれませんが、API キーは通信経路から見えます。学習用と割り切ってください。
- テスト用のハッシュを許可したままだと、コントラクトは手元のテスト用マシンの署名も受け付けます。本物の TEE だけにするには `./janken/scripts/fce.sh disable-version -test` を実行します。**元に戻せず、この拡張では `fce run` が使えなくなります。**

## 実際に動かした記録（2026-12-24）

2026-12-24 の 0:06〜0:20 ごろ（日本時間）に、`terraform apply` から登録、対戦、稼働確認の更新までを動かしました。判定したのは**本物の TEE** です。Google Cloud のプロジェクト ID と番号は `<PROJECT>` に置き換えています。リソースは記録を取った後に削除したので、下の URL の受付にはもうつながりません。

### 同じハッシュが、4か所でそろう

「チェーンで許可したコードが、本物の TEE の中で動いている」ことは、次の値がすべて `be75d0f1a59f4c2a667d8f1832b72e5acabbdede8eede7fd9060584e620f4f47` であることで確かめられます。

| どこ | 項目 |
|---|---|
| 手元のビルド | `fce/janken` のイメージ ID |
| Google の証明 | attestation token の `image_id` |
| TEE の応答 | `/info` の `codeHash` |
| Coston2 | `getSupportedCodeHashes(67495)` の2つ目 |

### Google Cloud 側の証跡

VM の一覧（`gcloud compute instances list`）。TEE の VM に公開 IP はありません。

```text
NAME                MACHINE_TYPE    STATUS   EXTERNAL_IP
tee-machine-janken  c3d-standard-4  RUNNING
tee-proxy-janken    e2-medium       RUNNING  34.140.199.94
```

TEE の VM の設定（`gcloud compute instances describe tee-machine-janken`、抜粋）。OS は `confidential-space-261200` で、debug 版ではありません。

```json
{
  "machineType": "c3d-standard-4",
  "cpuPlatform": "AMD Genoa",
  "creationTimestamp": "2026-12-23T07:14:25.894-08:00",
  "confidentialInstanceConfig": { "enableConfidentialCompute": true },
  "shieldedInstanceConfig": {
    "enableIntegrityMonitoring": true,
    "enableSecureBoot": true,
    "enableVtpm": true
  }
}
```

Google の証明サービスが発行した attestation token（起動ログの `successfully refreshed attestation token` から、主な項目を整形）。

```text
iss:       https://confidentialcomputing.googleapis.com   … 発行者は Google
hwmodel:   GCP_AMD_SEV                                    … AMD SEV の本物の TEE
swname:    CONFIDENTIAL_SPACE
secboot:   true
dbgstat:   disabled-since-boot                            … デバッグは無効。運営者も中を見られない
sub:       https://www.googleapis.com/compute/v1/projects/<PROJECT>/zones/europe-west1-b/instances/tee-machine-janken
container:
  image_reference: europe-west1-docker.pkg.dev/<PROJECT>/janken/fcc-janken@sha256:666831c8ca6548a00a6fd6701181ae4455897412a71a9899c70beb1d1b784af1
  image_id:        sha256:be75d0f1a59f4c2a667d8f1832b72e5acabbdede8eede7fd9060584e620f4f47
  env: MODE:0, CHAIN_ID:114, EXTENSION_ID:0x…0107a7       … MODE:0 は本番モード
```

受付の `/info`（`machineData` の抜粋）。`platform` は `GCP_AMD_SEV` の16進数です。

```json
{
  "extensionId": "0x00000000000000000000000000000000000000000000000000000000000107a7",
  "initialOwner": "0xca341ce4902756bf9e96e145014dd0ab36a0fe8e",
  "codeHash": "0xbe75d0f1a59f4c2a667d8f1832b72e5acabbdede8eede7fd9060584e620f4f47",
  "platform": "0x4743505f414d445f534556000000000000000000000000000000000000000000"
}
```

### チェーン側の証跡（Coston2）

TEE のアドレスは `0xd0C878715F28c691FC5B23254888dfF225Cc179A`、登録した URL は `http://34.140.199.94` です。

| 何をしたか | トランザクション |
|---|---|
| マシンを登録 | [`0x7eedc202…`](https://coston2-explorer.flare.network/tx/0x7eedc20204590863296edef8fa1cf43188c74fdca8c306653cc07b4f5f07786d) |
| 稼働確認を要求 | [`0x4e775282…`](https://coston2-explorer.flare.network/tx/0x4e775282fcb548eddf3d7a624115a69470f65e407e77284a41c36febb2cf2b1b) |
| 本番に切り替え | [`0x4a60a250…`](https://coston2-explorer.flare.network/tx/0x4a60a250ca4915c7d9ae0c05d866124c8f4ed1d9364c87b0209cea5d7c4de6e4) |
| 試合 2 を作る | [`0x82a97f9e…`](https://coston2-explorer.flare.network/tx/0x82a97f9e225bd00a71c74e7af6a0c7ada6e52c0984b5f22b7354c17adaf898c6) |
| 試合 2 の結果を記録（Aの勝ち） | [`0xf233304a…`](https://coston2-explorer.flare.network/tx/0xf233304a031a31e2b9623a6fbe6ae720718718df6d00d6a2b020e01c2085985f) |
| 試合 3 を作る | [`0x368a27ea…`](https://coston2-explorer.flare.network/tx/0x368a27ea2245aaa6b0d9c5aa844729be6df2f718abfb2f692725cca7404b37d7) |
| 試合 3 の結果を記録（あいこ） | [`0xcf8b0612…`](https://coston2-explorer.flare.network/tx/0xcf8b0612ffcb75b3ee84803219d794ca60d6244357f20b4f404efef17f71c545) |
| 稼働確認を更新 | [`0xf2ba0174…`](https://coston2-explorer.flare.network/tx/0xf2ba0174954f9ae326061ffb82f5ec53a41ecfd6ba2b88dfd47402ebd60084ee) |
| マシンを停止 | [`0x07b95195…`](https://coston2-explorer.flare.network/tx/0x07b95195778ecf21639ad84af26320bf2b7c9cfbf2bbfa1062e534ed827e2c7d) |

試合 2 の `recordResult` に渡したデータは、試合の番号 `2`、結果 `1`、TEE の署名だけです。手は入っていません。

### 実行時の出力

登録（`gcp.sh register`、URL は省略）:

```text
TEE 0xd0C878715F28c691FC5B23254888dfF225Cc179A（GCP_AMD_SEV）
ok  マシンを登録
ok  マシンが認証に応じました
ok  稼働確認を要求
ok  本番に切り替え
```

対戦（`gcp.sh play パー グー`）:

```text
1. 試合を作る（チェーン）
   試合 2 / 判定する TEE 0xd0C878715F28c691FC5B23254888dfF225Cc179A
2. 2人の手を暗号化して TEE に送る（チェーンは通らない）
3. TEE が判定し、結果だけに署名する
4. 署名を確かめて記録する（チェーン）

結果: Aの勝ち
```

### つまずいた点

- `terraform apply` は、手元のネットワークの瞬断で TEE の VM を作る直前に失敗しました。もう一度 `plan` と `apply` を実行すると、残りだけが作られました。
- 最初の `register` は `execution reverted` で止まりました。未登録の TEE の状態を聞くと、コントラクトが `TeeNotFound()` で revert するためです。送金前に止まり、プログラムを直して解決しました。

## 未確認のこと

- 6時間を超える連続運用。稼働確認の更新は1回成功しましたが、期限をまたいで動かし続けてはいません。
- 停止したマシンを、VM を残したまま `register` で本番に戻すこと。
- `debug = true` での起動と、`-replace` による作り直し。
