# Feed card standardized character study v1

## Scope

- Added a standalone prototype at `prototypes/feed-card-avatar-right.html`.
- Copied the supplied source image unchanged to `prototypes/assets/cork-base-avatar.png`.
- Did not modify or integrate any React application component.
- Did not add generated crowns, clown parts, or replacement CSS faces.

## Design directions

- Created 6 feed-card treatments with the character always on the right: Arena Split, Character Bleed, Score Tower, Broadcast Frame, Verdict Ticket, and Compact Feed.
- Used background blending to remove the visible white image rectangle without modifying the supplied bitmap.
- Added a restrained pointer-driven tilt to the right-side character area.
- Added selectable verdict buttons with local count feedback for prototype interaction.
- Added reduced-motion handling.

## Verification

- Prettier parsed the standalone HTML successfully.
- Browser inspection found exactly 6 feed cards.
- All 6 bitmap instances loaded successfully.
- Browser check at 1280 x 720 found no horizontal overflow.
- Vote interaction changed the selected state and incremented the displayed count.
- Source and copied image SHA-1 hashes match.
- Visual screenshots were reviewed for the primary, score-tower, broadcast, ticket, and compact layouts.

## Recommendation

- Continue with layout 06 as the default feed-card density.
- Keep layout 01 as the more expressive large-card direction.
- Define the avatar system as one standardized base body plus authored bitmap layers or animation states for clothing, crown, clown treatment, and reactions.
- Keep idle motion minimal. Use pointer tilt on hover and reserve particles or crown showers for the moment a vote is cast.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because this iteration adds an isolated dependency-free prototype only.
