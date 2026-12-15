# Local visual review, second pass

Roman requested a vertical marker, a tighter crop, blue sky, gray rock and
a return journey. Retain the original landing palette, the sun and the
sample trail. This is an iteration of the local prototype only.

Check that the label stays above the peak on desktop and phone, the summit
reads against the new sky, the footer returns through clouds without jumping
to the summit, and browser Back and reduced motion work.

## Implementation

The marker line now runs vertically at all sizes. The close-up spans 154%
of the desktop viewport and 158% on phones. The taller drawing and adjusted
switchbacks place the upper roles in the first view. The valley keeps its
warm ink. The close-up uses a blue sky, gray hatching and snow-white clouds.

On return, the shared valley temporarily holds an inert copy of the last
mountain view at the previous scroll offset. The cloud cover and zoom play
in reverse. The underlying home page goes straight to the top, avoiding a
second scrolling animation. Reduced motion skips both crossings.

## Local review

Node 24.24.0 typecheck and public export passed. Chromium checked text
bounds at 21 sizes. Chromium and WebKit passed desktop, touch, keyboard,
reduced motion, direct entry, Projects, history and interrupted navigation
checks. Inspected the logo, footer and browser Back returns at the original
offset, under complete cloud cover and on the approach to the valley.
The first footer capture exposed a bottom strip during smooth scrolling.
The fixed return passed the white-frame check in both engines. These are
emulated viewport checks. The first pass's physical-phone caveat remains.
No CMS changes, new dependencies or deployment.

## Third pass, three roles on arrival

Roman requested three visible roles and clouds at the first scroll. Keep
the enlarged mountain width and shorten the switchbacks. The SVG now uses
900 vertical units across 135 percent of the small viewport height. The
three markers sit at 36%, 56.25% and 76.5% of that viewport. The leading
clouds first appear just above the fold. The footer sits inside the cloud
artwork below it. The internship placeholder was removed.

The public build and typecheck passed. A Chromium sweep checked 27 viewport
sizes for text overlap, visible roles before scrolling and cloud placement.
Education in the cloud section is a suggestion, pending Roman’s decision.
