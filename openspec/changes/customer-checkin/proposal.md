## Why

Gym members currently have no formal check-in process — staff have no way to verify who entered the gym on a given day or track attendance patterns. A dedicated check-in screen that runs continuously at the front desk allows members to tap/scan their card (or enter their ID) when entering, giving ownership visibility into daily traffic and enabling cashiers to quickly verify membership status at entry.

## What Changes

- New always-on **Check-In page** accessible from the sidebar (visible to both owner and cashier), designed to stay open at the front desk all day
- Members check in by scanning a card (keyboard-wedge input, like most card readers output) or typing their ID manually
- On successful check-in: member name, photo placeholder, and membership status flash on screen (valid / expiring / expired)
- Expired or unregistered IDs show a clear warning so staff can intercept
- New **Check-In History** view showing today's check-ins with timestamps, searchable and filterable by date
- Daily check-in count shown as a badge on the sidebar item

## Capabilities

### New Capabilities
- `checkin-kiosk`: Always-on entry screen that accepts member ID input (card swipe or manual), validates membership, and records the check-in event with a timestamp
- `checkin-history`: Per-day log of all check-ins — who came in, at what time, and their membership status at the time of entry

### Modified Capabilities
<!-- No existing spec requirements are changing -->

## Impact

- **New DB table**: `checkins` (id, gym_id, member_id, member_name, status_at_checkin, checked_in_at) — a lightweight append-only log; no changes to existing tables
- **Backend**: 2 new endpoints — `POST /checkins` (record entry) and `GET /checkins?date=` (fetch history)
- **Frontend**: new sidebar item "CHECK-IN", two views (kiosk + history); kiosk auto-focuses input on load and after each scan
- No breaking changes to existing APIs or data
