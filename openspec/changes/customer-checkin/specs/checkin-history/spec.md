## ADDED Requirements

### Requirement: Check-in history is viewable by date
The system SHALL provide a history view that shows all check-in records for a selected date, defaulting to today, accessible from the sidebar for both owner and cashier roles.

#### Scenario: Default view shows today's check-ins
- **WHEN** the user opens the Check-In History view
- **THEN** the system SHALL display all check-ins recorded for the current date, sorted by time descending (most recent first)

#### Scenario: User selects a different date
- **WHEN** the user changes the date picker to a past date
- **THEN** the system SHALL fetch and display check-ins for that date

#### Scenario: No check-ins on selected date
- **WHEN** the selected date has no check-in records
- **THEN** the system SHALL display an empty-state message ("No check-ins on this date")

---

### Requirement: Check-in history shows member name, status, and timestamp
Each row in the history list SHALL display the member's name as recorded at check-in time, their membership status at the moment of entry, and the exact time they checked in.

#### Scenario: History row content
- **WHEN** a check-in record is displayed
- **THEN** each row SHALL show: member name, member ID, status badge (active / expiring / expired), and formatted check-in time (HH:MM:SS)

#### Scenario: Expired status is visually distinct
- **WHEN** a check-in record has `status_at_checkin = "expired"`
- **THEN** the status badge SHALL be red to alert staff reviewing history

---

### Requirement: Check-in history is searchable
The system SHALL provide a text search input that filters the history list by member name or member ID in real time.

#### Scenario: Search filters results
- **WHEN** the user types in the search input
- **THEN** only rows whose member name or ID contain the search string (case-insensitive) SHALL be displayed

#### Scenario: Search cleared shows all
- **WHEN** the search input is cleared
- **THEN** all check-ins for the selected date SHALL be displayed again

---

### Requirement: Summary count shown above history list
The system SHALL display the total number of check-ins for the selected date above the list, updating when the date or search changes.

#### Scenario: Count reflects filtered results
- **WHEN** a search filter is active
- **THEN** the count SHALL reflect the number of matching rows, not the total for the day

#### Scenario: Count reflects full day when no filter
- **WHEN** no search filter is active
- **THEN** the count SHALL reflect all check-ins for the selected date
