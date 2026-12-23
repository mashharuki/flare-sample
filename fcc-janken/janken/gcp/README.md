# 本物の TEE で動かす（Terraform + Google Cloud）

秘密のじゃんけんを、Google Cloud の Confidential Space（AMD SEV の本物の TEE）で動かします。手元の `fce run` と違い、マシンを動かしている人にも手が見えません。[公式ガイド](https://dev.flare.network/fcc/guides/deploy-on-gcp)のうち、インデクサを使わない構成です。

> [!WARNING]
> **実際の Google Cloud では、まだ一度も動かしていません。** 確かめた範囲は「[確認したこと](#確認したこと)」を見てください。`terraform apply` をすると課金が始まります。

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

## 確認したこと

- 構文と、公式モジュールとの整合（`terraform validate`）。
- Google Cloud につながない模擬環境での `apply`（`terraform test`）。VM に渡る拡張の ID、所有者、ガバナンス、イメージを確認しました。
- 登録と稼働確認のデータが、Coston2 で実際に使われたトランザクションと1バイトも違わないこと（`go test ./janken/gcp/...`）。
- 手数料と設定の読み取り、稼働中の公式マシンの `/info` の解析（Coston2、読み取りのみ）。

## 未確認のこと

- `terraform apply`、本物の TEE での起動、チェーンへの登録、対戦。
- push したイメージのハッシュが、`add-version` で登録したハッシュと一致するか。公式のドキュメントでも未検証とされています。違う場合は、`register` が送金の前に止まります。
- 稼働確認の更新（`confirmAvailability`）。公式の手順も確定していません。更新できないときは、`pause` してから `register` してください。
