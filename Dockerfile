# Use the export directory printed by npm run build:public as the context.
FROM caddy:2.10-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY out/ /srv/
