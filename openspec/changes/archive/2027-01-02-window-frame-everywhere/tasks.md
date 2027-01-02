# Tasks

- [x] Extend `WindowFrame` and add `Window` in `platform/src/components/ui/window.tsx`, and keep `FormHead` titles clear of the action button inside `[data-slot="sheet"][data-window]` (`parts.css`)
- [x] Convert compact, short-text, and nested overlays to `WindowFrame` / `Window` (`confirm.tsx`, `day-state-sheet.tsx`, `entry-sheet.tsx` for notes, `project-note-sheet.tsx`, `project-links-tab.tsx`, `project-stages.tsx`, `habit-day-sheet.tsx`, `timer.tsx`, `compact-stars.tsx`, `shopping-paste-sheet.tsx`)
- [x] Center tall `SheetFrame` forms and `SphereMenu` as floating dialogs without grab handles or pull-to-dismiss on large screens (`sheet.tsx`, `use-sheet-move.ts`, `sphere-menu.tsx`, `large-screen.css`), keeping phone tall bottom sheets unchanged
- [x] Update `docs/design-reference.md`, `docs/design-spec.md`, and `docs/design-system.md`
- [x] Update E2E screen tests in `platform/e2e/` for centered compact windows without grab handles, large-screen centered `SheetFrame` dialogs, and phone tall bottom-sheet handles
- [x] Run WebKit E2E (`bun run test:e2e`) and verify visual acceptance across Frosted Light, Celestial Atlas, and large screens before archiving
