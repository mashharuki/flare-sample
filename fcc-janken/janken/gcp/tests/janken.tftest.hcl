# Google Cloud に接続せず、課金もなしで構成を確かめる: terraform test
mock_provider "google" {
  mock_resource "google_service_account" {
    defaults = {
      email  = "janken-tee-runtime@example-project.iam.gserviceaccount.com"
      member = "serviceAccount:janken-tee-runtime@example-project.iam.gserviceaccount.com"
    }
  }
  mock_resource "google_compute_address" {
    defaults = { address = "203.0.113.10" }
  }
}

variables {
  project = "example-project"
  image   = "ghcr.io/example/fcc-janken@sha256:0000000000000000000000000000000000000000000000000000000000000000"
}

run "apply" {
  assert {
    condition     = output.proxy_url == "http://203.0.113.10"
    error_message = "登録する URL は、固定 IP の http でなければならない。"
  }
  assert {
    condition     = length(output.direct_api_key) == 40
    error_message = "POST /direct の API キーがない。"
  }
  assert {
    condition     = output.debug == false
    error_message = "既定で debug 版になってはいけない。"
  }
}

run "image_must_be_pinned" {
  command = plan
  variables {
    image = "ghcr.io/example/fcc-janken:latest"
  }
  expect_failures = [var.image]
}
