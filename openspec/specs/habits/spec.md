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

### Requirement: Yes/no habit row on Today shows left icon and right thumbs controls
Every yes/no habit row on Today (`HabitDayRow`) SHALL display the habit's icon in the left slot (matching count and time habits, without repeating the icon before the week dots) and a thumbs-up / thumbs-down pair of buttons on the right side. Source: `docs/design-spec.md` 6.1, `docs/design-reference.md` Today.

#### Scenario: Layout of a yes/no habit row on Today
- **GIVEN** a yes/no habit is scheduled for today (where a new day starts at 04:00 in Finland)
- **WHEN** Today is opened
- **THEN** the row displays the habit icon on the left, seven week dots directly below the title with no duplicate icon, and the thumbs-up and thumbs-down buttons on the right

### Requirement: Thumbs-up and thumbs-down toggle done, not done, and unmarked states
Tapping thumbs-up on a yes/no habit row on Today SHALL mark that day as done (or clear the mark if already done), and tapping thumbs-down SHALL mark that day as explicitly not done (or clear the mark if already not done), updating `aria-pressed` and the today week dot immediately. Source: `docs/design-spec.md` 6.1.

#### Scenario: Marking done, switching to not done, and clearing
- **GIVEN** a yes/no habit is unmarked for today (Finland day starting at 04:00)
- **WHEN** the user taps thumbs-up, then thumbs-down, then thumbs-down again
- **THEN** the first tap marks the day as done (`aria-pressed="true"` on thumbs-up, today's dot is done), the second tap switches the day to explicitly not done (`aria-pressed="true"` on thumbs-down, today's dot is not done), and the third tap clears the mark (`aria-pressed="false"` on both buttons)

#### Scenario: Re-marking a cleared habit mark on the same day
- **GIVEN** a yes/no habit mark for today (Finland day starting at 04:00) was cleared
- **WHEN** the user taps thumbs-up or thumbs-down again for the same habit and day
- **THEN** the mark is saved as live and reflected on screen without staying deleted
