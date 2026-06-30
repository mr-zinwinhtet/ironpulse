## ADDED Requirements

### Requirement: Administrator can manually extend gym license
The system SHALL provide an interface for administrators to manually update a gym's `expires_at` date.

#### Scenario: Successful manual extension
- **WHEN** an administrator selects a new date in the gym's edit modal and clicks "Update Expiry"
- **THEN** the system SHALL update the `gyms` table with the new date
- **AND** the system SHALL return a success notification to the administrator
- **AND** the UI SHALL reflect the new date in the "Active Gyms Overview" table
