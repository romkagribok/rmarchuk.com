---
id: experience-visuals
title: Follow Roman’s experience down the mountain
status: completed
created: 2026-12-14T00:35:17Z
completed_at: 2026-12-15T23:29:38Z
---

# Follow Roman’s experience down the mountain

## Goal

Make Experience a place visitors can see from the valley. Travel through clouds
to the summit, then follow a trail down through Roman’s career. Review the
visuals and motion locally before connecting real career data.

## Users

- Visitors exploring Roman’s background on a phone or desktop.
- Roman introducing his work while sharing his screen.

## Problem

Projects has a visible destination in the landscape. Experience currently
opens a placeholder. Visitors need to see where they are going, recognize the
same peak on arrival, and understand which role is current.

## Success Criteria

1. **Find the peak.** The homepage pairs the existing Projects marker with
   an Experience marker pointing at the right summit. Both use the same
   italic label, fine line and ringed dot. Neither obscures Roman’s name.
2. **Follow the approach.** Clicking or tapping Experience moves the camera
   toward the right peak while its outline is still clear. The motion feels
   like the trip into the Projects forest. Blur and cloud cover build during
   the approach. The view reaches white only after the direction is obvious.
3. **Arrive at the summit.** The clouds thin to reveal a detailed close-up
   with the same recognizable ridgeline. The current role sits on the highest
   turn, a short climb below the flag. All three roles fit before scrolling.
4. **Read down the trail.** A zigzag path leads to earlier roles in reverse
   chronological order. Each stop pairs a role, organization and dates with
   its place on the trail. Text stays readable against the mountain.
5. **Scroll into the clouds.** A bank of clouds hides the lower slopes.
   Scrolling farther brings the footer details into view within that mist.
   The artwork continues behind the footer without a hard horizontal edge.

## Constraints

- Local visual prototype only. Keep career editing, database changes, real
  employment data, unrelated sections and deployment outside this intent.
- Draw the new mountain, trail and cloud forms with reproducible SVG geometry
  in the valley’s engraved style. Use no generated image assets. Keep text
  selectable and usable by keyboard.
- Preserve Projects navigation. Direct visits to /experience and reduced-motion
  visits must make the summit readable immediately.

## Notes

### Proposed details for review

Start with the forest journey’s 1.45-second duration. The brief white interval
lets the distant ridge give way to a more detailed drawing without a visible
cut. Keep it short enough that it feels like passing through cloud. Use
clearly marked sample roles and the existing footer links in this first pass.

### Local acceptance checks

- Check desktop and phone layouts in Chromium and WebKit. Inspect the marker
  against the peak, the first visible role and the footer after scrolling.
- Replay slowly and inspect the approach, full cover and reveal. Check for
  abrupt cuts, exposed page edges, lingering white frames and stutter.
- Test tap, keyboard, direct entry, browser Back and reduced motion. Verify
  that Projects still reaches the forest.
- Show the local result for review before any release decision.
