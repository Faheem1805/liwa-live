#!/usr/bin/env bash
set -euo pipefail

# ---- EDIT THESE ----
LOCATION="uaenorth"                     # if a policy blocks it, use westeurope
GH_REPO="Faheem1805/liwa-live"
TFSTATE_SA="stliwalivetf$RANDOM"        # must be globally unique, lowercase, 3-24 chars
# --------------------

SUB_ID=$(az account show --query id -o tsv)
TENANT_ID=$(az account show --query tenantId -o tsv)
ME=$(az ad signed-in-user show --query id -o tsv)

echo ">> Registering resource providers (Terraform won't do it with RG-scoped roles)"
for ns in Microsoft.App Microsoft.ContainerRegistry Microsoft.OperationalInsights \
          Microsoft.Insights Microsoft.ManagedIdentity Microsoft.Storage; do
  az provider register --namespace "$ns" -o none
done

echo ">> Resource groups"
for rg in rg-liwalive-tfstate rg-liwalive-shared rg-liwalive-staging rg-liwalive-prod; do
  az group create -n "$rg" -l "$LOCATION" -o none
done

echo ">> Terraform state storage (Entra ID auth only, no shared keys)"
az storage account create -n "$TFSTATE_SA" -g rg-liwalive-tfstate -l "$LOCATION" \
  --sku Standard_LRS --min-tls-version TLS1_2 \
  --allow-blob-public-access false --allow-shared-key-access false -o none
SA_ID=$(az storage account show -n "$TFSTATE_SA" -g rg-liwalive-tfstate --query id -o tsv)

az role assignment create --assignee-object-id "$ME" --assignee-principal-type User \
  --role "Storage Blob Data Contributor" --scope "$SA_ID" -o none
echo ">> Waiting 60s for role propagation..."
sleep 60
az storage container create -n tfstate --account-name "$TFSTATE_SA" --auth-mode login -o none

echo ">> Entra app + service principal for GitHub Actions"
APP_ID=$(az ad app create --display-name gh-liwalive --query appId -o tsv)
SP_OID=$(az ad sp create --id "$APP_ID" --query id -o tsv)

echo ">> Federated credentials (one per GitHub trigger type)"
for subj in "ref:refs/heads/main" "pull_request" "environment:staging" "environment:production"; do
  name=$(echo "$subj" | tr ':/' '--')
  az ad app federated-credential create --id "$APP_ID" --parameters "{
    \"name\": \"$name\",
    \"issuer\": \"https://token.actions.githubusercontent.com\",
    \"subject\": \"repo:$GH_REPO:$subj\",
    \"audiences\": [\"api://AzureADTokenExchange\"]
  }" -o none
done

echo ">> Least-privilege roles, scoped to the project RGs only"
for rg in rg-liwalive-shared rg-liwalive-staging rg-liwalive-prod; do
  RG_ID=$(az group show -n "$rg" --query id -o tsv)
  az role assignment create --assignee-object-id "$SP_OID" --assignee-principal-type ServicePrincipal \
    --role "Contributor" --scope "$RG_ID" -o none
  # needed so Terraform can create the AcrPull role assignment
  az role assignment create --assignee-object-id "$SP_OID" --assignee-principal-type ServicePrincipal \
    --role "Role Based Access Control Administrator" --scope "$RG_ID" -o none
done
az role assignment create --assignee-object-id "$SP_OID" --assignee-principal-type ServicePrincipal \
  --role "Storage Blob Data Contributor" --scope "$SA_ID" -o none

echo ""
echo "=== Save these as GitHub repo VARIABLES (not secrets — none of these are secret) ==="
echo "AZURE_CLIENT_ID=$APP_ID"
echo "AZURE_TENANT_ID=$TENANT_ID"
echo "AZURE_SUBSCRIPTION_ID=$SUB_ID"
echo "TFSTATE_SA=$TFSTATE_SA"
