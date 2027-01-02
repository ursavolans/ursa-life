# Proposal

## Why

On large screens (iPad and desktop browser, Frosted Light), project cards in the constant `LargeShell` list and portrait shelf are rendered as plain links. Long-pressing a card on iPadOS Safari triggered the native link preview / context menu instead of letting the user pick up and reorder projects in place. Owner decision (2 January 2027): long-pressing a project card in `LargeShell` picks it up to drag and reorder projects. Issue: #892.

## What Changes

- **Long-press card reorder in `LargeShell`:** long press lifts a project card in both the landscape sidebar (vertical drag with edge auto-scroll) and the portrait shelf (horizontal drag with edge auto-scroll), without triggering browser link callouts, native link drag, or click navigation after drop.
- **Group-preserving order persistence:** cards reorder within their own group (`In focus` among `In focus`, `In progress` among `In progress`), persisting the shared project `order` without mutating Focus membership or disturbing hidden/other-year projects. `Today` stays pinned first and is not draggable.
- **Lifted visual state:** scoped `is-drag` and `is-shifting` rules using existing design-system drag tokens, respecting `prefers-reduced-motion`.

Implements `docs/design-spec.md` 2.4 and `docs/design-reference.md` (Large screens — List and shelf).

**Out of scope:** reordering `In focus` cards on the phone/Projects board; dragging a project between `In focus` and `In progress` to toggle Focus; Celestial Atlas large-screen layout.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `large-screen`: long-press drag reordering of project cards in the landscape list and portrait shelf without browser link callouts or accidental navigation.

## Impact

- **Documents:** `docs/design-spec.md` (2.4), `docs/design-reference.md` (Decisions after the approval, List and shelf).
- **Code:** `platform/src/lib/large-screen.ts`, `platform/src/lib/large-screen.test.ts`, `platform/src/components/shell/use-large-card-reorder.ts`, `platform/src/components/shell/large-shell.tsx`, `platform/src/styles/large-screen.css`, `platform/e2e/large-screen-list.webkit.test.ts`.
- **Database schema, backup file, agent access over MCP:** not touched.
