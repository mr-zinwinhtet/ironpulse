## ADDED Requirements

### Requirement: Cashier can apply a discount during member registration
The system SHALL allow a cashier or owner to apply an optional discount when registering a new member. The discount SHALL support two modes: percentage off the monthly fee, or a fixed MMK amount off the monthly fee. The system SHALL calculate and display the final `paid` amount in real time as the discount value changes. An optional free-text reason field SHALL be available alongside the discount input.

#### Scenario: No discount applied (default)
- **WHEN** the cashier opens the registration form and leaves the discount field empty
- **THEN** the `paid` field SHALL default to the gym's configured monthly fee with no reduction

#### Scenario: Percentage discount applied
- **WHEN** the cashier selects percentage mode and enters a value (e.g. 10)
- **THEN** the `paid` field SHALL update in real time to `round(monthlyFee × (1 - value / 100))`

#### Scenario: Fixed-amount discount applied
- **WHEN** the cashier selects fixed-amount mode and enters a value (e.g. 20000)
- **THEN** the `paid` field SHALL update in real time to `max(0, monthlyFee - value)`

#### Scenario: Discount cannot produce a negative paid amount
- **WHEN** the discount value exceeds the monthly fee (in either mode)
- **THEN** the `paid` field SHALL be clamped to 0 and SHALL NOT go negative

#### Scenario: Optional reason field
- **WHEN** the cashier enters text in the discount reason field
- **THEN** the reason SHALL be stored with the member record and visible in the member list

#### Scenario: Reason field left blank
- **WHEN** the cashier leaves the reason field empty
- **THEN** the member SHALL be saved with `discount_reason = null` and no error SHALL be shown

### Requirement: Discount data is stored and visible on the member record
The system SHALL persist `discount_type`, `discount_value`, and `discount_reason` on the member record. The member list SHALL display a discount badge or indicator when a discount was applied, showing the discount amount and reason (if any).

#### Scenario: Discount stored on registration
- **WHEN** a member is registered with a discount
- **THEN** the backend SHALL store `discount_type` (percent or fixed), `discount_value` (the number entered), and `discount_reason` (text or null) on the member row

#### Scenario: Discount visible in member list
- **WHEN** the owner or cashier views the Active Members table
- **THEN** members who received a discount SHALL show a discount indicator (e.g. badge or note) with the discount amount

#### Scenario: No discount indicator for full-price members
- **WHEN** a member was registered without any discount
- **THEN** no discount badge or indicator SHALL appear on their row
