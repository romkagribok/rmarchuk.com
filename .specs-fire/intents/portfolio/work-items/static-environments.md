---
id: static-environments
title: Separate portfolio staging from production
status: completed
complexity: high
mode: validate
depends_on:
  - phone-motion
intent: portfolio
created: 2026-12-14T01:26:26.920Z
run_id: run-portfolio-environments-001
completed_at: 2026-12-14T01:33:25.817Z
---

# Separate portfolio staging from production

## Description

Give Roman a persistent private site to test the current static portfolio on his
devices. Production must stay at its last approved version until a separate
promotion. Start staging with the image currently live.

## Acceptance Criteria

- [x] The Tailscale HTTPS address serves a separate staging container from the site root.
- [x] Neither site container publishes a host port. Public routes cannot reach staging.
- [x] A staging update leaves the production container, image and public routes unchanged.
- [x] Promotion selects a tested image by its exact ID and retains the previous production image.
- [x] Exercise promotion, rollback and failure handling in isolation without switching live traffic.
- [x] Document how to verify the environments and how to recover.

## Technical Notes

Phase 1 uses the static export. Hosting Payload and PostgreSQL is deferred to Phase 2.

## Dependencies

- phone-motion
