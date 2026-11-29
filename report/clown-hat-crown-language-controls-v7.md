# Clown hat crown-language controls v7

## Scope

- Updated only `prototypes/feed-card-avatar-right.html`.
- Kept production React components and theme files unchanged.

## Clown reaction SVG

- Rebuilt the selected clown reaction in the same outline language as the fixed Set A crown.
- Replaced the filled composite silhouette with three independent curved cap contours.
- Added one outlined circular bell to the end of each cap.
- Removed the internal ornament from the hat band so no decorative line competes with the cap contours.
- Kept a single shared outlined band under the three caps.

## Control sizing

- Increased standard vote controls from 36 px to 42 px minimum height.
- Increased the three-control dock in variant 02 from 48 px to 56 px.
- Increased the variant 03 action rail from 76 px to 84 px.
- Increased the variant 04 reaction button width from 114 px to 126 px and its footer row to 56 px.
- Increased variant 06 micro-vote controls to 44 x 46 px.
- Increased Crown, Clown, and Arguments SVGs from 17-18 px to 20-21 px in interactive controls.

## Verification

- Prettier check passed.
- Playwright rendered variants 02, 03, 04, 06, and the SVG reference view without page errors.
- Playwright confirmed no horizontal overflow at 1440 px or 390 px.
- Playwright confirmed the three variant 02 controls are 56 px high.
- Playwright confirmed the three variant 03 controls are 84 x 84 px.
- Playwright confirmed the Clown vote and compact meter still update from 32 to 33.
