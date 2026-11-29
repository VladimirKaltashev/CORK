# Interactive Motion v2

## Scope

This pass is limited to the visual behavior requested for the main CORK surface:

- replaced the ball-based cursor trail with a canvas smear that appears only during fast cursor movement;
- gave Obsidian a drifting dossier grid and Acid a moving phosphor band with animated scanlines;
- made cards lift, scale, change surface color, border color, and glow on hover;
- redesigned feed cards around a large user-selected verdict avatar rather than a verdict progress bar;
- added crown, disputed, clown-nose, and stronger clown states derived from the crown/clown split;
- removed relative publish time from the feed-card header;
- replaced initials with a solid-color, background-free head-and-shoulders silhouette when no custom avatar exists;
- replaced the clown-face icon with a round nose, a jester cap, and face-paint marks at the strongest clown verdict;
- restyled reaction controls and the feed's load-more action with tactile hover and press states;
- kept reduced-motion behavior accessible.

## Files changed

- `src/entities/theme/CursorSmear.tsx`
- `src/features/reactions/VerdictAvatar.tsx`
- `src/features/reactions/VerdictAvatar.test.tsx`
- `src/features/reactions/ReactionBar.tsx`
- `src/pages/FeedPage.tsx`
- `src/styles/theme-components.css`
- `src/styles/themes/obsidian.css`
- `src/styles/themes/acid.css`

No planner, timer, feed data, reaction, route, or domain behavior was changed in this pass.

## Verification

- `npx tsc --noEmit` — passed.
- `npm run lint` — passed.
- `npm run test` — passed: 59 files, 405 tests.
- `npm run build` — passed.
- `git diff --check` — passed.

The build retains existing Primer `@position-try` warnings and the existing large JavaScript chunk warning.
