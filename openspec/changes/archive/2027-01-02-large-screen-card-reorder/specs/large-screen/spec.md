## ADDED Requirements

### Requirement: Project cards in the list reorder by long press
On a large screen, a long press on a project card in the landscape list or on the portrait shelf SHALL lift the card to drag and reorder projects within its group (`In focus` or `In progress`) without opening the browser link context menu or navigating on release, and SHALL persist the new shared project order. `Today` SHALL stay pinned first and SHALL NOT be draggable. Source: `docs/design-spec.md` 2.4.

#### Scenario: Reordering in the landscape list
- **GIVEN** two active projects in progress in the landscape list while viewing Projects
- **WHEN** the first project card is long-pressed and dragged below the second
- **THEN** the card lifts without opening a link context menu, does not navigate on release, moves below the second card, and keeps the new order after reload

#### Scenario: Reordering on the portrait shelf
- **GIVEN** two active projects in progress on the portrait shelf while viewing Projects
- **WHEN** the first project card is long-pressed and dragged horizontally past the second
- **THEN** the card reorders horizontally without moving `Today` or navigating, and keeps the new order after reload

#### Scenario: Today stays pinned and tapping still opens a project
- **GIVEN** the large-screen list or shelf is shown
- **WHEN** `Today` is long-pressed, and then a project card is tapped quickly
- **THEN** `Today` does not lift, and the quick tap opens the tapped project
