## Context

Gym owners need a way to store their contact info (phone, email) in the system so the admin/developer can reach them easily, and so the profile is available for future features (e.g., receipts, notifications).

## Goals / Non-Goals

**Goals:**
- Store phone and email on the Gym record (1-to-1 with owner).
- Allow owners to update their own profile from Settings.
- Show contact info on Admin gym cards.

**Non-Goals:**
- Email/SMS notifications (future feature).
- Multiple contact persons per gym.
- Profile photos/avatars.

## Decisions

- **Database:** Add `phone TEXT` and `email TEXT` as nullable columns to the `gyms` table. Run `ALTER TABLE gyms ADD COLUMN` at startup, catching errors if columns already exist (safe for existing DBs).
- **Backend Architecture:**
  - `PATCH /gym/profile`: Accepts `{ phone, email, address }`, updates the current user's gym. Role-guarded to `owner` or `admin`.
  - `GET /gym/status` already returns the gym object — will now include `phone` and `email` automatically.
- **Frontend UI:**
  - Settings view: New "GYM PROFILE" card with Phone, Email, Address fields and a Save button.
  - Admin gym cards: Show phone and email below the gym name.

## Risks / Trade-offs

- [Risk] Migration on existing DB → [Mitigation] Use try/except on ALTER TABLE per column; safe to run multiple times.
- [Risk] Admin gym trying to update profile → [Mitigation] Admin gym (id=000…) is system-only; the endpoint checks `gym_id` from JWT, so admin's system gym won't be affected.
