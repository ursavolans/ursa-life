## MODIFIED Requirements

### Requirement: Tasks stand beside habits
On a large screen the tab `All` in Parts of the day SHALL show the tasks beside the habits and the day notes, and tapping a task under `All` SHALL keep opening the task sheet. The tab `Tasks` SHALL show the tasks beside the chosen task's inline editor with no habits shown. Source: `docs/design-spec.md` 2.4.

#### Scenario: All
- **GIVEN** today has tasks, habits and a note
- **WHEN** Today is opened in landscape or in portrait
- **THEN** the habits stand beside the first task, the note stands under the habits, and tapping a task opens its sheet

#### Scenario: Tasks
- **WHEN** the tab `Tasks` is chosen
- **THEN** the tasks stand beside the inline task editor and no habit is shown

## ADDED Requirements

### Requirement: The tasks of the day stand beside the chosen task
Outside Timeline on a large screen the tab `Tasks` of Today SHALL show the tasks of the day beside the chosen task's inline editor without a modal sheet. The first open task (or the first task when all are done) SHALL be chosen by default, and tapping a row SHALL select it in place. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing and editing a task inline
- **GIVEN** today has two open tasks
- **WHEN** the tab `Tasks` is opened, the second task is tapped, and its title is edited and saved
- **THEN** the first open task is shown inline beside the list, then the second task with `aria-current="true"` and no modal sheet, and saving persists the updated title

#### Scenario: Switching tasks preserves unsaved drafts and Cancel discards them
- **GIVEN** the first task is edited inline without saving
- **WHEN** the second task is tapped and then the first task is tapped again, and `Cancel` is tapped
- **THEN** the unsaved edit is restored when returning to the first task and discarded when `Cancel` is tapped

#### Scenario: Deleting a task and viewing a day without tasks
- **GIVEN** today has two tasks and another day has none
- **WHEN** the selected task is deleted inline and then the empty day is opened on `Tasks`
- **THEN** the remaining task becomes selected in place, and the empty day shows the empty message at full width with no editor column

#### Scenario: Phone layout keeps the task sheet
- **GIVEN** a phone window 390 px wide
- **WHEN** the tab `Tasks` is opened and a task is tapped
- **THEN** no inline editor column is shown and the task opens in its sheet
