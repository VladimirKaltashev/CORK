# Feed Card Verdict Visual Cleanup v1

## What changed

- Removed the duplicated reaction counter from the right-side feed card verdict visual.
- Kept reaction counts in `ReactionBar` as the single interactive/counted reaction surface.
- Reworked `VerdictAvatar` into a compact verdict mark with a live outcome label instead of a second score badge.
- Added a distinct `Король клоунов` visual state for heavily clown-led claims.

## Verdict progression

The right-side portrait now tells one visual story without changing reaction thresholds:

- `Король арены`: large polished crown.
- `Претендент`: smaller crown.
- `Шаткая корона`: slipped crown and clown nose.
- `Корона пала`: crown falling away and clown nose.
- `Трон потерян`: clown nose without a crown.
- `Король клоунов`: tarnished jester crown and full clown face.

`Король клоунов` is shown when crown share is 20% or lower, including the common `0 корон / 1+ клоунов` case.

## Portrait redraw

- Rebuilt the status portrait as a fixed 224×224 focal scene so it occupies the maximum practical area of the feed card while keeping decorations inside its bounds.
- Replaced the old torso with a circular portrait and a simpler head-and-shoulders fallback silhouette.
- Decoupled the fallback avatar color from the active theme brand; Acid now uses a muted gray-green portrait.
- The slipping crown remains on the head and strongly wobbles when the card is hovered instead of falling through the portrait.
- The clown nose is anchored to the center of the face rather than to the outer card frame.
- The strongest clown state is reduced to a contained tarnished crown, centered nose, ring, and one verdict label below the portrait.
- Avatar artwork and verdict decorations now live in independent layers. Optional percentage-based face/crown anchors allow future custom avatar designs to align status decorations without rewriting the component.
- Reaction thresholds and interaction behavior were not changed.

## Files changed

- `src/features/reactions/VerdictAvatar.tsx`
- `src/features/reactions/verdictState.ts`
- `src/features/reactions/VerdictAvatar.test.tsx`
- `src/styles/theme-components.css`
- `src/styles/themes/acid.css`

## Checks

- `npx tsc --noEmit` passed.
- `npm run test` passed: 59 files, 409 tests.
- `npm run lint` passed.
- `npm run build` passed.

Build still prints existing lightningcss warnings about `@position-try` from bundled CSS and the existing large chunk warning.

## Notes

- No reaction storage/model changes.
- No DB/schema changes.
- No new assets or SVG icons.
- No commit was made.
