## Why

Gym owners and cashiers often offer promotional pricing (student discounts, referral deals, opening offers) but currently there is no way to record a reduced fee — the registration form always charges the full monthly fee. Without a discount field, discounts are applied invisibly and the transaction record never reflects the true agreement made with the member.

## What Changes

- A discount input is added to the member registration form, supporting either a **percentage** (e.g. 10%) or a **fixed amount** (e.g. 20,000 MMK off)
- An optional **reason / note** field accompanies the discount (e.g. "Student discount", "Opening promo")
- The `paid` amount shown and stored reflects the discounted price; the original fee, discount amount, and reason are stored alongside it for reporting
- The member list and member detail show the discount applied (if any)

## Capabilities

### New Capabilities
- `member-discount`: Discount entry on registration — cashier selects percentage or fixed-amount mode, enters the value, optionally adds a reason; system calculates the final `paid` amount and stores the discount breakdown

### Modified Capabilities
<!-- No existing spec-level behaviour changes — member registration flow gains new fields but existing required fields remain unchanged -->

## Impact

- `backend/models.py` — new columns on `Member`: `discount_type` (percent | fixed | null), `discount_value` (float | null), `discount_reason` (string | null)
- `backend/schemas.py` — `MemberBase` gains optional discount fields
- `backend/main.py` — migration to add columns; no endpoint logic change needed (columns stored as-is)
- `frontend/src/App.jsx` — registration form gains discount mode toggle, value input, optional reason field; `paid` value is auto-calculated on change
