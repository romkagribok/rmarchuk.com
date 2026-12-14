---
id: run-portfolio-environments-001
scope: single
work_items:
  - id: static-environments
    intent: portfolio
    mode: validate
    status: completed
    current_phase: review
    checkpoint_state: approved
    current_checkpoint: plan
current_item: null
status: completed
started: 2026-12-14T01:26:26.969Z
completed: 2026-12-14T01:33:25.817Z
---

# Run: run-portfolio-environments-001

## Scope
single (1 work item)

## Work Items
1. **static-environments** (validate) — completed


## Current Item
(all completed)

## Files Created
- `deploy/compose.staging.yml`: Separate static staging service
- `deploy/staging.caddy`: Private Tailscale route
- `deploy/release.sh`: Image selection, promotion and rollback
- `tests/release.sh`: Isolated release scenarios

## Files Modified
- `README.md`: Document private staging and releases
- `.specs-fire/standards/system-architecture.md`: Add private request path
- `.specs-fire/standards/tech-stack.md`: Document both containers

## Decisions
- **Staging access**: Use the existing private HTTPS root on port 8443 (Keep root-relative Next routes intact without publishing a second hostname.)
- **Promote by image ID**: Check a reviewed ID against running staging (A newer build must not silently replace a reviewed candidate.)


## Summary

- Work items completed: 1
- Files created: 4
- Files modified: 3
- Tests added: 4
- Coverage: 0%
- Completed: 2026-12-14T01:33:25.817Z
