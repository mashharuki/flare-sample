# じゃんけんを本物の TEE（Google Cloud の Confidential Space）で動かす。
#
#   利用者 ──HTTP:80──> tee-proxy ──VPC内──> tee-machine（公開IPなし、AMD SEV）
#                          └─ Redis / Cloud Storage
#
# VM などの本体は、Flare 公式の fcc-node-suite-deployment のモジュールを使う。
# https://dev.flare.network/fcc/guides/deploy-on-gcp

locals {
  name = "janken"

  # fce が書いたデプロイの記録。拡張の ID、所有者、ガバナンスはここから読む。
  record = jsondecode(file("${path.module}/../deployments/coston2.json"))

  # Coston2 の C-chain RPC。インデクサの代わりに、ここからチェーンを読む。
  chain_rpc = "https://coston2-api.flare.network/ext/C/rpc"

  apis = [
    "cloudresourcemanager.googleapis.com",
    "compute.googleapis.com",
    "redis.googleapis.com",
    "confidentialcomputing.googleapis.com",
    "iam.googleapis.com",
    "iap.googleapis.com",
  ]

  # confidentialcomputing.workloadUser がないと、Confidential Space は起動直後に終了する。
  runtime_roles = [
    "roles/confidentialcomputing.workloadUser",
    "roles/logging.logWriter",
    "roles/monitoring.metricWriter",
    "roles/artifactregistry.reader", # 非公開の Artifact Registry からイメージを取得する
  ]
}

resource "google_project_service" "apis" {
  for_each = toset(local.apis)

  project            = var.project
  service            = each.value
  disable_on_destroy = false # 同じプロジェクトの他の用途を止めない
}

# 2つの VM を動かすサービスアカウント
resource "google_service_account" "runtime" {
  project      = var.project
  account_id   = "${local.name}-tee-runtime"
  display_name = "FCC janken TEE runtime"

  depends_on = [google_project_service.apis]
}

resource "google_project_iam_member" "runtime" {
  for_each = toset(local.runtime_roles)

  project = var.project
  role    = each.value
  member  = google_service_account.runtime.member
}

resource "google_compute_network" "tee" {
  project                 = var.project
  name                    = "${local.name}-tee"
  auto_create_subnetworks = true

  depends_on = [google_project_service.apis]
}

# tee-machine は公開IPを持たない。イメージの取得と認証サービスへの通信は Cloud NAT を通す。
resource "google_compute_router" "tee" {
  project = var.project
  name    = "${local.name}-tee"
  region  = var.region
  network = google_compute_network.tee.id
}

resource "google_compute_router_nat" "tee" {
  project                            = var.project
  name                               = "${local.name}-tee"
  router                             = google_compute_router.tee.name
  region                             = var.region
  nat_ip_allocate_option             = "AUTO_ONLY"
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"
}

# tee-proxy 専用の秘密鍵（32バイト）。残高は入れない。tfstate に平文で残る。
resource "random_bytes" "proxy_key" {
  length = 32
}

# POST /direct の API キー。手を送る人が使う。
resource "random_password" "direct_api_key" {
  length  = 40
  special = false
}

module "tee" {
  source = "git::https://github.com/flare-foundation/fcc-node-suite-deployment.git//modules/tee-package?ref=6ce4c2a18472f3ca43e05669c1d05388ff9c2908"

  project               = var.project
  region                = var.region
  zone                  = var.zone
  network               = google_compute_network.tee.self_link
  service_account_email = google_service_account.runtime.email
  deploy_suffix         = local.name

  tee_node_docker_image  = var.image
  tee_proxy_docker_image = "ghcr.io/flare-foundation/tee-proxy:v0.1.0" # fcc-node v0.1.0 と対になる版
  tee_proxy_private_key  = "0x${random_bytes.proxy_key.hex}"
  tee_machine_debug_mode = var.debug

  # 手は Direct Actions で送る。キーを渡すと tee-proxy の POST /direct が有効になる。
  direct_api_key = random_password.direct_api_key.result

  # じゃんけんの拡張（チェーンの登録と一致しないと、マシンの登録が失敗する）
  extension_id         = format("0x%064x", local.record.extensionId)
  initial_owner        = local.record.deployer
  governance_signers   = local.record.governance.signers
  governance_threshold = local.record.governance.threshold

  # Coston2。アドレスは FlareContractsRegistry で 2026-12-23 に確認した。
  chain_id              = local.record.chainId
  chain_source          = "rpc"
  chain_rpc_url         = local.chain_rpc
  machine_path_manager  = local.record.flareTeeManager
  flare_systems_manager = "0xA90Db6D10F856799b10ef2A77EBCbF460aC71e52"
  voter_registry        = "0x6a0AF07b7972177B176d3D422555cbc98DfDe914"
  relay                 = "0x5017728F117501A24EF9C3756C07f0d564598596"

  # VM は、権限と外への通信経路がそろってから起動する。
  depends_on = [
    google_project_iam_member.runtime,
    google_compute_router_nat.tee,
  ]
}
