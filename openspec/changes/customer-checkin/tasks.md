## 1. Database & Backend Model

- [x] 1.1 Add `Checkin` model to `backend/models.py` with columns: `id`, `gym_id`, `member_id`, `member_name`, `status_at_checkin`, `checked_in_at`
- [x] 1.2 Add `CREATE TABLE IF NOT EXISTS checkins` migration to `run_migrations()` in `backend/main.py`
- [x] 1.3 Add `CheckinCreate` and `Checkin` schemas to `backend/schemas.py`

## 2. Backend CRUD & Endpoints

- [x] 2.1 Add `record_checkin(db, gym_id, member_id, member_name, status)` in `backend/crud.py`
- [x] 2.2 Add `get_checkins(db, gym_id, date)` in `backend/crud.py` — returns all check-ins for a given date, sorted descending
- [x] 2.3 Add `POST /checkins` endpoint — looks up member, determines status, persists record, returns result
- [x] 2.4 Add `GET /checkins?date=` endpoint — returns check-ins for the given date (defaults to today)

## 3. Frontend — Kiosk View

- [x] 3.1 Add `ScanQr` (or `ScanLine`) icon import and "CHECK-IN" sidebar item visible to all roles (owner + cashier)
- [x] 3.2 Add `checkins` and `checkinDate` state; fetch today's count in `fetchData`
- [x] 3.3 Create the kiosk view (`view === 'checkin'`): full-screen dark card with a large centered input, gym name header, and today's count footer
- [x] 3.4 Auto-focus the input on view mount and after each scan using a `useEffect` / `useRef`
- [x] 3.5 On Enter key (or form submit), call `POST /checkins` with the scanned ID
- [x] 3.6 Show result feedback overlay: green for active, orange for expiring (with expiry date), red for expired or not-found — auto-dismiss after 3 seconds and re-focus input
- [x] 3.7 Increment today's live counter in the kiosk footer after each successful check-in
- [x] 3.8 Clicking the background re-focuses the input

## 4. Frontend — History View

- [x] 4.1 Add a "HISTORY" tab or toggle within the Check-In section to switch between kiosk and history views
- [x] 4.2 Add `checkinHistoryDate` state defaulting to today; fetch history when date changes
- [x] 4.3 Render history table with columns: Time, Member ID, Name at Entry, Status badge
- [x] 4.4 Wire search input to filter rows by name or member ID (client-side)
- [x] 4.5 Show summary count above the table reflecting current filtered results
- [x] 4.6 Status badge colours: green = active, orange = expiring, red = expired

## 5. Sidebar Badge

- [x] 5.1 Add today's check-in count as a badge on the CHECK-IN sidebar item (same pattern as expiredCount badge on Expirations)
- [x] 5.2 Ensure badge updates after each successful kiosk check-in without a full page reload
