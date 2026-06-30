## ADDED Requirements

### Requirement: Gym owner can record quick sales
The system SHALL provide a "Quick Sell" interface where gym owners can record a transaction by clicking an item.

#### Scenario: Perform a quick sale
- **WHEN** a gym owner clicks the "Purified Water" button in the Quick Sell grid
- **THEN** the system SHALL record a new entry in the `retail_sales` table
- **AND** the system SHALL capture the current name ("Purified Water") and price ("500") for historical accuracy
- **AND** the system SHALL show a success notification ("Sold: Purified Water!")
