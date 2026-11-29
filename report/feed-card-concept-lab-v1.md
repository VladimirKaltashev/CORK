# Feed card concept lab v1

## Scope

- Added a standalone Acid Pop design lab at `prototypes/feed-card-concepts.html`.
- Did not integrate any concept into the React application.
- Did not change the cursor trail or existing theme implementation.

## Concepts

- 10 feed-card layouts: Split Stage, Signal Rail, Acid Poster, Evidence Dossier, Live Scoreboard, Identity First, Duel Frame, Verdict Ticket, Broadcast Card, and Modular Board.
- 7 avatar systems: Flat Totem, Halo Outline, Faceted Mask, X-ray Outline, Pixel Player, Profile Figure, and Dual Verdict.
- 5 shared verdict states from King 90 to Clown 90.
- High clown verdict uses a round nose and a separate graphic jester collar instead of an emoji.
- Each card can be marked with a shortlist star for visual comparison.

## Verification

- Prettier parser completed successfully for the standalone HTML.
- Browser DOM check found exactly 10 card concepts and 7 avatar variants.
- All 5 verdict controls updated the document state and retained exactly one active control.
- High-clown-only collar state was verified in the browser.
- Desktop viewport check at 1280 x 720 found no horizontal overflow.
- Shortlist interaction changed the selected card state and marker.
- Visual screenshots were reviewed for the card feed and avatar laboratory.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- No application test suite was run because this iteration adds an isolated dependency-free prototype and does not modify application code.

## Next decision

Choose 2-3 card numbers and 1-2 avatar letters. The next design round should combine only those shortlisted directions before any application integration.
