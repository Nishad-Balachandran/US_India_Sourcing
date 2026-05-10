variable "environment" {
  type    = string
  default = "dev"
}

variable "api_image" {
  type    = string
  default = "ghcr.io/your-org/huhu-api:latest"
}

variable "web_image" {
  type    = string
  default = "ghcr.io/your-org/huhu-web:latest"
}
