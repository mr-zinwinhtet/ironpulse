## 1. Backend Implementation

- [x] 1.1 Add `update_gym_expiry` function to `backend/crud.py` to update the `expires_at` column
- [x] 1.2 Add `PATCH /admin/gyms/{gym_id}/expiry` endpoint to `backend/main.py`
- [x] 1.3 Apply `get_admin_user` dependency and implement date string validation in the new endpoint

## 2. Frontend Implementation

- [x] 2.1 Implement `handleEditGymExpiry` handler in `frontend/src/App.jsx` to manage the modal state
- [x] 2.2 Add an "Edit" (pencil or text) button to each gym row/card in the "Active Gyms Overview" table
- [x] 2.3 Create the manual extension modal content with a native HTML date input
- [x] 2.4 Connect the modal's confirmation button to the backend PATCH endpoint and refresh admin data on success

## 3. Verification

- [x] 3.1 Test manual extension with a valid date and verify the "Active Gyms Overview" updates
- [x] 3.2 Verify that the `Expires At` date in the database is correctly updated
- [x] 3.3 Ensure unauthorized users receive a 403 error when attempting to hit the new endpoint
