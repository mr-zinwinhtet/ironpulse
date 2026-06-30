## Why

Gym owners need to delegate day-to-day operations to staff without exposing sensitive financial data. This proposal introduces a `staff` role with permissions to handle member registrations, renewals, and retail sales, while keeping the Dashboard and Analytics hidden. It also allows gym owners to manage their staff accounts directly.

## What Changes

- Introduce a new `staff` role in the authentication system.
- Hide the "Dashboard" and any financial analytics from users with the `staff` role.
- Add a "Staff Management" section within the existing "Settings" view for gym owners.
- Ensure staff can process member registrations, renewals, and retail sales.
- Ensure staff can edit member details.

## Capabilities

### New Capabilities
- `staff-account-management`: Ability for gym owners to create and manage staff accounts linked to their gym.
- `role-based-access-control`: Implementation of UI and API restrictions based on the user's role (`admin`, `owner`, `staff`).

### Modified Capabilities
- `authentication-flow`: Update the auth system to recognize and handle the `staff` role.

## Impact

- **Backend:** `models.py` already has a role field. `main.py` needs to update dependencies to check for `staff` access. New endpoints for owners to manage staff.
- **Frontend:** `App.jsx` sidebar and routing logic must be updated to hide/show items based on role. `Settings` view needs a new "Staff" section.
