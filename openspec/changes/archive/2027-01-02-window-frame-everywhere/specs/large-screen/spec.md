## ADDED Requirements

### Requirement: Modal forms open as centered floating windows on large screens
On a large screen in Frosted Light, remaining modal form sheets (`Settings`, task, habit, project, sphere, goal, shopping, subscription, `Data`, `Agents`, `Friends`, and Menu `Inbox`) and the sphere menu SHALL open as centered floating windows rounded on all four corners without a grab handle or bottom-edge pull-to-dismiss. Source: `docs/design-spec.md`, 2.4 Large screens.

#### Scenario: Tall modal form opened on a large screen
- **WHEN** `Settings`, a task sheet, a habit sheet, a project form, a sphere form, or Menu `Inbox` is opened on a large screen
- **THEN** it opens centered in the viewport with rounded corners on all four sides, has no grab handle, and is not anchored flush to the bottom edge

#### Scenario: Settings fits within the available large-screen height
- **WHEN** `Settings` is opened on a large screen
- **THEN** its height fits within the available viewport height between top and bottom window margins

#### Scenario: Narrowing below the large-screen limit restores phone bottom sheets
- **WHEN** the viewport becomes narrower than the large-screen threshold and a tall modal form is opened
- **THEN** it opens as a bottom sheet with its grab handle and pull-to-dismiss gesture
