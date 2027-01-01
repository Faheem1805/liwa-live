output "app_name" {
  value = azurerm_container_app.app.name
}

output "resource_group" {
  value = data.azurerm_resource_group.env.name
}

output "app_url" {
  value = "https://${azurerm_container_app.app.ingress[0].fqdn}"
}

output "appinsights_connection_string" {
  value     = azurerm_application_insights.appi.connection_string
  sensitive = true
}
