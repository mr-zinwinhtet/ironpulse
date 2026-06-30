## Why

Currently, admins can only "Issue" a one-time key for gym owners to self-activate. This proposal adds the ability for admins to manually extend a gym's `expires_at` date directly from the Admin Panel, providing more flexibility for manual overrides, bulk extensions, or troubleshooting.

## What Changes

- Add a "Manual Extension" feature for Admins.
- Add an "Edit" button to each gym card in the "Active Gyms Overview" table.
- Implement a backend endpoint to update a gym's expiration date directly.
- Add a custom modal in the frontend for selecting a new expiration date.

## Capabilities

### New Capabilities
- `admin-manual-extension`: The ability for an administrator to manually override and update a gym's expiration date.

### Modified Capabilities
<!-- No requirement changes to existing specs -->

## Impact

- **Backend:** `backend/crud.py` will need an `update_gym_expiry` function. `backend/main.py` will need a new admin-protected route `PATCH /admin/gyms/{gym_id}/expiry`.
- **Frontend:** `frontend/src/App.jsx` will need an "Edit" button in the `Active Gyms Overview` table and a corresponding modal/handler logic.
