## 1. Backend Implementation

- [x] 1.1 Add `ErrorLog` model to `backend/models.py`
- [x] 1.2 Add `ErrorLog` Pydantic schema to `backend/schemas.py`
- [x] 1.3 Add `create_error_log`, `get_error_logs`, and `clear_error_logs` CRUD functions
- [x] 1.4 Add global exception handler in `backend/main.py` that logs to DB
- [x] 1.5 Add `GET /admin/error-logs` endpoint
- [x] 1.6 Add `DELETE /admin/error-logs` endpoint

## 2. Frontend Implementation

- [x] 2.1 Add error logs state and fetch logic in `App.jsx`
- [x] 2.2 Add "Error Logs" section to the Admin panel view
- [x] 2.3 Add "Clear All Logs" button that calls DELETE endpoint

## 3. Verification

- [ ] 3.1 Trigger a server error manually and verify it appears in the Admin error logs
- [ ] 3.2 Verify gym_id is captured correctly in logs when authenticated
- [ ] 3.3 Verify "Clear All" empties the log table
