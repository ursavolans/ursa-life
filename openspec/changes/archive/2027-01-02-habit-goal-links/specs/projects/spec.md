## ADDED Requirements

### Requirement: An existing habit is linked to a goal
The goal sheet SHALL link and unlink active habits without changing them and SHALL open a linked habit when tapped. Source: `docs/design-spec.md` 4.1.

#### Scenario: Link habit in goal sheet
- **WHEN** an active habit is chosen under `Link habit` and the goal is saved
- **THEN** the row on the goals screen says `1 habit` and shows a clickable link to that habit

#### Scenario: Deleted habit skipped and restored
- **GIVEN** a goal linked to a habit
- **WHEN** the habit is deleted
- **THEN** the goals screen skips the deleted habit, and restoring the habit brings the link back
