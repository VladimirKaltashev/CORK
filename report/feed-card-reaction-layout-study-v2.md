# Feed card reaction layout study v2

## Scope

- Rebuilt `prototypes/feed-card-avatar-right.html` as a focused comparison of reaction placement.
- Kept the supplied avatar asset unchanged.
- Did not modify the React application or production theme files.

## Corrections

- All 6 variants now use exactly the same author, metadata, title, description, evidence, and verdict counts.
- Metadata is a single compact line.
- Every card keeps the avatar on the right in the same 252 x 252 container.
- Every avatar uses `object-fit: contain`; there are no cropped-head or alternate-scale concepts.
- Removed broadcast, ticket, framing, and decorative-stripe concepts.

## Reaction variants

1. Buttons below the content.
2. Buttons below the avatar.
3. Vertical buttons beside the avatar.
4. Shared full-width bottom action dock.
5. Compact controls attached to the bottom of the avatar panel.
6. A single interactive verdict bar instead of separate small controls.

## Liveness

- Pointer movement shifts the avatar by at most 3 px horizontally and 2 px vertically.
- Voting updates the local count and verdict percentage without resizing the card.
- Voting triggers a short avatar bump, color response, and `+1` feedback.
- Reduced-motion preferences disable the movement.

## Arguments and identity

- Added the same compact argument strip below all 6 card variants without changing their reaction layouts.
- The strip shows the total count, one recent argument, and a single-line argument composer.
- Submitting an argument updates the preview and count locally.
- Added the Telegram-style `@sasha` handle next to the display name and retained it on the avatar panel.
- Arguments remain visually secondary to verdict voting but are always discoverable.

## Verification

- Prettier parsed the complete standalone HTML successfully.
- Static counts confirm 6 cards, 6 identical titles, and 6 avatar instances.
- Static checks confirm the `@sasha` handle appears in all 6 cards and the shared argument strip is mounted for every card.
- `git diff --check` passed.
- Automated browser reload was blocked after the local server restarted, so this revision was not visually re-screenshotted through browser automation.
- The local Vite server was restarted on port 5176 for manual viewing.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because production application code was not changed.
