## Why

When bugs or runtime errors occur on the server, there is currently no way for the developer to see what went wrong, which gym triggered it, or which route failed. This proposal adds server-side error logging to a database table so that errors can be reviewed from the Admin panel without needing to SSH into the server.

## What Changes

- Add an `ErrorLog` model with `gym_id`, `route`, `error_message`, and `timestamp`.
- Add a global exception handler in FastAPI that catches unhandled errors and writes them to the DB.
- Add a `GET /admin/error-logs` endpoint for the admin to retrieve logs.
- Add an "Error Logs" section to the Admin panel in the frontend.

## Capabilities

### New Capabilities
- `server-error-logging`: Unhandled server errors are automatically captured and stored with gym context.
- `admin-error-log-view`: Admin can view, clear, and diagnose errors from the frontend.

## Impact

- **Database:** New `error_logs` table. Created automatically via `create_all`.
- **Backend:** New model, CRUD function, global exception handler, and admin endpoint.
- **Frontend:** New "Error Logs" section at the bottom of the Admin panel.
