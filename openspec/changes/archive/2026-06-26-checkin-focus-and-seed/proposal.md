## Why

The Check-In kiosk loses input focus whenever the user accidentally clicks an empty area of the page, breaking the card-reader flow and requiring the cashier to click back into the input manually — unacceptable for a front-desk screen that must be hands-free. Similarly, the Members page forces staff to manually click the ID field before they can type, slowing down every new registration. The demo also lacks check-in history seed data, making the History view look empty during client presentations.

## What Changes

- **Check-In kiosk** — a global `mousedown` listener re-focuses the scan input immediately whenever the user clicks anything outside of it, so card readers always land in the right field regardless of accidental clicks
- **Members page** — the ID input auto-focuses when the Members view is opened, so staff can start typing the member ID immediately without touching the mouse
- **Demo seed** — `reset_demo.py` gains realistic check-in records spread across the last 7 days, covering active, expiring, and expired member states, so the History view looks credible during a client demo

## Capabilities

### New Capabilities
<!-- No truly new system capabilities — these are UX hardening and seed improvements -->

### Modified Capabilities
- `checkin-kiosk`: Focus behaviour requirement changes — input must stay focused at all times while on the Check-In view, not just on mount and after a scan
- `checkin-history`: Seed data means History view now has populated content from day one of a demo reset

## Impact

- `frontend/src/App.jsx` — two `useEffect` hooks: one for the kiosk trap-focus listener, one for the Members view auto-focus
- `reset_demo.py` — new block inserting ~40 check-in rows across the last 7 days for the demo gym
- No backend changes, no schema changes, no breaking changes
