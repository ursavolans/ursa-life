# Design

## Context

On Today, `DayTabs` renders the `All | Tasks | Habits | Notes` filter row inside `[data-slot="day-tabs"]`, while `GroupMenu` renders in `TodayGroups` (inside the first `[data-slot="part-head"]`, `EmptyDay`, or the `fold && finished.length` branch) or in `[data-slot="tl-menu"]` for Timeline.

## Goals / Non-Goals

**Goals:** place `<GroupMenu>` at the right end of `[data-slot="day-tabs"]` on large screens (`useLargeScreen()`), prevent any duplicate `<GroupMenu>` inside the list or Timeline overlay, preserve the exact visibility rule (`mode === "timeline" || filter !== "notes"`), keep >= 44 px touch height and clear separation from `Notes` down to 744 px portrait, keep dropdown right-aligned inside the panel, and leave phones and Celestial Atlas unchanged.

**Non-Goals:** changing phone Today layout, changing `GroupMenu` options, or adding new design tokens.

## Decisions

- **ARIA & container split in `DayTabs`:** `[data-slot="day-tabs"]` remains the full-width flex bar (preserving its bottom hairline and panel margins). The four filter buttons sit inside `<div data-slot="day-tab-group" role="group" aria-label="Show">`, and an optional `end?: ReactNode` prop renders `<GroupMenu>` as a sibling after the group. Tab button CSS rules in `main-screens.css` target `[data-slot="day-tab-group"] button` so tab typography and `::before` hit areas never leak onto `[data-slot="group-menu"]`.
- **Single placement in `index.tsx`:** `showMenu = mode === "timeline" || filter !== "notes"`. On large screens, `DayTabs` receives `end={large && showMenu ? menu : null}`, `TodayGroups` receives `menu={large ? null : menu}`, and `[data-slot="tl-menu"]` renders only when `!large && mode === "timeline"`.
- **Large-screen bar geometry (`large-screen.css`):** `[data-slot="day-tab-group"]` stays left-aligned with `gap: var(--sp-10)`; `[data-slot="day-tabs"] > [data-slot="group-menu"]` uses `margin-left: auto; height: 100%;` with `::after { inset: calc(-1 * var(--sp-3)) calc(-1 * var(--sp-6)); }`, giving 52 px touch height at normal `--modes-h` (40 px) and 46 px at low `--modes-h` (34 px) while staying inside the panel and well clear of the first row.
- **Timeline corner dissolve mask (`main-screens.css`):** scoped to `[data-slot="tl-menu"] + [data-slot="panel-scroll"]` so it applies only when the floating phone Timeline button exists, leaving large-screen Timeline rows undissolved.

## Risks / Trade-offs

- [Narrowest large viewport (744 × 600 px) or narrowest landscape (1024 × 600 px)] -> Inner tab-bar width is >= 640 px while tabs (~250 px) plus longest label (~92 px) leave ~300 px of clear space, preventing overlap.
- [SSR before hydration] -> `useLargeScreen()` returns `false` on the server and switches to `true` on hydration, matching existing large-screen Today layout (`beside`, `summary`).
