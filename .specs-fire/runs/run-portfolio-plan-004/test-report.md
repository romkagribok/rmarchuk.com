# Woodland verification

- TypeScript, the production build and the isolated PostgreSQL publishing
  test passed. The test now checks that an empty catalog has three preview
  links and a single publication leaves two. Four publications still yield
  three project links in the tree and four in the index.
- In Chrome, resized the same page through 1440×900, 390×844, 768×1024,
  320×590, 960×720 and 375×812. Each lantern and caption hit the correct
  anchor before and after scrolling. Emulated taps opened all three pages.
- Verified the moving camera, keyboard access, the full index, reduced
  motion, disabled JavaScript, missing WebGL and loss of the WebGL context.
  Checked desktop and phone stills visually. Rechecked the home page,
  cottage, forest and BookSaver navigation at four sizes.
- The local app and database listened on loopback. The app returned 200
  for the home and Projects routes. No application errors appeared in the log.

Mobile checks used Chrome emulation. Physical phone performance remains
untested. Code coverage was not measured. The FIRE script defaults to zero.
