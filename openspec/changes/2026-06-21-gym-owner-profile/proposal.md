## Why

Gym owners often need to be contacted by customers, staff, or the system developer for support and business communication. Currently, the system has no way to store a gym owner's phone number or email. This proposal adds a simple Gym Profile section so that contact details can be saved and displayed.

## What Changes

- Add `phone` and `email` fields to the `Gym` model.
- Add a new `PATCH /gym/profile` API endpoint for owners to update their profile.
- Add a "Gym Profile" card to the Settings view in the frontend.
- Show phone and email on the Admin panel's gym cards for easy contact lookup.

## Capabilities

### New Capabilities
- `gym-profile-update`: Gym owners can edit their gym's phone number, email, and address directly from Settings.

### Modified Capabilities
- `admin-gym-view`: Admin panel now shows phone and email contact info per gym.

## Impact

- **Database:** Two new nullable columns on `gyms` table: `phone`, `email`. Migrated at startup via ALTER TABLE.
- **Backend:** New schema fields, new CRUD function, new endpoint.
- **Frontend:** New "Gym Profile" card in Settings view; admin gym cards show phone/email.
