# Design

## Context

`LargeShell` renders `Today` followed by this year's active projects (`[...inFocus, ...rest]`) as `<Link data-slot="ls-card">` elements. In landscape, `[data-slot="ls-cards"]` is a vertical scroll container; in portrait, `[data-slot="ls-cards"]` uses `display: contents` so `Today` and all project cards scroll horizontally together inside `[data-slot="ls-scroll"]`.

## Goals / Non-Goals

**Goals:**
- Allow long-press drag reordering of project cards in both landscape (vertical) and portrait (horizontal) with smooth edge auto-scroll.
- Prevent iPadOS Safari link callouts (`-webkit-touch-callout: none`, `contextmenu`), native HTML5 link dragging (`draggable={false}`, `dragstart`), and accidental click navigation right after a drag ends.
- Keep `Today` pinned first and non-draggable, and keep `In focus` and `In progress` reorder-scoped to their own groups so Focus stars are never silently mutated.
- Reuse existing design-system drag tokens (`--frost-drag-fill`, `--drag-sh`, `--frost-on-sky-edge`, `--ease`) and respect `prefers-reduced-motion`.

**Non-Goals:**
- Changing the Projects screen's `useLongPressReorder` or adding Focus toggling by drag.
- Adding new CSS tokens or changing card dimensions at rest.

## Decisions

- **Pure reorder & slot math in `src/lib/large-screen.ts`:** `cardSlotTarget` and `cardSlotShift` compute closest slot and sibling shifts along one content-space axis (`delta = (pointer - pointer0) + (scroll - scroll0)`), keeping positions accurate during auto-scroll in both orientations. `reorderLargeCards` validates group membership (`focus` vs `rest`) and delegates to `reorderWithin(liveProjects(projects), next)` so hidden, frozen, other-year, and other-group projects preserve their places.
- **Dedicated `useLargeCardReorder` hook attached to `[data-slot="ls-scroll"]`:** attaching listeners to `[data-slot="ls-scroll"]` (which always has a layout box even when `[data-slot="ls-cards"]` is `display: contents` in portrait) and filtering by `[data-slot="ls-card"]` keeps `Today` untouched. Orientation is detected at drag start (`getComputedStyle(cardsEl).display !== "contents"`) to select the active axis and scroll container, and `edgeSpeed` from `src/lib/day-summary.ts` drives edge auto-scroll.
- **Scroll stability after reorder:** `useListPlace` in `LargeShell` reveals `[aria-current="page"]` on route changes or initial card load (`hasCards`) instead of every order change (`ids`), preventing a portrait shelf reorder while on Today from yanking scroll back to `Today`.
- **Unclipped lift in landscape:** `[data-slot="ls-cards"]` expands inline by `var(--sp-4)` (`margin-inline: calc(-1 * var(--sp-4)); padding-inline: var(--sp-4)`) so card width at rest stays identical while lifted cards' scale and shadow are not clipped horizontally.

## Risks / Trade-offs

- [Single-card group] -> If `In focus` or `In progress` has only one card, long press still suppresses the link context menu and native drag while declining to lift an unmovable card.
- [Synthesized click delay on touch WebKit] -> Post-drag click suppression lasts 150 ms and clears immediately on the next `touchstart`/`pointerdown`, blocking accidental navigation without eating a deliberate next tap.
