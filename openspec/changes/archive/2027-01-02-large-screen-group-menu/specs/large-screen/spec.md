## MODIFIED Requirements

### Requirement: One menu of modes
On a large screen Today SHALL offer its five modes in a single menu button at the right end of the Today tab bar whenever grouping applies (in `All`, `Tasks`, `Habits`, and all tabs of `Timeline`, including empty days), and omit it on `Notes` outside `Timeline`. No duplicate menu SHALL appear in part headings, empty-day blocks, or over Timeline. Source: `docs/design-spec.md` 2.4.

#### Scenario: Choosing a mode
- **WHEN** Today is opened on a large screen, the menu at the right end of the tab bar is opened, and `Timeline` is chosen
- **THEN** the day is shown as Timeline, the button stays at the right end of the tab bar naming `Timeline`, and no second menu appears over the list

#### Scenario: Switching tabs and empty states
- **WHEN** `Tasks`, `Habits`, or an empty day is shown on a large screen
- **THEN** the single grouping menu stays at the right end of the tab bar and does not appear beside a part heading

#### Scenario: Notes outside Timeline
- **GIVEN** Today is in Parts of the day on a large screen
- **WHEN** the `Notes` tab is chosen
- **THEN** the grouping menu is hidden

#### Scenario: Phone layout unchanged
- **WHEN** Today is opened in a 390 px phone window
- **THEN** the grouping menu stays beside the first heading of the list and in its Timeline overlay, not in the tab bar
