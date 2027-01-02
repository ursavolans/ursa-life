# Proposal

## Why

On large screens (Frosted Light), the Today grouping menu (`Parts of day ⌄`, `Projects ⌄`, `Spheres ⌄`, `Now / Later ⌄`, `Timeline ⌄`) stood inside the narrow left part-heading column, beside `EVENING` on the `Habits` tab, or overlaid over the upper-right corner of Timeline. On 2 January 2027 the owner decided to move the grouping menu onto the right end of the Today tab bar (`All | Tasks | Habits | Notes`) on large screens. Issue: #894.

## What Changes

- Render `<GroupMenu>` once at the right end of `[data-slot="day-tabs"]` on large screens (`useLargeScreen()`) whenever grouping applies (`mode === "timeline" || filter !== "notes"`).
- Omit `<GroupMenu>` from `[data-slot="part-head"]`, `[data-slot="day-empty"]`, the all-done fallback in `TodayGroups`, and the `[data-slot="tl-menu"]` overlay on large screens so it is never duplicated.
- Scope the Timeline upper-right dissolve mask to when `[data-slot="tl-menu"]` is present so large-screen Timeline rows do not fade out under an empty corner.
- Keep valid ARIA structure by placing `role="group" aria-label="Show"` on the tab buttons wrapper (`[data-slot="day-tab-group"]`) beside `<GroupMenu>`.
- Keep phone and Celestial Atlas layouts unchanged.

Implements `docs/design-spec.md` §2.4 and `docs/design-reference.md` (Large screens -> Today on the surface).

**Out of scope:** phone layout, Celestial Atlas layout, grouping menu options or behavior, and other screens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: place the Today grouping mode menu at the right end of the Today tab bar on large screens instead of beside the first heading or over Timeline.

## Impact

- **Documents:** `docs/design-spec.md` (§2.4), `docs/design-reference.md` (Decisions after the approval, Today on the surface).
- **Code:** `platform/src/components/today/day-tabs.tsx`, `platform/src/components/today/group-menu.tsx`, `platform/src/routes/_app/index.tsx`, `platform/src/styles/main-screens.css`, `platform/src/styles/large-screen.css`, and WebKit E2E tests in `platform/e2e/`.
- **Database schema, backup file, agent access over MCP:** not touched.
