## Context

IronPulse currently differentiates between `admin` (product owner) and `owner` (gym owner). We now need a third level: `staff`. Staff should perform operational tasks but not see the gym's financial health.

## Goals / Non-Goals

**Goals:**
- Implement a `staff` role with limited permissions.
- Allow `owners` to create/manage `staff` accounts for their own gym.
- Block `staff` from accessing the Dashboard and Analytics endpoints.
- Maintain a clean UI by hiding restricted menu items for staff.

**Non-Goals:**
- Creating staff accounts for other gyms (multi-tenant scoping must be respected).
- Advanced permission toggles per staff member (one fixed set of permissions for all staff is enough).

## Decisions

- **Role Inheritance:** 
    - `admin`: All gyms + admin panel.
    - `owner`: Full access to their gym.
    - `staff`: Access to Members, Retail, and Settings (Password change only), but no Dashboard/Analytics.
- **Backend Security:**
    - Update `get_current_active_gym` or add a new dependency `get_staff_or_owner` to allow both roles access to operational endpoints.
    - Keep `read_financial_summary` strictly for `owner` role.
- **Staff Management:**
    - Owners will have a "Staff Management" card in their Settings view.
    - This will hit new endpoints: `GET /owner/staff` and `POST /owner/staff`.
- **Frontend Logic:**
    - Sidebar items will use a `visible` property based on `user.role`.
    - If a staff member tries to navigate to `/dashboard` manually, the `AppRoutes` component will redirect them to `/members`.

## Risks / Trade-offs

- [Risk] Unauthorized data access → [Mitigation] Strictly enforce role checks in the FastAPI endpoints.
- [Risk] Staff accidentally seeing total revenue → [Mitigation] Ensure the `RETAIL` view for staff only shows the Quick Sell grid, not the total daily/monthly sales stats (if any are added there).
