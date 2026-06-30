## 1. Backend Implementation

- [x] 1.1 Update JWT logic in `backend/main.py` to include the user `role` in the payload
- [x] 1.2 Implement `GET /owner/staff` endpoint in `backend/main.py` to list staff for a gym
- [x] 1.3 Implement `POST /owner/staff` endpoint in `backend/main.py` to allow owners to create staff accounts
- [x] 1.4 Update the `read_financial_summary` endpoint to strictly enforce `owner` (or admin) role check

## 2. Frontend Implementation

- [x] 2.1 Update `Sidebar` in `frontend/src/App.jsx` to conditionally hide "Dashboard" for `staff` role
- [x] 2.2 Implement "Staff Management" section in the `Settings` view within `frontend/src/App.jsx`
- [x] 2.3 Ensure navigation redirects `staff` to `Members` if they land on `Dashboard` by default
- [x] 2.4 Add "Delete Staff" capability to the owner's management view

## 3. Verification

- [x] 3.1 Login as a `staff` member and verify the "Dashboard" is missing from the menu
- [x] 3.2 Login as an `owner`, create a new staff account, and then verify login with that new account
- [x] 3.3 Attempt to manually hit the `/analytics/summary` endpoint as a `staff` user and verify `403 Forbidden`
