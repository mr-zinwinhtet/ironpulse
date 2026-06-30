## ADDED Requirements

### Requirement: Gym owner can manage staff accounts
The system SHALL provide an interface in the Settings view for gym owners to create and list staff accounts specifically for their gym.

#### Scenario: Owner creates a new staff account
- **WHEN** an owner enters a username and password in the "Staff Management" section
- **THEN** the system SHALL create a new `User` record with the `staff` role
- **AND** the new user SHALL be linked to the owner's `gym_id`
