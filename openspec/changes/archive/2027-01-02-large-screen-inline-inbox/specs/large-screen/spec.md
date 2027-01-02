## ADDED Requirements

### Requirement: From Inbox expands inline on Today
On a large screen tapping `From Inbox` on Today SHALL toggle Inbox inline directly below it instead of opening the modal Inbox sheet. The inline list SHALL keep the groups, actions, empty state and `Undo` status of Inbox, and `Edit` SHALL open the task sheet directly without a sheet behind it. Phones and `Menu → Inbox` SHALL keep the modal sheet. Source: `docs/design-spec.md` 2.4.

#### Scenario: Expanding and collapsing in place
- **GIVEN** Today is open on a large screen and Inbox has open tasks
- **WHEN** `From Inbox` is tapped, and then tapped again
- **THEN** the Inbox list expands directly below `From Inbox` with `aria-expanded="true"` and no modal Inbox dialog, and the second tap collapses it with `aria-expanded="false"`

#### Scenario: Editing an inline Inbox task opens one sheet
- **GIVEN** inline Inbox is expanded on Today on a large screen
- **WHEN** an Inbox row is opened and `Edit` is tapped
- **THEN** the task sheet opens directly over Today with no Inbox modal sheet behind it, and closing it returns to Today with inline Inbox still open

#### Scenario: Moving to today and finishing with Undo
- **GIVEN** inline Inbox is expanded on Today on a large screen
- **WHEN** `+ Today` is tapped on a task without a sphere, and `✓ Done` then `Undo` are tapped on another task
- **THEN** the first task is scheduled for today with its status shown inline, and the second leaves on `✓ Done` and returns on `Undo`

#### Scenario: Tabs, groupings and portrait
- **GIVEN** Inbox has open tasks on a large screen
- **WHEN** Today is viewed under `All`, `Tasks`, another grouping such as `By projects`, or in portrait
- **THEN** `From Inbox` expands Inbox inline without opening a modal sheet

#### Scenario: Phone and Menu keep the modal sheet
- **WHEN** `From Inbox ›` is tapped on Today at 390 px width, or `Inbox` is tapped in Menu on a large screen
- **THEN** Inbox opens as a modal sheet
