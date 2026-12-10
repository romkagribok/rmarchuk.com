# Walkthrough: www-route

- `deploy/rmarchuk.caddy`: new `@rmarchuk_www host www.rmarchuk.com` block answering
  `redir https://rmarchuk.com{uri} permanent` (301). Caddy answers it itself; nothing behind it is contacted.
- `README.md`: first-time setup now routes both `rmarchuk.com` and `www.rmarchuk.com` to the tunnel.
- Server: `cloudflared tunnel route dns homeserver www.rmarchuk.com` added a proxied CNAME to the
  tunnel; the tunnel's catch-all already sends every hostname to Caddy :82, so no tunnel config change.
