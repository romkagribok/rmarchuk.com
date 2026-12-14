---
id: phone-motion
title: Stabilize phone rendering
status: completed
complexity: medium
mode: confirm
depends_on:
  - public-release
intent: portfolio
created: 2026-12-14T00:19:23.665Z
run_id: run-portfolio-plan-010
completed_at: 2026-12-14T00:25:01.000Z
---

# Stabilize phone rendering

## Description

Keep the index above the artwork, remove broad tap highlights and animate the birds independently of the engraving.

## Acceptance Criteria

- [x] Exercise the index at rest and after scrolling in phone layouts.
- [x] Check frame pacing and taps in WebKit and Chrome.
- [x] Verify locally before replacing the public image.

## Technical Notes

One reviewable increment in the portfolio draft PR. Use the running local database without changing editorial content.

## Dependencies

- public-release
