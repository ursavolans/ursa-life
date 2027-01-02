# habits Specification

## Purpose

How a habit shows the way it is kept: the map of its year and the calendar of its month.

## Requirements

### Requirement: The map of the year shows the whole year
The map of the year of a habit SHALL draw every day of the year: the days of the future as a faint outline, so the grid of the whole year is visible on its first day. Source: `docs/design-reference.md`, Habit page.

#### Scenario: The first day of a year
- **GIVEN** it is 1 January, 10:00 in Finland, and a habit is kept every day
- **WHEN** its page is opened
- **THEN** the map shows today and 364 outlined days of the future

### Requirement: A habit links to goals from its form and shows them on its page
The habit form SHALL offer open goals to link or unlink and SHALL update affected goals on save. The habit page and large-screen side detail SHALL display cards for the goals the habit supports above the year map. Source: `docs/design-spec.md` 6.1.

#### Scenario: Link and unlink goals in habit form
- **GIVEN** an open goal
- **WHEN** the goal is chosen under `Goals` in the habit form and saved
- **THEN** the goal card appears above the year map on the habit page, and unchecking it in the form removes the card

#### Scenario: Open goal from habit page
- **GIVEN** a habit linked to a goal
- **WHEN** the goal card on the habit page is tapped
- **THEN** the goal sheet opens with that habit listed under `Habits`
