## ADDED Requirements

### Requirement: Compact and nested overlays open in a small centered window
Compact, short-text, and nested overlays (`Confirm`, `Day state`, day note editor, project note, project link, stage form, habit day mark, `Timers`, Compact Stars reflection, and `Paste list`) SHALL open in a small centered window without a grab handle rather than a bottom sheet, and SHALL stay above the keyboard when it is open. Source: `docs/design-reference.md`, Bottom sheet and controls.

#### Scenario: Compact overlay opened on a phone screen
- **WHEN** `Confirm`, `Day state`, a day note, a project note, a project link, a project stage, a habit day mark, `Timers`, a Compact Stars reflection, or `Paste list` is opened at phone width
- **THEN** it opens as a centered window (`[data-slot="sheet"][data-window]`) with no grab handle, does not sit flush against the bottom edge, and closes on its cancel/close action, tapping outside, or Escape

#### Scenario: Compact overlay fits without horizontal overflow
- **WHEN** any converted compact overlay is opened at phone width or on a large screen in Frosted Light or Celestial Atlas
- **THEN** its header and controls fit inside the window width without horizontal clipping

#### Scenario: Tall bottom sheets on phones keep their handle and pull-to-dismiss
- **WHEN** a tall form sheet (such as `TaskSheet`, `HabitSheet`, `ProjectEdit`, `SphereForm`, or `SettingsSheet`) is opened at phone width
- **THEN** it opens as a bottom sheet with a grab handle and closes when pulled or flicked down
