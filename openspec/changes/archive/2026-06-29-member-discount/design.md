## Context

Member registration currently stores `paid` and `remaining` amounts but has no concept of a discount. When staff offer a reduced price, they manually enter a lower `paid` value and there is no record of why. This makes it impossible to report on how many discounts were given, their total value, or what reasons were cited.

The fix adds three optional columns to the `members` table (`discount_type`, `discount_value`, `discount_reason`) and a discount UI to the registration form. The `paid` field continues to hold the final amount the member actually pays — the discount columns are metadata that explain how that amount was reached.

## Goals / Non-Goals

**Goals:**
- Cashier can toggle between percentage and fixed-amount discount modes in the registration form
- The `paid` field auto-calculates as the discount value changes (live preview)
- An optional reason field is shown alongside the discount input
- Discount data is stored on the member record and visible in the member list / detail
- Migration adds columns safely with `ALTER TABLE … ADD COLUMN IF NOT EXISTS` pattern

**Non-Goals:**
- Discount presets or a discount code system (plain value entry is sufficient)
- Retroactively applying discounts to existing members
- Discount-specific reporting or analytics views (data is stored; reporting can come later)
- Discounts on renewals / extensions (registration only for now)

## Decisions

### 1. Store discount metadata alongside `paid`, not instead of it

**Decision**: Keep `paid` as the single source of truth for what was collected. Add `discount_type`, `discount_value`, and `discount_reason` as supplementary columns.

**Why**: All existing logic that reads `paid` (transactions, revenue charts, reports) continues to work without changes. The discount columns are additive — nothing breaks if they are null.

**Alternative considered**: Store the full fee and discount separately, compute `paid` on read. Rejected — requires changes to every query that reads revenue.

### 2. Discount toggle in the UI: percentage vs fixed amount

**Decision**: A two-button toggle (% / MMK) switches the input mode. The `paid` field updates live as the discount value is typed. The monthly fee from settings is the base for percentage calculations.

**Why**: Both modes are needed (user confirmed). A toggle is clearer than a dropdown and matches the existing payment method toggle pattern in the UI.

**Calculation**:
- Percentage mode: `paid = monthlyFee × (1 - discountValue / 100)`, floored to 0
- Fixed mode: `paid = max(0, monthlyFee - discountValue)`

### 3. Reason field is optional, stored as free text

**Decision**: A plain text input for `discount_reason`, not required. If left blank, stored as null.

**Why**: Forcing a reason adds friction. Storing it as free text avoids needing a predefined category list.

## Risks / Trade-offs

- **`paid` can be overridden manually after discount calculation** → acceptable; cashier has always been able to type any `paid` value. The discount fields document the intent; `paid` is the final word.
- **Percentage rounding** → use `Math.round()` to the nearest whole MMK to avoid float display issues.
- **SQLite migration** → SQLite does not support `ADD COLUMN IF NOT EXISTS`. Use the existing `try/except` migration pattern already in `run_migrations()`.
