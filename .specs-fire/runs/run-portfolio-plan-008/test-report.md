# Verification

- Turned the oak 60° and paused the first frame on the way home in Chrome.
  The previous build changed 46.72% of the sampled pixels at 1680×800 and
  61.52% at 390×844. The new build changed 0.06% and 0.38% using the home
  mark and 0.00% and 0.23% using Back. The comparison excludes text labels
  and counts mean absolute RGB differences greater than 12 in the central crop.
- Checked Back, Forward, the home mark, forest pin, header, project index
  and BookSaver on desktop and emulated phones. Reduced motion skipped
  the transition. The index was usable with WebGL or JavaScript disabled.
- Checked the clearing from 320 to 1600 pixels wide. Reviewed the final
  edge spacing at 1280×800 and 390×844.
- Sampled both smoke paths one second apart at desktop and phone sizes.
  Their curves moved while the chimney endpoints held still. Both paths
  stayed still with reduced motion.
- Type checking, production build and isolated publishing test passed.
  The app and database listeners were healthy. Home, Projects, BookSaver,
  woodland and forest floor returned 200. No preview errors.

Phone checks used Chrome emulation. No physical phone was tested.
