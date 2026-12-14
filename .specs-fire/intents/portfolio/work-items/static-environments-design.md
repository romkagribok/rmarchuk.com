---
work_item: static-environments
intent: portfolio
mode: validate
checkpoint_1: approved
created: 2026-12-14
---

# Design for separate staging and production

## Summary

Roman approved the Phase 1 architecture in chat. A private environment allows phone
and desktop review of the exact static image before it reaches public visitors.
The operational details below are proposed for the implementation checkpoint.

## Scope

Include private staging, explicit promotion and rollback. Leave the public address
and current website live. Defer hosted editing, databases and data migration.

## Key decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Staging | Dedicated service via the existing private Tailscale HTTPS listener | Test root-relative links and assets from a phone without public DNS |
| Production | Retain the existing Cloudflare route and service | Avoid a public cutover during setup |
| Release | Promote a reviewed Docker image by ID | Both sites serve the same build when promoted |
| Recovery | Keep a reference to the previous live image | Recover without rebuilding |

## Technical approach

    Tailscale HTTPS on 8443 → private Caddy listener → rmarchuk-staging
    rmarchuk.com → Cloudflare Tunnel → public domain listener → rmarchuk-site

Both containers run the existing static Caddy image on the edge network. Only
the private listener receives a new route, scoped to the server's Tailscale
hostname. No source checkout, owner credentials or database enters the image.

## Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| Shared Caddy routing change | Verify the private root remains free, validate the configuration, reload gracefully and recheck all existing entry points |
| Staging accidentally published | Use separate Compose services and image tags, with a response marker added only by the private proxy |
| Promoting a newer candidate than the one reviewed | Verify the exact running image against the reviewed ID before promotion |
| Failed deployment | Preserve the working image and routing and test restoration on isolated services |

## Implementation checklist

- [x] Set up private staging with the current production image.
- [x] Provide explicit stage, promote and rollback operations.
- [x] Verify private access, production isolation and recovery.
- [x] Present results before committing or pushing.

The owner approved the architecture. The implementation plan has a separate gate.
