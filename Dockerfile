# The image's default Caddyfile serves /usr/share/caddy on :80.
FROM caddy:2.10-alpine
COPY site/ /usr/share/caddy/
