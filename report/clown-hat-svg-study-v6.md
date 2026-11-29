# Clown hat SVG study v6

## Scope

- Updated only the standalone prototype `prototypes/feed-card-avatar-right.html`.
- Did not change production React components, themes, or cursor behavior.

## Focused study

- Replaced the visible multi-family icon comparison with five clown hat candidates.
- Kept the selected Set A / Notch crown and argument icons fixed as context.
- Each candidate uses three bells and a clear hat band derived from the supplied reference.
- The five directions are Classic, Notch, Flop, Compact, and Badge.
- Each direction is shown at 88 px, 17 px, and inside the existing Clown reaction control.
- Candidate 01 is used temporarily in the cards so its real feed context can be evaluated.

## Verification

- Prettier check passed.
- JSDOM confirmed five visible candidates, five SVG symbols, five micro previews, and five button previews.
- JSDOM confirmed the previous unrelated icon families are hidden.
- Playwright rendered the study at 1440 px and 390 px viewport widths without horizontal overflow.
- Playwright confirmed that every candidate has a non-empty SVG bounding box.
- Playwright confirmed that the Clown reaction still updates from 32 to 33.
- Desktop, mobile, and real-card screenshots were visually inspected.

## Review

- External Ollama review was not run because no Ollama review tool is available in this session.
- The application test suite was not run because production application code was not changed.
