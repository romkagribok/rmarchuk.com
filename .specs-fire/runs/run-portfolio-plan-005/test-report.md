# Forest journey verification

- TypeScript, the production build and the isolated PostgreSQL publishing
  test passed. The test now checks that the home page no longer carries the
  project promotion or the footer arrow and that the marker reads Projects.
- In Chrome at 1536×960, 390×844 and 320×640: the zoom ran in both
  directions from the forest marker, the header and `rm.`, with the
  engraving scaling to 8× while fading. The oak turned by drag and keyboard
  (30° per arrow press). Home reset it and hid Reset view. No horizontal
  scrolling at any size.
- Found and fixed: on phones the BookSaver caption was hidden at rest
  because a fixed 152px overlap band treated it as colliding with This
  website. Overlap now uses measured caption sizes. All three captions show
  at rest at 390 and 320 wide.

Reduced motion was not re-emulated in this pass. The code skips the
journey when it is set. Physical phone performance remains untested.
