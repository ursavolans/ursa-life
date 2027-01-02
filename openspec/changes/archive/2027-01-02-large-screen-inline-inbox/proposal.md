# Proposal

## Why

On large screens (Frosted Light, `useLargeScreen()`), tapping `From Inbox` on Today opens a modal `InboxSheet` on top of the working surface, and tapping `Edit` on an Inbox task stacks a second sheet (`TaskSheet`) on top of it. The owner decided on 2 January 2027 that `From Inbox` on Today should expand Inbox inline in the open space directly below `From Inbox` in the Today tasks column so editing an Inbox task opens one sheet directly over the surface. Issue: #891.

## What Changes

- **Inline Inbox on Today (large screens):** tapping `From Inbox` toggles an inline Inbox region directly below `From Inbox` (`aria-expanded` and rotating chevron), sharing the full Inbox list implementation (`Added <day>` collapsible group, `Earlier`, expandable rows with `+ Today`, `✓ Done`, `Edit`, empty state, and `Undo` status row) with `InboxSheet`.
- **Single-sheet editing:** tapping `Edit` on an inline Inbox task opens `TaskSheet` directly over Today (`onTop={false}`), never sheet-over-sheet.
- **Unchanged phone and Menu flows:** phones (`!large`), Celestial Atlas, and `Menu → Inbox` keep the existing modal `InboxSheet`.

Implements `docs/design-spec.md` 2.4 and `docs/design-reference.md` (Decisions after the approval, Today on the surface).

**Out of scope:** Celestial Atlas large-screen layout; changing the phone `InboxSheet` or `Menu → Inbox` modal flow; changing Inbox membership or grouping rules.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: inline Inbox expansion directly below `From Inbox` on Today.

## Impact

- **Documents:** `docs/design-spec.md` (2.4), `docs/design-reference.md` (Decisions after the approval, Today on the surface).
- **Code:** `platform/src/components/today/inbox-sheet.tsx`, `platform/src/routes/_app/index.tsx`, `platform/src/styles/large-screen.css`, and `platform/e2e/large-screen-inbox.webkit.test.ts`.
- **Database schema, backup file, agent access over MCP:** not touched.
