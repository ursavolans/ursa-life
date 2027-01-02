# Design

## Context

On Today, `FromInbox` sits at the end of the tasks column in `All` and `Tasks` (Parts of day on large screens) and at the end of the list in other groupings. Previously it always opened the modal `InboxSheet`, which stacked `TaskSheet` on top (`onTop={inboxOpen}`) when editing an Inbox task.

## Goals / Non-Goals

**Goals:** expand Inbox inline below `From Inbox` on Today on large screens (`useLargeScreen()`), reuse a single Inbox state and list implementation across `InboxSheet` and `InlineInbox`, open `TaskSheet` directly over Today without a modal sheet underneath, and leave phone and `Menu → Inbox` modal behavior untouched.

**Non-Goals:** modifying `Menu → Inbox`, phone Today, Inbox inclusion rules (`lib/inbox.ts`), or Celestial Atlas.

## Decisions

- **Shared Inbox internals (`inbox-sheet.tsx`):** extract `useInboxState`, `InboxList`, and `InboxFoot` inside `inbox-sheet.tsx` so `InboxSheet` and `InlineInbox` share all grouping, row expansion, `+ Today`, `✓ Done` with `Undo`, leaving-row animation, and empty-state logic without duplication.
- **Inline toggle & scroll visibility (`InlineInbox`):** renders `[data-slot="inline-inbox"]` with the `From Inbox` `<button data-slot="from-inbox" aria-expanded={open}>` (tray icon, label, rotating `chevronDown` matching `DoneFold`) and `[data-slot="inline-inbox-body"]` (`role="region" aria-label="Inbox"`). Opening scrolls `[data-slot="panel-scroll"]` smoothly (or `instant` under Reduce Motion) when the expanded list extends past the bottom edge, keeping `From Inbox` visible. While `open` is true, emptying the last task keeps the empty state and `Completed` + `Undo` status line visible until collapsed; when closed and empty, `InlineInbox` returns `null`.
- **Route wiring (`routes/_app/index.tsx`):** keep separate `inboxOpen` (phone modal) and `inlineInboxOpen` (large-screen inline) states so resizing across the breakpoint never pops a modal unexpectedly. Render `<InlineInbox>` when `large`, keep `<InboxSheet open={!large && inboxOpen}>` and `<TaskSheet onTop={!large && inboxOpen}>`.
- **Scoped CSS (`large-screen.css`):** style `[data-slot="inline-inbox"]` and `[data-slot="inline-inbox-body"]` inside the large-screen Frosted Light media block using existing tokens only, aligning horizontal padding with `[data-slot="done-fold"]` and using `margin-inline` / `padding-inline` on `[data-slot="ib-row"] > div` so open-row `margin-block: -1px` stays intact and rows never bleed into the column gap. Cap `[data-slot="ib-acts"] > div` at `var(--app-width)` so buttons stay well-proportioned in the full-width `Tasks` tab.

## Risks / Trade-offs

- [Window resized while modal Inbox is open on phone] -> `open={!large && inboxOpen}` immediately hides the modal sheet on switching to large screen, avoiding a lingering sheet over Today.
- [Full-width `Tasks` tab stretching 3 action buttons too wide] -> `max-width: var(--app-width)` keeps `+ Today`, `✓ Done`, and `Edit` compact while allowing task titles to use the full column width.
