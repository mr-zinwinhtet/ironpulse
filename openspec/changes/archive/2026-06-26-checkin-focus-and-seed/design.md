## Context

The Check-In kiosk was built with `autoFocus` and a post-scan `setTimeout` re-focus, but these only fire at mount and after a scan result clears. Any click on the surrounding page (empty card background, sidebar, etc.) moves browser focus away from the input. Card readers send keystrokes to wherever focus is, so a misplaced click silently drops the scan. The fix must be persistent — not just reactive to known events.

The Members view has no auto-focus at all; staff must click the ID field before typing.

The demo seed (`reset_demo.py`) has no check-in rows, so the History view is empty in client demos.

## Goals / Non-Goals

**Goals:**
- While `view === 'checkin'`, the scan input SHALL hold focus unconditionally — any click anywhere on the page that would steal focus is intercepted and re-routed back to the input
- When `view === 'members'` mounts, the ID input receives focus automatically
- `reset_demo.py` inserts ~40 realistic check-in rows covering the last 7 days for the demo gym

**Non-Goals:**
- Trapping keyboard Tab/Shift-Tab (accessibility tools still navigate freely)
- Focus management for any view other than Check-In and Members
- Real-time hardware card reader testing

## Decisions

### 1. `mousedown` trap on `document` for kiosk focus lock

**Decision**: Attach a `document.addEventListener('mousedown', handler)` inside a `useEffect` that runs whenever `view === 'checkin'`. The handler calls `e.preventDefault()` which stops the browser from moving focus away from the current element, then immediately calls `checkinInputRef.current?.focus()`.

**Why `mousedown` not `click`**: Focus moves on `mousedown`, before `click` fires. Intercepting `click` is too late — focus has already shifted.

**Why `preventDefault()`**: Prevents the default browser action of re-assigning focus to the clicked element. The input keeps focus without a visible flash.

**Cleanup**: The `useEffect` returns a cleanup that removes the listener when `view` changes away from `'checkin'`, so other views are unaffected.

**Alternative considered**: A `blur` event on the input that calls `focus()` immediately. Rejected — creates a focus fight that breaks browser devtools and modals, and fires on every legitimate focus change (e.g., opening a modal).

### 2. `useEffect` + `useRef` for Members ID auto-focus

**Decision**: Add a `useEffect` that watches `view`. When it becomes `'members'`, call `memberIdInputRef.current?.focus()` after a 50 ms timeout to let React finish rendering the DOM.

**Why the timeout**: React may not have committed the DOM when the effect fires synchronously. A minimal delay ensures the input exists before `focus()` is called.

**Alternative considered**: `autoFocus` attribute on the input. Rejected — `autoFocus` only fires on initial mount, not when the component re-renders due to a `view` state change.

### 3. Seed check-ins via direct SQLite INSERT in `reset_demo.py`

**Decision**: Add a loop in `reset_demo.py` that generates check-in rows for each of the last 7 days using the existing demo members (M01–M15 + historical members). Times are randomised within gym hours (07:00–21:00). Some entries use expired/expiring members to populate all three badge colours in the history view.

**Why 7 days**: Covers a full week's demo — enough to make the date picker meaningful without bloating the seed script.

## Risks / Trade-offs

- **`preventDefault()` on mousedown** → Suppresses default click behaviour on the background div. Interactive children (buttons, inputs inside the kiosk) must call `e.stopPropagation()` to opt out — the kiosk form already does `onClick={e => e.stopPropagation()}`. The modal overlay is outside the kiosk view container so it is unaffected.
- **Members auto-focus** → If a modal is open when `view` switches to `'members'`, the focus call would pull focus out of the modal. Mitigation: the 50 ms delay is after modal transitions complete in practice; acceptable risk given the UX benefit.
