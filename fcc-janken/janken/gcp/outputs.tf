output "proxy_url" {
  description = "tee-proxy の公開 URL。チェーンにはこの URL で登録する。"
  value       = module.tee.tee_proxy_external_endpoint
}

output "direct_api_key" {
  description = "手を送るときの API キー。"
  value       = random_password.direct_api_key.result
  sensitive   = true
}

output "tee_machine" {
  description = "tee-machine の VM 名。"
  value       = module.tee.tee_machine_name
}

output "tee_proxy" {
  description = "tee-proxy の VM 名。"
  value       = module.tee.tee_proxy_instance_name
}

output "bucket" {
  description = "tee-proxy が結果を置くバケット。terraform destroy の前に空にする。"
  value       = module.tee.tee_proxy_gcs_bucket
}

output "debug" {
  description = "debug 版で動いているか。true の間は登録できない。"
  value       = var.debug
}
