## Context

Admins currently have limited control over gym expirations. This design introduces a direct override mechanism for gym expiration dates.

## Goals / Non-Goals

**Goals:**
- Provide a direct way for admins to edit `expires_at` for any gym.
- Ensure the UI reflects the change immediately.
- Maintain existing JWT security for admin-only routes.

**Non-Goals:**
- Bulk editing multiple gyms at once (one-by-one is sufficient for now).
- Automatic emailing of new dates to owners.

## Decisions

- **Backend Protocol:** Add a `PATCH` endpoint `/admin/gyms/{gym_id}/expiry`. `PATCH` is preferred as we are only updating a specific field.
- **Frontend UI:** Use the existing `Modal` and `notify` system for a consistent "concierge" feel. 
- **Validation:** Backend must validate that the date string is in a valid ISO format.

## Risks / Trade-offs

- [Risk] Unauthorized access → [Mitigation] Reuse `get_admin_user` dependency on the new endpoint.
- [Risk] Manual data entry errors → [Mitigation] Use a native HTML date picker in the modal.
