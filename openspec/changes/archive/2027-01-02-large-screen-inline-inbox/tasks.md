# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch at 1180 × 820, 820 × 1180, and 390 × 844.

## 1. Shared Inbox list and inline expansion

- [x] 1.1 Refactor `platform/src/components/today/inbox-sheet.tsx` to share `useInboxState`, `InboxList`, and `InboxFoot` between `InboxSheet` and the new `InlineInbox` component
- [x] 1.2 Wire `InlineInbox` into `platform/src/routes/_app/index.tsx` when `useLargeScreen()` is true while keeping modal `InboxSheet` on phones (`!large`) and `Menu → Inbox`, and ensuring `TaskSheet` opens with `onTop={false}` from inline Inbox
- [x] 1.3 Add scoped large-screen styles for `[data-slot="inline-inbox"]` and `[data-slot="inline-inbox-body"]` in `platform/src/styles/large-screen.css` using tokens only

## 2. Docs and tests

- [x] 2.1 Update `docs/design-spec.md` (§2.4 Large screens) and `docs/design-reference.md` (Decisions after the approval, Today on the surface) with the 2 January 2027 owner decision
- [x] 2.2 Add WebKit touch screen test `platform/e2e/large-screen-inbox.webkit.test.ts` covering expand/collapse, inline `+ Today` / `✓ Done` + `Undo`, single-sheet `Edit`, `All` / `Tasks` / other groupings / portrait, `Menu → Inbox`, and 390 px phone modal parity
- [x] 2.3 Run `bun run check` (`lint`, `format --check`, `typecheck`, `check:specs`, `test`) and confirm zero errors
