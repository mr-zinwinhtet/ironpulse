## 1. Check-In Kiosk Focus Trap

- [x] 1.1 Add a `useEffect` in `App.jsx` that attaches a `document.addEventListener('mousedown', handler)` when `view === 'checkin'`; the handler calls `e.preventDefault()` then `checkinInputRef.current?.focus()`
- [x] 1.2 Return a cleanup from the same `useEffect` that removes the listener when `view` changes away from `'checkin'`

## 2. Members View Auto-Focus

- [x] 2.1 Declare a `memberIdInputRef = React.useRef(null)` in `App.jsx`
- [x] 2.2 Add a `useEffect` that watches `view`; when it becomes `'members'`, call `memberIdInputRef.current?.focus()` inside a `setTimeout(..., 50)` to allow React to finish rendering
- [x] 2.3 Attach `ref={memberIdInputRef}` to the Member ID `<input>` in the Members view

## 3. Demo Seed — Check-In History

- [x] 3.1 In `reset_demo.py`, add a loop that generates ~40 check-in rows across the last 7 days (5–8 per day) for the demo gym using existing demo members
- [x] 3.2 Spread check-in times between 07:00 and 21:00 and include records for `active`, `expiring`, and `expired` member states so all badge colours appear in the history view
- [x] 3.3 Insert rows directly into the `checkins` table using the same SQLite connection used elsewhere in the reset script
