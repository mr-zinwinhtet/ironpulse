## ADDED Requirements

### Requirement: Demo seed populates realistic check-in history
When the demo reset script (`reset_demo.py`) is run, the system SHALL insert realistic check-in records covering the last 7 days for the demo gym, so that the Check-In History view displays populated data immediately after a demo reset without any manual check-ins being required.

#### Scenario: History view has data after demo reset
- **WHEN** `reset_demo.py` is executed and the owner logs in
- **THEN** the Check-In History view SHALL show check-in records for each of the last 7 days

#### Scenario: Seed data covers all three status types
- **WHEN** the history is viewed for any seeded day
- **THEN** records with `active`, `expiring`, and `expired` status badges SHALL all be present, demonstrating all badge colours to the client

#### Scenario: Seed times span realistic gym hours
- **WHEN** check-in records are displayed
- **THEN** their timestamps SHALL fall between 07:00 and 21:00, reflecting realistic gym opening hours
