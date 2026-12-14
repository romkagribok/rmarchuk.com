# Review

The only scene object added to the Three.js world is the oak group with
its three suspended project lights. The sky, fog, pines, grasses, trail,
mushrooms and wildlife are separate SVG illustrations. Both static renders
have alpha and use the same terrain as the interactive tree.

The forest floor begins above the roots and continues past the fox. The
trail keeps its width at the tree. The CSS positions the path and shadow
using a shared root height for the live scene and return journey.

Removing the second entrance animation prevents the page from resetting
when the route flag clears. Scaling just the oak avoids exposing page edges
when the surrounding boughs part. The existing reduced-motion path still
bypasses the journey.
