## MODIFIED Requirements

### Requirement: JWT token includes user role
The system SHALL include the user's `role` in the JWT payload generated upon login.

#### Scenario: Verify role in token
- **WHEN** any user logs in
- **THEN** the system SHALL generate a token containing `sub` (username), `gym_id`, and `role`
- **AND** the backend SHALL use this `role` to enforce permissions
