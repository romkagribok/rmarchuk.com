# Release candidate verification

- Built the local editor, ran the type checker and passed the isolated PostgreSQL publishing test.
- Built the static export with no database or Payload configuration. Checked that BookSaver's diagram matches the published PNG.
- Started the site image on the home server at a loopback-only address. All six HTML routes and the PNG returned 200. The admin, first-owner setup, API and missing paths returned 404. The directory-style Projects URL redirects to the canonical page.
- The first small-screen test caught a hidden BookSaver lantern. After correcting the caption heights, verified all three links and both visible labels at 320, 390 and 1280 CSS pixels. Opened BookSaver, decoded its diagram and visited the remaining sections without a document reload.
- Checked the valley crossing, browser history, project index, home mark and reduced motion in Chrome with phone emulation. Physical phones were not tested.
- Verified the existing image tag 9a2ce6f still contains the previous homepage. The candidate image ID starts with 591efb13c10a. The shared proxy and Compose files on the server match the repository.
