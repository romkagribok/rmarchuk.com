---
run: run-experience-visuals-001
work_item: summit
intent: experience-visuals
status: passed
---

# Initial Experience verification

This report covers the first four-stop layout. See the [design checkpoint](../run-design-review-001/test-report.md) for the revised three-stop layout.

## Summary

The public export and typecheck passed with Node 24.24.0. The preview serves
the public output on loopback with clean URLs. No backend services are needed.

## Acceptance criteria

- Chromium and WebKit passed five visits each at 1280×800, 390×844,
  320×640, 768×1024 and 844×390. Checked the peak link, keyboard or touch,
  summit and four markers, scroll to footer, return, Projects, header link,
  history and direct entry. No page errors or HTTP errors in these checks.
- Both engines passed the full white frame check at 870 ms as well as reduced
  motion and Back during an active zoom. Visual samples before and after
  cover showed the approach to the ridge and the reveal of the summit.
- Chromium text bounds checked at 21 sizes from 320 to 2560 pixels wide.
  The first pass caught edge clipping and marker overlap. The final pass
  found neither on the home or Experience page.

## Commands and limits

Ran `npm run typecheck`, `npm run build:public`, `git diff --check` and
local Playwright probes against the export. No permanent test dependencies
or coverage targets added. The database publishing test is outside this
visual pass. No physical phone or deployment was used.

## Motion

At 390×844 with device scale 3, requestAnimationFrame callbacks averaged
118.7/s in Chromium and 48.3/s in WebKit in the final sample. WebKit's
95th-percentile interval was 18 ms with one 222 ms maximum. The larger gaps
cluster at scene setup and cleanup. These measurements are host-dependent
and do not measure displayed frames on a real phone.
