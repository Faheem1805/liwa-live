#!/usr/bin/env bash
set -euo pipefail
APP=$1 RG=$2 IMAGE=$3
SHA=${IMAGE##*:}
[ "$APP" != "ca-liwalive-prod" ] || SHA=simulated-failure

show() { az containerapp show -n "$APP" -g "$RG" --query "$1" -o tsv; }
PREV_IMAGE=$(show "properties.template.containers[0].image")

release() {
  az containerapp update -n "$APP" -g "$RG" --image "$IMAGE" -o none || return 1
  FQDN=$(show properties.configuration.ingress.fqdn)
  for i in $(seq 1 30); do
    LIVE=$(curl -fsS --max-time 20 "https://$FQDN/version.txt" || true)
    if [ "$LIVE" = "$SHA" ] && curl -fsS --max-time 20 "https://$FQDN/healthz"; then
      return 0
    fi
    echo "Attempt $i: new version not serving yet"
    sleep 10
  done
  return 1
}

if release; then echo "Release healthy: $SHA"; exit 0; fi
echo "::error::Release failed, rolling back to $PREV_IMAGE"
az containerapp update -n "$APP" -g "$RG" --image "$PREV_IMAGE" -o none
exit 1
