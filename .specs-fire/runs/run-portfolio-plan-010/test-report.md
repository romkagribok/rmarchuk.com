# Phone verification

Used local builds and Playwright on macOS. Phone sizes and touch input were
emulated. The exact disappearing text could not be reproduced on this host.
A real phone can have different compositing behavior and browser controls.

- In WebKit at 390×844 and device scale 3, tapped the meadow at (286, 681)
  and sampled animation callbacks over 3.6 seconds. Before the fix the mean
  was 3.6 frames/s with a 356 ms 95th percentile frame interval. On the final
  export the same probe averaged 57.8 frames/s with a 19 ms 95th percentile.
  The tap highlight went from translucent gray to transparent. Chrome with
  fourfold CPU throttling went from 53.4 to 60.0 frames/s.
- Compared 27 screenshots of the index heading and article during an idle
  WebKit run. No pixels differed by more than 12 gray levels. Checked
  Chromium as well. After changing the viewport height from 664 to 740
  and 844 pixels the link still opened BookSaver.
- Dragged the oak, reset the rotation, swiped vertically from the canopy and
  tapped the article. The swipe changed no lantern positions.
- Checked intermediate frames of the phone zoom, including the lower edge
  on tall screens. Sampled the crossing at about 48 frames/s in WebKit.
  A few frames still took over 50 ms while loading and switching scenes.
- Checked desktop, mobile, reduced motion, browser history, home mark,
  BookSaver, the smoke, and the oak's angle on return. The local production
  build, static export, type checker and isolated publishing test passed.
