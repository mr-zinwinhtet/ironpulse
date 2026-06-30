## MODIFIED Requirements

### Requirement: Dashboard displays integrated revenue
The system SHALL aggregate revenue from both member payments and retail sales into the Dashboard's "Total Revenue" KPI.

#### Scenario: Verify integrated revenue
- **WHEN** a gym owner views the Dashboard
- **THEN** the "Total Revenue" KPI SHALL equal (Sum of Member Payments) + (Sum of Retail Sales) for the selected period
- **AND** the Bar Chart SHALL reflect this integrated total
