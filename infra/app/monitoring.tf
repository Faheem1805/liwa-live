resource "azurerm_monitor_action_group" "email" {
  name                = "ag-${local.name}"
  resource_group_name = data.azurerm_resource_group.env.name
  short_name          = "liwa${substr(var.environment, 0, 4)}" # max 12 chars
  tags                = local.tags

  email_receiver {
    name          = "owner"
    email_address = var.alert_email
  }
}

# Pings /healthz from 3 regions every 5 minutes
resource "azurerm_application_insights_standard_web_test" "health" {
  name                    = "webtest-${local.name}-health"
  resource_group_name     = data.azurerm_resource_group.env.name
  location                = data.azurerm_resource_group.env.location
  application_insights_id = azurerm_application_insights.appi.id
  geo_locations           = ["emea-nl-ams-azr", "emea-gb-db3-azr", "emea-fr-pra-edge"]
  frequency               = 300
  timeout                 = 60 # allows for cold start when scaled to zero
  enabled                 = true
  tags                    = local.tags

  request {
    url = "https://${azurerm_container_app.app.ingress[0].fqdn}/healthz"
  }

  validation_rules {
    expected_status_code = 200
  }
}

resource "azurerm_monitor_metric_alert" "availability" {
  name                = "alert-${local.name}-availability"
  resource_group_name = data.azurerm_resource_group.env.name
  scopes = [
    azurerm_application_insights_standard_web_test.health.id,
    azurerm_application_insights.appi.id,
  ]
  description = "Health check failing from 2 or more locations"
  severity    = 1
  tags        = local.tags

  application_insights_web_test_location_availability_criteria {
    web_test_id           = azurerm_application_insights_standard_web_test.health.id
    component_id          = azurerm_application_insights.appi.id
    failed_location_count = 2
  }

  action {
    action_group_id = azurerm_monitor_action_group.email.id
  }
}

resource "azurerm_monitor_metric_alert" "server_errors" {
  name                = "alert-${local.name}-5xx"
  resource_group_name = data.azurerm_resource_group.env.name
  scopes              = [azurerm_container_app.app.id]
  description         = "More than 5 server errors in 5 minutes"
  severity            = 2
  frequency           = "PT5M"
  window_size         = "PT5M"
  tags                = local.tags

  criteria {
    metric_namespace = "Microsoft.App/containerApps"
    metric_name      = "Requests"
    aggregation      = "Total"
    operator         = "GreaterThan"
    threshold        = 5

    dimension {
      name     = "statusCodeCategory"
      operator = "Include"
      values   = ["5xx"]
    }
  }

  action {
    action_group_id = azurerm_monitor_action_group.email.id
  }
}
