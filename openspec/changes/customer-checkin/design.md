## Context

IronPulse is a FastAPI + SQLite backend with a React + Vite + Tailwind frontend. There is currently no attendance tracking — no record of who entered the gym or when. The front desk runs the app on a browser that stays open all day, operated by a cashier or the owner. Card readers used at Myanmar gyms typically act as keyboard-wedge HID devices, meaning they output the card's encoded value as keystrokes followed by Enter — no driver or special API needed.

## Goals / Non-Goals

**Goals:**
- Append-only `checkins` table that records every entry event (member ID, name, status snapshot, timestamp)
- Kiosk view that auto-focuses an input, accepts any keyboard-wedge card reader, and gives instant visual feedback (green = valid, orange = expiring, red = expired/unknown)
- History view showing check-ins for a selected date, with search and a total-count summary
- Sidebar badge showing today's check-in count
- Both owner and cashier can use the kiosk and view history

**Non-Goals:**
- Actual NFC/RFID hardware integration beyond keyboard-wedge (no serial port or SDK)
- Biometric check-in
- Member photo capture or display
- Preventing duplicate check-ins (same member can check in multiple times; this is intentional — some gyms charge per session)
- Exporting or reporting across multiple days in a single view

## Decisions

### 1. New `checkins` table, not reusing `members`

**Decision**: Add a dedicated `checkins` table rather than logging into the `members` row.

**Rationale**: `members` is a state table (current membership). Check-ins are events — an append-only log. Mixing the two would make querying attendance awkward and risk overwriting membership data. A separate table also lets us query by date without touching the member rows.

**Alternative considered**: Adding a `last_checkin_at` column to `members`. Rejected — loses all history, can't show daily attendance.

### 2. Store `member_name` and `status_at_checkin` as snapshot columns

**Decision**: Denormalize name and status into the `checkins` row at write time.

**Rationale**: If a member is later deleted or their name changes, historical check-in records should still be readable. Snapshotting also makes the history query a simple SELECT with no JOIN.

**Alternative considered**: JOIN to `members` at query time. Rejected — breaks if member is deleted, slower for large history queries.

### 3. Keyboard-wedge as the sole card input method

**Decision**: The kiosk input is a plain `<input>` that auto-focuses. Card readers output the ID as keystrokes + Enter. No special JS library needed.

**Rationale**: Keyboard-wedge readers are cheap, universal, and require zero driver integration. The same input also accepts manual typing, so the kiosk works with no hardware at all.

**Alternative considered**: Web Serial API for direct port access. Rejected — requires HTTPS, browser flags, and hardware-specific drivers; overkill for this use case.

### 4. Check-in endpoint is open to any active-gym user (owner or cashier)

**Decision**: `POST /checkins` and `GET /checkins` require only `get_current_active_gym`, not an owner-only guard.

**Rationale**: Cashiers run the front desk. Restricting check-in to owners would make the feature unusable in practice.

### 5. Migration via `run_migrations()` — no new migration framework

**Decision**: Add `CREATE TABLE IF NOT EXISTS checkins (...)` to the existing `run_migrations()` function.

**Rationale**: The project already uses idempotent `try/except` ALTER TABLE migrations. A `CREATE TABLE IF NOT EXISTS` fits the same pattern.

## Risks / Trade-offs

- **No duplicate prevention** → A member who taps twice gets two records. Mitigation: acceptable per spec; history view shows all events so staff can see duplicates.
- **Snapshot denormalization** → If member data changes, old check-ins reflect the state at entry time (intentional, but may confuse staff reviewing old history). Mitigation: history UI labels the column "Name at Entry".
- **Kiosk stays focused** → If another part of the app is opened in the same tab, the kiosk input loses focus. Mitigation: kiosk view has a prominent "Tap to re-focus" area that clicks the input back.

## Migration Plan

1. Backend restart applies `CREATE TABLE IF NOT EXISTS checkins` migration automatically.
2. No data backfill needed — history starts from the day the feature is deployed.
3. Rollback: remove the two new endpoints and the sidebar item; the table can remain (harmless).
