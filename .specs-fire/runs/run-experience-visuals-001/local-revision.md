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

## Fourth pass, returning to the valley

Roman saw blur and lag on the zoom out. The reversed climb enlarged the
valley sixfold and replayed its blur. The regular home introduction was
also modifying all five SVG groups during the crossing. The new return
starts at 2.6× behind the clouds, moves the whole engraving with one CSS
transform and leaves the uphill blur intact. Both return routes skip the
home introduction. The mountain route retains the hidden SVG for reuse.

A paper-colored gradient replaces the full meadow mask, the SVG grain
repeats a small tile and firs below 40 drawing units use a simpler outline
from the same branch tips. These changes also affect the landing artwork.

Public export, typecheck and diff checks passed. Chromium and WebKit
checked logo, footer, Back, Projects, reduced motion, interruption,
pointer response and birds. The cloud check verifies an opaque overlay
and neutral pixels within three levels of white. Three pixels of the
Chromium tablet capture were 252 gray, one level outside the original
tolerance. Sampled pullback frames had no blur filter.

In one 1.95 s local capture per configuration, the longest animation
callback gaps in milliseconds were 367 to 49 in desktop Chromium and
521 to 204 in desktop WebKit. At the emulated phone size, Chromium
measured 41 to 50 and WebKit 195 to 123. WebKit still spent time on the
first paint and cleanup. These samples include both and are not physical
device or sustained frame-rate measurements.

## Fifth pass, landing markers

Roman asked to move Projects right and mirror Experience below the original
peak. The summit dot stays at the highest point on the right ridge with
the line rising vertically from the label. Keep the original offset where
space allows and a minimum line length on short screens. The Projects
marker now sits at 22% across the wide scene and 24% across the compact
scene. The forest zoom follows it. Short landscape screens fit both markers.

Public export, typecheck, layout checks at 27 sizes and Chromium and WebKit
navigation checks passed. Compared the projected summit vertex with the
pointer anchor in six sizes per browser, all within one CSS pixel.

## Sixth pass, one turn per role

The current role sits at the highest turn, a short climb below the flag.
The same three coordinates drive both the SVG curves and the role markers.
Removed the center dashes and the birds in the mountain scene. The path
meets the summit inside the rock outline and fades into the first clouds.
The homepage meadow interaction remains unchanged.

Public export, typecheck and layout checks at 27 sizes passed. Desktop
and phone viewports in Chromium and WebKit showed all three roles before
scrolling. Each marker aligned with its turn within one CSS pixel. Entry
from the valley and the footer return both passed.

## Seventh pass, the traveler and Journal

The two road edges now meet at one vertex of the far meadow. The traveler
faces the horizon from the nearest visible right turn at (700, 748).
The SVG keeps its proportions as the road stretches and follows the same
parallax as the meadow. The Journal link covers the label, pin and traveler
and leads to the existing Journal page.

The public build, typecheck and diff check passed. Chromium and WebKit
checked the shared horizon vertex, foot placement and link targets at
27 viewport sizes each. Mouse, touch, keyboard, Back, reduced motion,
interrupted Experience navigation and meadow interactions passed locally.

## Eighth pass, horizontal Journal pointer

Journal sits to the right of the traveler with a horizontal line toward
the backpack. The line and label shrink on narrow phones to clear the
trees. The entire group remains one link. The public build passed.
Chromium and WebKit checked placement at 27 sizes and verified mouse,
touch and keyboard navigation to Journal and back.
