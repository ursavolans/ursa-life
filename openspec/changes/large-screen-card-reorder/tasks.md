# Tasks

Fixtures are fictitious. Screen tests run in WebKit with touch (`hasTouch: true`) at 1180 × 820 and 820 × 1180.

## 1. Reorder logic and unit tests

- [x] 1.1 Add pure 1D slot-targeting (`cardSlotTarget`, `cardSlotShift`) and group-scoped reorder (`reorderLargeCards`) helpers in `platform/src/lib/large-screen.ts`
- [x] 1.2 Add unit tests in `platform/src/lib/large-screen.test.ts` covering vertical/horizontal slots, sibling shifts, `focus` and `rest` group isolation, non-active/other-year preservation, and tied-order normalization

## 2. Large-screen drag interaction and styles

- [x] 2.1 Add `platform/src/components/shell/use-large-card-reorder.ts` supporting touch and mouse long-press drag in landscape (vertical + edge auto-scroll) and portrait (horizontal + edge auto-scroll), link callout/drag/click suppression, and `prefers-reduced-motion`
- [x] 2.2 Wire `useLargeCardReorder`, `draggable={false}`, `data-id`, `data-group`, and scroll-stable `useListPlace` in `platform/src/components/shell/large-shell.tsx`
- [x] 2.3 Add touch-callout suppression and scoped `[data-slot="ls-card"].is-drag` / `.is-shifting` rules using design-system tokens in `platform/src/styles/large-screen.css`

## 3. E2E tests and documentation

- [x] 3.1 Add WebKit touch-mode E2E test in `platform/e2e/large-screen-list.webkit.test.ts` covering landscape vertical drag, portrait shelf horizontal drag, link callout & navigation suppression, reload persistence, non-draggable Today, and normal tap navigation
- [x] 3.2 Update `docs/design-spec.md` (§2.4) and `docs/design-reference.md` (Decisions after the approval, List and shelf) with the 2 January 2027 owner decision
- [ ] 3.3 Run `bun run test:e2e` on `large-screen-list.webkit.test.ts` and complete visual acceptance (resting, mid-drag, and reduced-motion states in WebKit and Chromium) before archiving
