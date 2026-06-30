## Context

The IronPulse backend has no error visibility. When a 500 error occurs, it silently fails. The developer needs a way to view server errors per gym from the admin UI without needing server access.

## Goals / Non-Goals

**Goals:**
- Automatically capture all unhandled exceptions with gym context.
- Store logs in SQLite for admin review.
- Provide a clear, searchable log view in the Admin panel.
- Allow admin to clear all logs.

**Non-Goals:**
- Email/Slack alerting (future feature).
- Log rotation/retention policies (keep it simple for now).
- Capturing validation errors (400s are expected, only 500s are logged).

## Decisions

- **Database:** New `error_logs` table — `id`, `gym_id` (nullable string, no FK so logs survive gym deletion), `route`, `error_message`, `timestamp` (ISO string).
- **Backend Architecture:**
  - Global `@app.exception_handler(Exception)` catches all unhandled 500 errors.
  - Creates a fresh `SessionLocal()` inside the handler to avoid closed-session issues.
  - Extracts `gym_id` from the JWT Bearer token if present (best-effort, no crash on failure).
  - `GET /admin/error-logs`: Returns last 100 logs, newest first.
  - `DELETE /admin/error-logs`: Clears all logs (admin only).
- **Frontend UI:**
  - New "Error Logs" section at the bottom of the Admin panel.
  - Table showing: timestamp, gym_id, route, error_message.
  - "Clear All Logs" button.

## Risks / Trade-offs

- [Risk] Logging failure causes recursive error → [Mitigation] Entire logging block is wrapped in try/except; always returns a valid response.
- [Risk] Sensitive error data visible to admin → [Acceptable] Admin is the developer/product owner; this is intended.
- [Risk] Log table grows unbounded → [Mitigation] Admin can manually clear; a `LIMIT 100` is applied on retrieval.
