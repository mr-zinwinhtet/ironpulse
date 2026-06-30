## ADDED Requirements

### Requirement: Gym owner can manage retail items
The system SHALL provide an interface for gym owners to create, read, and delete retail items and their prices.

#### Scenario: Add a new retail item
- **WHEN** a gym owner enters "Purified Water" and "500" and clicks "Add Item"
- **THEN** the system SHALL store the item in the `retail_items` table for that gym
- **AND** the item SHALL appear in the Quick Sell interface
