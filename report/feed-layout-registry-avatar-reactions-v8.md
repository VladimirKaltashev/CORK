# Feed layout registry and avatar reactions v8

## Scope

- Integrated the four shortlisted feed-card layouts into the React application: Avatar Dock, Avatar Side, Bottom Dock, and Verdict Meter.
- Added a standalone avatar reaction lab for testing server-confirmed accessories and expressions.
- Replaced the provisional clown artwork with the selected Icons8 `kmg-design` jester hat, rendered as a theme-colored mask inside the shared SVG icon component.

## Architecture

- `FEED_CARD_LAYOUT_REGISTRY` is the single source of layout IDs, labels, descriptions, and reaction-control modes.
- `THEME_REGISTRY` is the single source of theme metadata; theme and layout selections are persisted independently.
- `FeedClaimCard` owns shared card semantics while CSS keyed by `data-layout` controls placement. Adding a layout does not require duplicating the card.
- `AvatarRenderProfile` supports a base asset, per-verdict expression assets, object fitting, and per-avatar accessory anchors.
- The reaction store keeps optimistic button counts separate from confirmed avatar counts. The avatar changes only after the reaction request succeeds.

## Interface

- Kept the avatar on the right on desktop and provided a compact mobile stack.
- Enlarged Crown, Clown, and Arguments controls and retained the clean Verdict Meter with explicit vote targets.
- Preserved expandable argument threads and varied their placement by layout.
- Removed relative-age metadata and uses compact `@username` author metadata.
- Added layout selection to Feed and Settings.

## Prototype

- `prototypes/feed-card-avatar-right.html` shows five repeated cards for each final layout.
- `prototypes/avatar-reaction-lab.html` simulates request latency, confirmed verdict transitions, two avatar renderer profiles, expression behavior, and adjustable accessory anchors.

## Intentionally deferred

- No database migration for permanent usernames.
- No production backend schema for returning avatar render profiles or per-verdict image assets.
- The avatar lab uses a mock endpoint; the production store already enforces confirmed-result timing.
- No full theme editor UI yet. Registry metadata and CSS tokens are prepared for that iteration.

## Verification

- `npm run lint`: passed.
- `npm test -- --run`: 61 files, 422 tests passed.
- `npm run build`: passed.
- `npm run e2e`: 6 tests passed.
- `git diff --check`: passed.
- Desktop and mobile prototype renders were inspected in Chromium; no overlap or horizontal overflow was observed.
- Existing build warnings remain for Primer CSS `@position-try` minification and the main bundle size.

## External review

External review skipped: ask-ollama unavailable or timed out.

## Recommended next step

Choose one default card layout, then define the backend avatar-presentation contract before generating the final per-verdict character asset set.
