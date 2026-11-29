# Theme Tailwind Bypass Alignment v1

## 1. What was done

Aligned implemented theme-world Tailwind bypass coverage for legacy components that still use generic Tailwind gray classes.

Added token-based overrides for currently used classes that were missing from one or both implemented themes:

- `bg-gray-700`
- `text-gray-800`
- `text-gray-300`
- `text-gray-200`
- `border-gray-600`

## 2. Files changed

- `src/styles/themes/acid.css`
- `src/styles/themes/obsidian.css`

## 3. Decisions made

- Kept this as a CSS compatibility patch instead of migrating planner/auth/onboarding React components to `cork-*` classes.
- Did not override `bg-black`; current usages are modal/overlay backdrops and should remain overlay-specific rather than surface-token backgrounds.
- Used existing theme tokens only. No new tokens, dependencies, components, or theme registry changes.

## 4. What was intentionally not done

- No planner component migration.
- No Acid Pop redesign.
- No Obsidian visual redesign.
- No product, claim, reaction, database, or routing changes.

## 5. Tests/checks and results

- `npx tsc --noEmit` — passed
- `npm run lint` — passed
- `npm run test` — passed (`58` files, `402` tests)
- `npm run build` — passed

Build notes:

- Existing Primer CSS `@position-try` warnings remain.
- Existing Vite large chunk warning remains.

## 6. Git diff summary

```
src/styles/themes/acid.css     | 20 ++++++++++++++++++++
src/styles/themes/obsidian.css |  6 ++++--
2 files changed, 24 insertions(+), 2 deletions(-)
```

## 7. External review status

External review not required: small CSS compatibility patch under the non-trivial change threshold.

## 8. Risks/follow-ups

- The planner module still relies heavily on generic Tailwind classes. This patch reduces theme breakage but does not replace the planned migration to `cork-*`.
- Future theme worlds should either inherit a common bypass strategy or migrate the remaining legacy components before becoming selectable.

## 9. Next recommended step

Migrate planner/timer surfaces from generic Tailwind gray classes to `cork-*` classes and theme tokens.
