# Feed card verdict meter and icon selection v5

## Scope

- Updated only the standalone prototype `prototypes/feed-card-avatar-right.html`.
- Did not change production React components, themes, or the cursor effect.

## Selected icon system

- Marked Set A / Notch as the selected base system.
- Kept the Set A crown and squared argument bubble.
- Replaced the Set A clown face fragment with a standalone jester cap sized to match the crown.
- Applied the selected crown, cap, and argument SVGs to the real controls in all four retained card variants.

## Avatar verdict cleanup

- Removed `King 68` and `@sasha` from the avatar surface.
- Added a permanent 32 px verdict meter to variants 02, 03, and 04.
- The meter shows the exact King and Clown counts and a proportional acid/pink balance track.
- Kept variant 06 free of the compact meter because its full verdict bar already communicates the scale.
- Voting updates the button count, compact meter, proportional track, and accessible label together.

## Verification

- Prettier check passed.
- JSDOM confirmed 20 card instances, 15 compact meters, and no legacy avatar labels.
- JSDOM confirmed 40 SVG vote icons and 20 SVG argument icons.
- JSDOM confirmed that a King vote changes the count from 68 to 69 in the compact meter.
- Playwright rendered all four variants and the SVG lab in Chromium.
- Playwright confirmed zero compact meters in variant 06.
- Playwright confirmed no horizontal overflow at 1440 px and 390 px viewport widths.
- Desktop and mobile screenshots were visually inspected; the meter does not cover the character's face or card controls.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because production application code was not changed.
