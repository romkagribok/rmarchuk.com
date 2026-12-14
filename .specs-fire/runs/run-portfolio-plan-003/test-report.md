# Project tree verification

- Production build and TypeScript checks passed with the pinned Node runtime.
- The isolated PostgreSQL publishing test passed. It now creates four published
  projects, checks the three featured links and confirms all four are in the
  index. It also exercises drafts, diagram privacy, update and unpublish.
- Headless Chrome on the local production build at 1280×800, 768×1024, 390×844
  and 320×590 rendered the Three.js canvas and opened the published BookSaver
  entry before or after scrolling. No horizontal overflow was detected.
- Verified camera movement with scroll and return navigation. Reduced motion
  skips the extra travel. Keyboard navigation opened BookSaver with JavaScript
  disabled, WebGL disabled, reduced motion and normal motion.
- Rechecked the home page, footer, cottage and forest links at all four sizes.
  Checked the application log and loopback listeners for Next.js and PostgreSQL.

Phone checks used simulated viewports. WebGL ran in Chrome with software
rendering available. No physical mobile performance measurements were taken.
Code coverage was not measured. The run script defaults to zero.
