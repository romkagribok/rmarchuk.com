#!/bin/bash
# Install only on the homeserver with the private Tailscale Serve proxy on loopback.
set -euo pipefail
umask 077
cd /opt/srv/rmarchuk-publishing
route=/opt/srv/caddy/sites/rmarchuk-staging.caddy
gateway=$(docker inspect caddy --format '{{(index .NetworkSettings.Networks "edge").Gateway}}')
[[ "$gateway" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]
key=$(cat secrets/ingress)
[[ "$key" =~ ^[a-f0-9]{64}$ ]]
# Only the host proxy can supply identity. The random header authenticates
# this hop to the isolated preview proxy on Docker's shared edge network.
pending=$(mktemp "$route.XXXXXXXX")
trap 'rm -f "$pending"' EXIT
cat > "$pending" <<CADDY
@portfolio_staging {
  host homeserver.tail13d739.ts.net
  remote_ip $gateway
}
handle @portfolio_staging {
  reverse_proxy portfolio-staging-gateway:8088 {
    header_up X-Portfolio-Ingress $key
  }
}
CADDY
cp "$route" private-route.previous
mv "$pending" "$route"
reload() {
  docker exec caddy caddy validate --config /etc/caddy/Caddyfile >/dev/null 2>&1 &&
    docker exec caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1
}
probe() {
  local url=http://127.0.0.1:8080/projects host='Host: homeserver.tail13d739.ts.net:8443'
  [[ $(curl --max-time 5 -sS -H "$host" -o /dev/null -w '%{http_code}' "$url") == 403 ]] &&
    curl --max-time 10 -fsS -H "$host" -H "Tailscale-User-Login: $(cat secrets/owner)" "$url" |
      grep 'Project index' >/dev/null
}
if ! reload || ! probe; then
  cp private-route.previous "$route"
  reload
  echo 'Preview check failed. Restored the previous route.' >&2
  exit 1
fi
echo 'Private route verified.'
