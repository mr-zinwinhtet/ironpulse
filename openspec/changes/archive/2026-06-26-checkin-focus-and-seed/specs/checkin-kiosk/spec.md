## MODIFIED Requirements

### Requirement: Kiosk view is always-on and auto-focuses input
The system SHALL provide a dedicated Check-In view that auto-focuses a text input on mount and re-focuses it automatically after each check-in event. While the Check-In view is active, the scan input SHALL maintain focus unconditionally — any user interaction with the surrounding page (clicking empty space, the card background, or non-interactive elements) SHALL NOT move focus away from the scan input. The input SHALL be re-focused immediately if any such click is detected.

#### Scenario: Input focused on view load
- **WHEN** the user navigates to the Check-In view
- **THEN** the ID input field SHALL receive focus immediately without any click required

#### Scenario: Input re-focused after check-in
- **WHEN** a check-in event completes (success or failure)
- **THEN** the input SHALL be cleared and re-focused within 3 seconds so the next card can be scanned immediately

#### Scenario: Click on empty kiosk background does not lose focus
- **WHEN** the user clicks on any empty area of the Check-In view (background, gym name text, icon, footer)
- **THEN** the scan input SHALL retain focus and any keystrokes from a card reader SHALL be captured correctly

#### Scenario: Click outside kiosk (sidebar, other page area) does not lose focus
- **WHEN** the user clicks anywhere on the page outside the scan input while the Check-In view is active
- **THEN** focus SHALL be returned to the scan input immediately, before the next keystroke from a card reader

#### Scenario: Focus trap deactivates on view change
- **WHEN** the user navigates away from the Check-In view
- **THEN** the focus trap SHALL be removed and other inputs on the new view SHALL behave normally
