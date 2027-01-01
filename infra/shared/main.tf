terraform {
  required_version = ">= 1.6"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
  backend "azurerm" {}
}

provider "azurerm" {
  features {}
  resource_provider_registrations = "none" # registered in bootstrap; SP has no subscription rights
}

variable "acr_name" {
  type        = string
  description = "Globally unique ACR name (letters and digits only)"
}

data "azurerm_resource_group" "shared" {
  name = "rg-liwalive-shared"
}

resource "azurerm_container_registry" "acr" {
  name                = var.acr_name
  resource_group_name = data.azurerm_resource_group.shared.name
  location            = data.azurerm_resource_group.shared.location
  sku                 = "Basic"
  admin_enabled       = false # pulls use managed identity, pushes use OIDC
}

output "acr_login_server" {
  value = azurerm_container_registry.acr.login_server
}
