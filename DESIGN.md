# Design notes

**Idea.** "I turn hard problems into working software." Loose pixels are the problem, the assembled picture is the software. Everything that matters on the page is built from square pixels that fall apart and come back together.

**Starting point.** The layout of the first screen follows the MotionSites design "Grilled" (`digital-director`). The portrait, drawings, code and words are this site's own.

**Colour.** Black `#000`, white `#fff`, grey `#a6a6a6` for second-level text, one red `#ff5a4f` for links that matter, the threshold line and the dollar sign. The pixel drawings may use their own colours; the interface may not.

**Type.** Geist for plain words. Jersey 10 for loaded words, names and totals. VT323 for small labels and receipts. All self-hosted.

**Pixels.** `pixels.js` draws each `[data-scene]` element on a small grid, then shows it through one fixed WebGL canvas. `Pixels.set(name, options)` changes a drawing; changed pixels hop to their new colour. Without WebGL, the same drawing shows as a still image. With reduced motion, everything is assembled from the start.

**Portrait.** `hero.js`. The cutout in `assets/img/talha.webp` was made from the original photo.

**Real things only.** No invented awards, clients or results. The 71 strategy values come from the TradeMind research output. The tomatoes and their prices are made up, and the page says so.

**Checks to repeat after a change.** 320 px to 2200 px without sideways scrolling, keyboard only, reduced motion, no WebGL, axe clean.
