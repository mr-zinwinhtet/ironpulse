## ADDED Requirements

### Requirement: Staff role has restricted access
The system SHALL restrict access to financial and administrative features for users with the `staff` role.

#### Scenario: Staff member sidebar visibility
- **WHEN** a user with the `staff` role logs in
- **THEN** the system SHALL hide the "Dashboard" and "Admin Panel" items from the sidebar
- **AND** the system SHALL show "Members", "Expirations", "Retail", and "Settings"

#### Scenario: Staff member API restriction
- **WHEN** a user with the `staff` role attempts to access `/analytics/summary`
- **THEN** the system SHALL return a `403 Forbidden` error
