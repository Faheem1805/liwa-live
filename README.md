# Liwa Live on Azure: CI/CD with health-checked releases and automatic rollback

[![CI](https://github.com/Faheem1805/liwa-live/actions/workflows/ci.yml/badge.svg)](https://github.com/Faheem1805/liwa-live/actions/workflows/ci.yml)
[![Deploy](https://github.com/Faheem1805/liwa-live/actions/workflows/deploy.yml/badge.svg)](https://github.com/Faheem1805/liwa-live/actions/workflows/deploy.yml)
[![Infra](https://github.com/Faheem1805/liwa-live/actions/workflows/infra.yml/badge.svg)](https://github.com/Faheem1805/liwa-live/actions/workflows/infra.yml)

Liwa Live is a 3D festival map my team built for the Tatweer Hackathon. In this fork I built the delivery side: a GitHub Actions pipeline and Terraform infrastructure that take a pull request to production on Azure Container Apps.

[Live site on Azure](https://ca-liwalive-prod.niceriver-3b948f44.uaenorth.azurecontainerapps.io/) · [Pipeline runs](https://github.com/Faheem1805/liwa-live/actions) · [About the app](docs/APP.md)

![Liwa Live running in production on Azure Container Apps](docs/images/production-site.jpg)

## What it does

- **Checks every pull request.** Tests, a Trivy image scan, and a Terraform plan for each stack, posted as a comment. All five checks are required before a merge.
- **Builds once.** One image per commit, tagged with its SHA, goes to staging and then to production.
- **Proves each release.** A release passes only when the live site returns the new commit SHA at `/version.txt` and `/healthz` returns 200.
- **Rolls back automatically.** If that check fails, the previous image is restored and the run stops.
- **Gates production.** Production waits for a manual approval.
- **Stores no cloud secrets.** GitHub signs in to Azure with OIDC, and the apps pull images with a managed identity.

## Architecture

![Architecture: pull request checks, staged release with rollback, and Azure resources](docs/architecture.svg)

| Path | Purpose |
|---|---|
| [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Pull request checks |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | Build, staging, approval, production |
| [`.github/workflows/infra.yml`](.github/workflows/infra.yml) | Applies Terraform after a merge, with the same approval gate |
| [`.github/scripts/release.sh`](.github/scripts/release.sh) | Release, verify, roll back |
| [`infra/`](infra) | Terraform: one shared stack, and one app stack used for staging and production |
| [`infra/app/monitoring.tf`](infra/app/monitoring.tf) | Availability test, alerts, email action group |

## A release

Commit `0f906db` passed staging, was approved, and reached production in 3 min 35 s.

![Successful run: build, staging, approved production](docs/images/deploy-success.jpg)

## What happened when things broke

I broke each part of the pipeline to check that its safety net works.

| Test | What happened |
|---|---|
| [Bad release](#a-bad-release) | Staging rolled back, production was skipped |
| [Failed production release](#a-failed-production-release) | Production rolled back, no failed availability checks |
| [Outage](#an-outage) | Alert email arrived within minutes |
| [Failing unit test](#a-failing-unit-test) | Pull request check failed, image was not built |
| [Vulnerable image](#a-vulnerable-image) | Trivy failed the pull request check |
| [Unformatted Terraform](#unformatted-terraform) | Format check failed |
| [Manual change in Azure](#a-manual-change-in-azure) | The next plan showed the drift |
| [Stored secrets](#no-stored-secrets) | None in GitHub |

### A bad release

I merged a change that made `/healthz` return 500. Staging failed its check, the script restored the previous image, and production was skipped.

![Failed staging release with production skipped](docs/images/deploy-rollback.png)

Staging was back on the previous commit (`2161833`) and healthy:

![Staging serving the previous commit with a 200 health check](docs/images/rollback-verified.png)

The Azure availability test recorded the same event from outside:

| Time (UTC) | Staging | Production |
|---|---|---|
| 13:23:10 | Last pass before the failure | Passing |
| 13:23:47 to 13:28:47 | 503 from all three regions | Passing |
| 13:32:36 onwards | Passing again after rollback | Passing |

So rollback recovers the site, but it is not zero-downtime. See [Limitations](#limitations).

### A failed production release

A bad release should never get past staging, so I simulated this one: a temporary line in the release script made only the production check fail. Staging passed, I approved production, the check failed, and the script restored the previous image. The app itself was healthy throughout, and the availability test recorded no failures.

![Deploy run with staging passed and production failed](docs/images/production-rollback.png)

### An outage

I turned off public access to staging. The first availability check failed at 20:43 UTC, and the alert email arrived at 20:45.

![Azure Monitor alert email for the staging health test](docs/images/alert-email.png)

### A failing unit test

A pull request with a broken test failed the `app` check, so the image was never built. I closed it without merging.

![CI run with the app job failing and the image job skipped](docs/images/ci-failing-test.png)

### A vulnerable image

Trivy blocked the first image that reached it: 9 high-severity findings, from three `busybox` CVEs across three packages. Upgrading the Alpine packages during the build fixed them.

![CI run with the image job failing](docs/images/ci-trivy-blocked.jpg)

### Unformatted Terraform

`terraform fmt -check` failed the staging and production jobs because of one badly formatted `.tfvars` file. The `app` failure in the same run came from a leftover Node job, which I replaced with the Python tests.

![CI run with the staging and production Terraform jobs failing](docs/images/ci-terraform-format.jpg)

### A manual change in Azure

I changed a tag on the staging Log Analytics workspace outside Terraform. The plan on the next pull request showed the change, and what Terraform would set it back to.

![Terraform plan showing the changed tag](docs/images/terraform-drift.jpg)

### No stored secrets

The repository has no GitHub Actions secrets. The workflows use plain variables, such as client and tenant IDs, and short-lived OIDC tokens.

![GitHub Actions secrets page with no environment or repository secrets](docs/images/no-secrets.png)

## Problems I had to solve

| Problem | Fix |
|---|---|
| Azure created "express" Container Apps environments, which reject multiple active revisions, so a canary traffic split was not possible | Single revision mode, with a verified release and rollback to the previous image |
| My first release check waited for `latestReadyRevisionName`, which stays `null` here, so a healthy release was rolled back | Each image carries its commit SHA, and the check compares what the live site returns |
| Azure for Students allows only certain regions, and resource groups cannot be moved | Deleted and recreated the groups in UAE North |
| The 3D scene did not load because nginx served `.mjs` files with the wrong MIME type | Mapped `.mjs` to `text/javascript` in [`nginx.conf`](nginx.conf) |
| GitHub now puts owner and repository IDs in the OIDC subject for new repositories | Added federated credentials that match the ID-based subject |

## Limitations

- **A bad release interrupts the site until rollback finishes.** Staging was down for about 8 minutes in the test above, mostly because the script retries 30 times. Production is protected by the staging check, not by a traffic split.
- **Only the static frontend runs on Azure.** The seller workspace, live status and questions need the team's Python API, which accepts requests only from the [original deployment](https://liwa-live.onrender.com/).
- **Pull request plans use the same Azure identity as deployments.** A separate read-only identity would be safer.
- **The plans always show one small change per app**, because Azure reports some defaults differently from the provider.

## Run it yourself

You need an Azure subscription, a GitHub repository, and the Azure CLI, Terraform 1.6+, Docker and GitHub CLI.

1. Set `LOCATION` and `GH_REPO` in [`infra/bootstrap.sh`](infra/bootstrap.sh) and run it once. It creates the resource groups, state storage, Entra app and scoped roles.
2. If your repository was created after 15 July 2026, also add federated credentials with [ID-based subjects](https://learn.microsoft.com/entra/workload-id/workload-identities-github-immutable-subjects).
3. Apply `infra/shared`, push a first image to the registry, then apply `infra/app` for staging and production.
4. Add these GitHub Actions **variables**: `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `TFSTATE_SA`, `ACR_NAME`, `ALERT_EMAIL`, `INITIAL_IMAGE`.
5. Create the `staging` and `production` environments, with a required reviewer on `production`.
6. Open a pull request.

To run only the site:

```bash
docker build -t liwa-live:local .
docker run --rm -p 8080:80 liwa-live:local
```

## Credits

The app was built by Team CyberSound: Abdulrahman Ahmad Drizi (leader), Clark Kevin Montemayor, Muhammad Faraj Ameer and Faheem Abdul Azees. The original repository is [Abdulrahman-Drizi/liwa-live](https://github.com/Abdulrahman-Drizi/liwa-live). The pipeline, container and Azure infrastructure in this fork are by [Faheem Abdul Azees](https://github.com/Faheem1805).
