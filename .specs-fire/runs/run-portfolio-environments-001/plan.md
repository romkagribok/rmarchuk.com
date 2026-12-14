---
run: run-portfolio-environments-001
work_item: static-environments
intent: portfolio
mode: validate
checkpoint: plan
approved_at: 2026-12-14T01:27:30.041Z
---

# Phase 1 implementation plan

## Approach

1. Add an independent Compose project under `/opt/srv/rmarchuk-staging`. Start
   it from the verified running image of `rmarchuk-site`. No host port, no
   database, no writes to the production image tag or service.
2. Add a hostname-scoped route under `/opt/srv/caddy/sites/` for the unused
   private HTTPS root on port 8443. Mark staging responses and request no
   indexing. Check for conflicts and validate Caddy before a graceful reload.
   Revert the new route and stop only staging if validation fails.
3. Provide explicit commands to build and stage a candidate, show the running
   image IDs, promote the exact reviewed ID after approval, and restore the
   previous production image. Reject mismatches and concurrent deployments.
4. Exercise a different candidate and recovery using isolated test services.
   Verify the real private site and public routes, leaving the original production
   container in place. Present the diff and results for owner review before Git publication.

## Files to create

| File | Purpose |
| --- | --- |
| `deploy/compose.staging.yml` | Independent static service on the edge network |
| `deploy/staging.caddy` | Private route and staging response marker |
| `deploy/release.sh` | Stage, status, guarded promotion and rollback commands |
| `tests/release.sh` | Repeatable release and failure checks |

## Files to modify

| File | Changes |
| --- | --- |
| `README.md` | Document deployment, private access, approval and recovery |
| `.specs-fire/standards/system-architecture.md` | Record the private route alongside production |
| `.specs-fire/standards/tech-stack.md` | Record the two static environments |

## Tests

- Verify Compose, Caddy validation and reload, service health, logs and port bindings.
- Check the home page, forest, project article, diagram and client navigation through Tailscale.
- Verify public entry points do not serve the staging marker. Confirm the production container,
  image and public route are unchanged. Check the dashboard and API remain unavailable.
- Exercise promotion and rollback in isolation, including a stale approval and a failed candidate.

## Based on design doc

See [the approved architecture](../../intents/portfolio/work-items/static-environments-design.md).
Phase 2, real promotion to production, and Git publication are outside this approval.
