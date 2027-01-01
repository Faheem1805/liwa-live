variable "environment" {
  type = string
  validation {
    condition     = contains(["staging", "prod"], var.environment)
    error_message = "environment must be staging or prod"
  }
}

variable "acr_name" {
  type = string
}

variable "initial_image" {
  type        = string
  description = "Image used only when the app is first created; CD manages it after that"
}

variable "alert_email" {
  type = string
}

variable "min_replicas" {
  type    = number
  default = 0
}

variable "max_replicas" {
  type    = number
  default = 3
}
