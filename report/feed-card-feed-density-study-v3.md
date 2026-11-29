# Feed card feed density study v3

## Scope

- Extended only `prototypes/feed-card-avatar-right.html`.
- Did not modify production React components, themes, or data stores.
- Retained the same reference content and avatar in every card.

## Feed comparison

- Added a sticky six-option switcher above the prototype.
- Each option now renders a feed of five cloned cards using that option's layout.
- The prototype therefore renders 30 cards while keeping content constant across comparisons.
- Only the selected feed is visible.

## Verdict bar

- Kept the verdict bar in variant 06 as a read-only result visualization.
- Added explicit `K` and `C` micro-buttons on either side of the bar.
- Buttons expose labels and tooltips for King and Clown voting.
- Voting updates the numeric verdict, bar percentages, selected state, and avatar feedback.

## Arguments

- Added a reusable threaded argument view with positions, timestamps, nested replies, reply actions, and a composer.
- Variant 01 opens arguments from the attached preview strip.
- Variant 02 opens arguments from the avatar dock.
- Variant 03 opens arguments from the vertical action rail.
- Variant 04 opens arguments from the shared bottom dock.
- Variant 05 opens arguments from the controls attached to the avatar.
- Variant 06 opens arguments from the verdict metadata row.
- The thread format remains consistent so users do not need to relearn discussion reading between layouts.

## Verification

- Prettier parsed the standalone HTML successfully.
- `git diff --check` passed.
- JSDOM verification confirmed 6 feeds, 30 card instances, and exactly one visible feed.
- JSDOM confirmed 10 micro-vote buttons in the five-card variant 06 feed.
- Tab switching activated variant 06 correctly.
- Argument disclosure opened its thread.
- King voting changed the local count from 68 to 69.
- Argument submission changed the count from 19 to 20 and inserted the new text into the thread.
- The running Vite client reloaded after the prototype changes.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because production application code was not changed.
