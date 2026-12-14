# Trail verification

- Type checking, the production build, and the publishing test against an
  isolated PostgreSQL database passed. The local home, project list,
  BookSaver, diagram and forest illustration returned HTTP 200.
- Checked the composition in Chrome from 320 to 1600 CSS pixels wide,
  including the ground near the fold and the end of the list.
- Measured the first quarter-screen scroll. The oak moved the same distance
  as the scroll in desktop, phone, reduced-motion and no-script checks.
  Verified all three light and label targets, jumping to the index, opening
  BookSaver and returning to the valley. Also checked keyboard access with
  WebGL disabled, turning and resetting the tree, history navigation and a
  simulated seven-row index. No horizontal overflow was observed.
- The first animated background ignored the emulated motion preference.
  Rechecked the inline SVG on the production build. In normal mode three
  animations ran. With reduced motion there were zero and screenshots of
  the fox taken 790 milliseconds apart were identical.

Phone and tablet checks used emulation. Physical device performance and
code coverage were not measured.
