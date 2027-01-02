## MODIFIED Requirements

### Requirement: The summary of the day stands in the header of Today
On a large screen the shared Today header SHALL stand at the top of every route and SHALL show the day title, date chevron, day summary (photo, mood, energy, facts, and tracked time), week day strip, and Settings gear for the shown day; Today SHALL have no summary handle. Source: `docs/design-spec.md` 2.4.

#### Scenario: Another day
- **GIVEN** today (after 04:00 in Finland) has tracked time and tomorrow has none
- **WHEN** tomorrow is chosen in the day strip
- **THEN** the shared header shows `0 min`

#### Scenario: Another route
- **WHEN** Projects, a project, Spheres, Menu, or Notes is opened from Today
- **THEN** the shared Today header with its summary, week day strip, and Settings gear stays visible at the top and works in place

### Requirement: The calendar opens beside the list
On a large screen Calendar SHALL open on the working surface from any route while the shared Today header, the list, and the bottom bar stay in view and in use, with Calendar's title, view switch, `Today`, and `Close` inside the top of the calendar panel. Source: `docs/design-spec.md` 2.4.

#### Scenario: Opening
- **WHEN** the date in the shared header is tapped on a landscape iPad from Today or from a project
- **THEN** the calendar panel stands on the surface below the shared header, the list keeps its place, and the underlying route's panel is hidden

#### Scenario: Back to today from the list
- **GIVEN** the calendar is open
- **WHEN** `Today` is tapped in the list
- **THEN** the calendar closes and Today shows today

#### Scenario: A project from the list
- **GIVEN** the calendar is open
- **WHEN** a project is tapped in the list
- **THEN** the project is on the surface and the calendar is closed

## ADDED Requirements

### Requirement: Shared header controls navigate and act in place from any screen
On a large screen tapping a day in the week strip away from Today SHALL select that day and open Today; tapping the day title away from Today SHALL open Today; tapping `+ Photo`, mood/energy, tracked time, or Settings SHALL act in place without leaving the current screen. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a day from a project screen
- **GIVEN** a project screen is open on a landscape iPad on 2 January after 04:00 in Finland
- **WHEN** 3 January is tapped in the shared week day strip
- **THEN** Today opens on 3 January

#### Scenario: Opening Settings or day state from a project screen
- **GIVEN** a project screen is open on a landscape iPad
- **WHEN** the Settings gear or mood/energy area is tapped in the shared header
- **THEN** the matching sheet opens over the project screen without navigating away

### Requirement: Other screens place their own headers inside the working surface panel
On a large screen Projects, Spheres, Menu, and all secondary screens SHALL render their own titles and header controls inside the top of the working surface glass panel below the shared Today header, and Menu SHALL omit its duplicate Settings gear. Source: `docs/design-spec.md` 2.4.

#### Scenario: Non-Today screens keep controls inside the panel
- **WHEN** Projects, a project, Spheres, Menu, Notes, and All habits are opened in landscape, low landscape, and portrait
- **THEN** each screen's own heading and controls appear inside the panel below the shared Today header with no overlap, and Menu shows only the single Settings gear in the shared header
