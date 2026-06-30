## ADDED Requirements

### Requirement: Kiosk view is always-on and auto-focuses input
The system SHALL provide a dedicated Check-In view that auto-focuses a text input on mount and re-focuses it automatically after each check-in event, so a keyboard-wedge card reader can send input at any time without staff interaction.

#### Scenario: Input focused on view load
- **WHEN** the user navigates to the Check-In view
- **THEN** the ID input field SHALL receive focus immediately without any click required

#### Scenario: Input re-focused after check-in
- **WHEN** a check-in event completes (success or failure)
- **THEN** the input SHALL be cleared and re-focused within 3 seconds so the next card can be scanned immediately

#### Scenario: Manual re-focus tap
- **WHEN** the user clicks anywhere on the kiosk screen background
- **THEN** the input SHALL receive focus

---

### Requirement: Member lookup and check-in recording on ID submit
The system SHALL look up the submitted ID against the gym's member list and POST a check-in record to the backend, capturing the member's name and their membership status at the moment of entry.

#### Scenario: Valid active member checks in
- **WHEN** a member ID is submitted that matches an active (non-expired) member
- **THEN** the system SHALL display the member's name and a green "WELCOME" confirmation for 2–3 seconds
- **THEN** a check-in record SHALL be persisted with `status_at_checkin = "active"`

#### Scenario: Expiring-soon member checks in
- **WHEN** a member ID is submitted whose membership expires within 5 days
- **THEN** the system SHALL display the member's name, an orange "EXPIRING SOON" warning, and the expiry date
- **THEN** a check-in record SHALL be persisted with `status_at_checkin = "expiring"`

#### Scenario: Expired member attempts check-in
- **WHEN** a member ID is submitted whose membership has already expired
- **THEN** the system SHALL display a red "MEMBERSHIP EXPIRED" warning with the member's name and expiry date
- **THEN** a check-in record SHALL still be persisted with `status_at_checkin = "expired"` so staff can review

#### Scenario: Unknown ID submitted
- **WHEN** a submitted ID does not match any member in the gym
- **THEN** the system SHALL display a red "MEMBER NOT FOUND" message
- **THEN** no check-in record SHALL be created

---

### Requirement: Kiosk displays today's running check-in count
The system SHALL show a live counter of how many check-ins have been recorded today, updating after each successful check-in.

#### Scenario: Counter increments on check-in
- **WHEN** a check-in is successfully recorded
- **THEN** the today's count displayed on the kiosk SHALL increment by 1

#### Scenario: Counter shows zero at start of day
- **WHEN** no check-ins have been recorded today
- **THEN** the kiosk SHALL display "0 check-ins today"
