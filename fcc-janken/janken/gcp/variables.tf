variable "project" {
  description = "課金を有効にした Google Cloud プロジェクトの ID。"
  type        = string
}

variable "image" {
  description = "docker push したじゃんけんのイメージ。タグではなくダイジェストで固定する。"
  type        = string

  validation {
    condition     = can(regex("^[^@]+@sha256:[0-9a-f]{64}$", var.image))
    error_message = "image は ghcr.io/<アカウント>/fcc-janken@sha256:<64桁> の形で指定してください。"
  }
}

variable "region" {
  description = "リージョン。"
  type        = string
  default     = "europe-west1"
}

variable "zone" {
  description = "ゾーン。Confidential VM（C3D）を使える場所にする。"
  type        = string
  default     = "europe-west1-b"
}

variable "debug" {
  description = "true にすると、ログを読める debug 版の Confidential Space で起動する。検証側が debug 版を断るので、チェーンには登録できない。"
  type        = bool
  default     = false
}
