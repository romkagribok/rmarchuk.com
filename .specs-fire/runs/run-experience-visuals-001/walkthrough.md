---
run: run-experience-visuals-001
work_item: summit
intent: experience-visuals
mode: confirm
---

# Experience walkthrough

Open the local home page and select the Experience label on the right ridge.
Watch the mountain grow before the clouds cover it. Follow the four sample
stops down to the cloud footer, then use Back to the valley. Open the
Experience URL directly to skip the journey.

## How the drawings connect

The home page and site styles reuse the Projects label, leader and ring.
Valley.tsx keeps the old drawing during navigation. In valley.css, climb
moves its transform origin toward the center. Whiteout covers the switch at
55–65% of 1.45 seconds. The new route is already underneath, so loading the
summit does not depend on the animation finishing.

Summit.tsx splits each ridge segment around its midpoint and displaces it
perpendicular to the segment. The endpoints stay fixed. Shorter cuts create
the shaded faces. The summit and the trail bends share coordinates with the
ordered list in experience/page.tsx. The CSS converts the coordinates to
fractions of the drawing, so text remains selectable while the art scales.

## Scope

One local prototype. No new dependencies or release. The red pennant,
striped sun, four example roles and footer placement are visual proposals.
See test-report.md for the WebKit timing limitation.
