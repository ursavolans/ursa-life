## ADDED Requirements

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
