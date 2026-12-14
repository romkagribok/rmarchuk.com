# Clearing verification

- Reproduced the flash in the earlier production build at desktop and phone
  sizes. At the end of the journey, opacity fell from 1 to .12 and the
  clearing shifted down 20.8 CSS pixels as a second animation began.
- On the revised production build, sampled the crossing at 1280×800 and
  390×844 in Chrome. All 68 frames sampled after arrival in each run kept
  full opacity and zero vertical translation. Reviewed intermediate frames
  to check the edges of the expanding forest.
- Checked the printed terrain at widths from 320 to 1600 CSS pixels.
  Exercised keyboard rotation and reset, all three link targets, BookSaver,
  index scrolling, a simulated longer list, Back, Forward, the home mark,
  reduced motion, disabled JavaScript and missing WebGL.
- Type checks, production build and the isolated publishing test passed.
  Both local listeners were healthy. The app, diagram, forest assets and
  transparent stills returned 200. No application errors in the preview log.

Phone checks used emulation. No physical phone performance or code coverage
measurements were taken.
