## 1. Backend Implementation

- [x] 1.1 Add `phone` and `email` columns to `Gym` model in `backend/models.py`
- [x] 1.2 Add `GymProfileUpdate` schema and update `Gym` schema in `backend/schemas.py`
- [x] 1.3 Add `update_gym_profile` CRUD function in `backend/crud.py`
- [x] 1.4 Add startup migration (ALTER TABLE) in `backend/main.py`
- [x] 1.5 Add `PATCH /gym/profile` endpoint in `backend/main.py`

## 2. Frontend Implementation

- [x] 2.1 Add gym profile state and `handleUpdateProfile` handler in `App.jsx`
- [x] 2.2 Populate profile fields on data fetch from `/gym/status`
- [x] 2.3 Add "GYM PROFILE" card in the Settings view
- [x] 2.4 Show phone and email on Admin gym cards

## 3. Verification

- [ ] 3.1 Verify saving phone/email in Settings persists after page reload
- [ ] 3.2 Verify Admin panel shows updated phone/email on gym cards
- [ ] 3.3 Verify migration runs cleanly on an existing DB without data loss
