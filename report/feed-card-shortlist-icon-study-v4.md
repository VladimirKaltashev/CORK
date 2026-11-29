# Feed card shortlist and icon study v4

## Scope

- Updated only the standalone prototype `prototypes/feed-card-avatar-right.html`.
- Did not change production React components or theme files.

## Card shortlist

- Removed variant 01, controls below text.
- Removed variant 05, controls attached to the avatar.
- Retained variants 02, 03, 04, and 06.
- Each retained variant still renders a five-card feed.

## Layout corrections

- Variant 04 now places the argument disclosure on the left side of the bottom dock.
- Variant 04 groups King and Clown controls on the right, directly below the avatar column.
- Variant 06 keeps the verdict bar and micro-vote buttons unchanged.
- Variant 06 moves the argument disclosure into a dedicated row below the verdict bar.

## SVG icon study

- Added a fifth top-level tab for icon comparison.
- Added 4 monochrome SVG families with Crown, Clown, and Arguments symbols.
- Set A uses an angular crown, round nose with collar, and squared speech mark.
- Set B uses interface-like signals: crown trace, jester sign, and thread brackets.
- Set C uses arena-stamp shapes: crown, mask with round nose, and overlapping replies.
- Set D uses pixel geometry while retaining a round clown nose.
- All 12 symbols inherit `currentColor` and are previewed both standalone and inside compact buttons.

## Verification

- Prettier parsed the complete HTML successfully.
- `git diff --check` passed.
- JSDOM confirmed 5 top tabs, 4 card feeds, and 20 card instances.
- JSDOM confirmed the default visible feed is variant 02.
- JSDOM confirmed variant 04 dock order is Arguments, spacer, King, Clown.
- JSDOM confirmed variant 06 arguments are mounted below the verdict bar and the thread opens.
- JSDOM confirmed the icon tab hides all card feeds and shows 4 icon families with 12 SVG symbols.
- The running Vite client reloaded after the changes.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because production application code was not changed.
