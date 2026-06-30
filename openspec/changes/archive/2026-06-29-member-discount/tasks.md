## 1. Database & Backend Model

- [x] 1.1 Add `discount_type`, `discount_value`, and `discount_reason` columns to the `Member` model in `backend/models.py` (all nullable)
- [x] 1.2 Add the three `ALTER TABLE members ADD COLUMN` migrations to `run_migrations()` in `backend/main.py` using the existing `try/except` pattern
- [x] 1.3 Add `discount_type: Optional[str]`, `discount_value: Optional[float]`, and `discount_reason: Optional[str]` fields to `MemberBase` in `backend/schemas.py`

## 2. Frontend — Registration Form

- [x] 2.1 Add `discountType` (state: `'none' | 'percent' | 'fixed'`) and `discountValue` (state: number) and `discountReason` (state: string) to the `newMember` form state in `App.jsx`
- [x] 2.2 Add a discount section to the registration form: a three-way toggle (None / % / MMK), a value input (shown only when not 'none'), and an optional reason text input
- [x] 2.3 Compute the final `paid` amount in real time: when `discountType` or `discountValue` changes, recalculate `newMember.paid` using the monthly fee as the base; clamp to 0
- [x] 2.4 Include `discount_type`, `discount_value`, and `discount_reason` in the `POST /members/` request body when submitting the form
- [x] 2.5 Reset discount fields to defaults when the registration form is cleared after a successful submission

## 3. Frontend — Member List Display

- [x] 3.1 In the Active Members table, add a small discount badge (e.g. "-10%" or "-20,000K") on rows where `discount_value` is set and non-zero
- [x] 3.2 Show `discount_reason` as a tooltip or sub-label on the badge when it is present
